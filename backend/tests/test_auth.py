from __future__ import annotations

import pytest
from httpx import AsyncClient


class TestAuth:
    @pytest.mark.asyncio
    async def test_register_success(self, client: AsyncClient):
        payload = {
            "email": "student@test.com",
            "username": "student1",
            "password": "TestPass123",
            "full_name": "Test Student",
            "role": "student",
        }
        response = await client.post("/api/v1/auth/register", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert "user" in data
        assert "tokens" in data
        assert data["user"]["email"] == "student@test.com"
        assert data["user"]["username"] == "student1"
        assert data["user"]["role"] == "student"
        assert "access_token" in data["tokens"]
        assert "refresh_token" in data["tokens"]

    @pytest.mark.asyncio
    async def test_register_duplicate_email(self, client: AsyncClient):
        payload = {
            "email": "dup@test.com",
            "username": "dupuser1",
            "password": "TestPass123",
            "full_name": "Duplicate Test",
        }
        await client.post("/api/v1/auth/register", json=payload)
        response = await client.post("/api/v1/auth/register", json=payload)
        assert response.status_code == 409

    @pytest.mark.asyncio
    async def test_login_success(self, client: AsyncClient):
        register_payload = {
            "email": "login@test.com",
            "username": "loginuser",
            "password": "TestPass123",
            "full_name": "Login Test",
        }
        await client.post("/api/v1/auth/register", json=register_payload)

        login_payload = {
            "email": "login@test.com",
            "password": "TestPass123",
        }
        response = await client.post("/api/v1/auth/login", json=login_payload)
        assert response.status_code == 200
        data = response.json()
        assert "tokens" in data
        assert "access_token" in data["tokens"]

    @pytest.mark.asyncio
    async def test_login_invalid_credentials(self, client: AsyncClient):
        payload = {
            "email": "nonexistent@test.com",
            "password": "WrongPass123",
        }
        response = await client.post("/api/v1/auth/login", json=payload)
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_refresh_token(self, client: AsyncClient):
        reg_payload = {
            "email": "refresh@test.com",
            "username": "refreshuser",
            "password": "TestPass123",
            "full_name": "Refresh Test",
        }
        reg_response = await client.post("/api/v1/auth/register", json=reg_payload)
        refresh_token = reg_response.json()["tokens"]["refresh_token"]

        response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": refresh_token},
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data

    @pytest.mark.asyncio
    async def test_logout(self, client: AsyncClient):
        reg_payload = {
            "email": "logout@test.com",
            "username": "logoutuser",
            "password": "TestPass123",
            "full_name": "Logout Test",
        }
        reg_response = await client.post("/api/v1/auth/register", json=reg_payload)
        access_token = reg_response.json()["tokens"]["access_token"]

        response = await client.post(
            "/api/v1/auth/logout",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        assert response.status_code == 200
        assert response.json()["message"] == "Logged out successfully"

    @pytest.mark.asyncio
    async def test_change_password(self, client: AsyncClient):
        reg_payload = {
            "email": "changepw@test.com",
            "username": "changepwuser",
            "password": "OldPass123",
            "full_name": "Change PW Test",
        }
        reg_response = await client.post("/api/v1/auth/register", json=reg_payload)
        access_token = reg_response.json()["tokens"]["access_token"]

        response = await client.post(
            "/api/v1/auth/change-password",
            json={"current_password": "OldPass123", "new_password": "NewPass456"},
            headers={"Authorization": f"Bearer {access_token}"},
        )
        assert response.status_code == 200

    @pytest.mark.asyncio
    async def test_weak_password_rejected(self, client: AsyncClient):
        payload = {
            "email": "weak@test.com",
            "username": "weakuser",
            "password": "weak",
            "full_name": "Weak Password",
        }
        response = await client.post("/api/v1/auth/register", json=payload)
        assert response.status_code == 422
