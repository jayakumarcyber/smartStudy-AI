from __future__ import annotations

import pytest
from httpx import AsyncClient


class TestAuth:
    async def _register(self, client: AsyncClient, **overrides) -> dict:
        payload = {
            "email": "student@test.com",
            "username": "student1",
            "password": "Test@Pass123",
            "full_name": "Test Student",
            "role": "student",
        }
        payload.update(overrides)
        resp = await client.post("/api/v1/auth/register", json=payload)
        return resp

    @pytest.mark.asyncio
    async def test_register_success(self, client: AsyncClient):
        response = await self._register(client, email="reg1@test.com", username="reg1")
        assert response.status_code == 201
        data = response.json()
        assert "user" in data
        assert "tokens" in data
        assert data["user"]["email"] == "reg1@test.com"
        assert data["user"]["username"] == "reg1"
        assert data["user"]["role"] == "student"
        assert data["user"]["is_verified"] == False
        assert "access_token" in data["tokens"]
        assert "refresh_token" in data["tokens"]
        assert data["message"] == "Registration successful. Please verify your email."

    @pytest.mark.asyncio
    async def test_register_duplicate_email(self, client: AsyncClient):
        payload = {
            "email": "dup@test.com",
            "username": "dupuser1",
            "password": "Test@Pass123",
            "full_name": "Duplicate Test",
        }
        await client.post("/api/v1/auth/register", json=payload)
        response = await client.post("/api/v1/auth/register", json=payload)
        assert response.status_code == 409

    @pytest.mark.asyncio
    async def test_register_duplicate_username(self, client: AsyncClient):
        await self._register(client, email="dup2a@test.com", username="dup2")
        response = await self._register(client, email="dup2b@test.com", username="dup2")
        assert response.status_code == 409

    @pytest.mark.asyncio
    async def test_login_success(self, client: AsyncClient):
        await self._register(client, email="login@test.com", username="loginuser")
        login_payload = {"email": "login@test.com", "password": "Test@Pass123"}
        response = await client.post("/api/v1/auth/login", json=login_payload)
        assert response.status_code == 200
        data = response.json()
        assert "tokens" in data
        assert "access_token" in data["tokens"]
        assert "refresh_token" in data["tokens"]

    @pytest.mark.asyncio
    async def test_login_invalid_credentials(self, client: AsyncClient):
        payload = {"email": "nonexistent@test.com", "password": "WrongPass123"}
        response = await client.post("/api/v1/auth/login", json=payload)
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_login_wrong_password(self, client: AsyncClient):
        await self._register(client, email="wrongpw@test.com", username="wrongpw")
        payload = {"email": "wrongpw@test.com", "password": "WrongPass123"}
        response = await client.post("/api/v1/auth/login", json=payload)
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_refresh_token(self, client: AsyncClient):
        reg_response = await self._register(
            client, email="refresh@test.com", username="refreshuser"
        )
        refresh_token = reg_response.json()["tokens"]["refresh_token"]

        response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": refresh_token},
        )
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "refresh_token" in data
        assert data["token_type"] == "bearer"

    @pytest.mark.asyncio
    async def test_refresh_with_invalid_token(self, client: AsyncClient):
        response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": "invalid_token_here"},
        )
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_logout(self, client: AsyncClient):
        reg_response = await self._register(
            client, email="logout@test.com", username="logoutuser"
        )
        access_token = reg_response.json()["tokens"]["access_token"]

        response = await client.post(
            "/api/v1/auth/logout",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        assert response.status_code == 200
        assert response.json()["message"] == "Logged out successfully"

    @pytest.mark.asyncio
    async def test_change_password(self, client: AsyncClient):
        reg_response = await self._register(
            client, email="changepw@test.com", username="changepwuser",
            password="Old@Pass123"
        )
        access_token = reg_response.json()["tokens"]["access_token"]

        response = await client.post(
            "/api/v1/auth/change-password",
            json={"current_password": "Old@Pass123", "new_password": "New@Pass456"},
            headers={"Authorization": f"Bearer {access_token}"},
        )
        assert response.status_code == 200

    @pytest.mark.asyncio
    async def test_change_password_wrong_current(self, client: AsyncClient):
        reg_response = await self._register(
            client, email="changepw2@test.com", username="changepw2",
            password="Old@Pass123"
        )
        access_token = reg_response.json()["tokens"]["access_token"]

        response = await client.post(
            "/api/v1/auth/change-password",
            json={"current_password": "WrongPass", "new_password": "New@Pass456"},
            headers={"Authorization": f"Bearer {access_token}"},
        )
        assert response.status_code == 400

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

    @pytest.mark.asyncio
    async def test_verify_email_success(self, client: AsyncClient):
        reg_response = await self._register(
            client, email="verify@test.com", username="verifyuser"
        )
        assert reg_response.status_code == 201
        assert reg_response.json()["user"]["is_verified"] == False

        from app.core.database import test_async_session_factory
        from app.models.email_verification import EmailVerification
        from sqlalchemy import select
        from app.models.guid import GUID

        async with test_async_session_factory() as session:
            stmt = select(EmailVerification).where(
                EmailVerification.is_used == False
            )
            result = await session.execute(stmt)
            verification = result.scalar_one_or_none()

        assert verification is not None, "No verification token found in DB"

        response = await client.post(
            "/api/v1/auth/verify-email",
            json={"token": verification.token},
        )
        assert response.status_code == 200
        assert response.json()["message"] == "Email verified successfully"

    @pytest.mark.asyncio
    async def test_verify_email_invalid_token(self, client: AsyncClient):
        response = await client.post(
            "/api/v1/auth/verify-email",
            json={"token": "invalid-token-123"},
        )
        assert response.status_code == 400

    @pytest.mark.asyncio
    async def test_resend_verification(self, client: AsyncClient):
        reg_response = await self._register(
            client, email="resend@test.com", username="resenduser"
        )
        access_token = reg_response.json()["tokens"]["access_token"]

        response = await client.post(
            "/api/v1/auth/resend-verification",
            headers={"Authorization": f"Bearer {access_token}"},
        )
        assert response.status_code == 200
        assert response.json()["message"] == "Verification email sent"

    @pytest.mark.asyncio
    async def test_forgot_password(self, client: AsyncClient):
        await self._register(client, email="forgot@test.com", username="forgotuser")

        response = await client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "forgot@test.com"},
        )
        assert response.status_code == 200
        assert "password reset link" in response.json()["message"].lower()

    @pytest.mark.asyncio
    async def test_forgot_password_nonexistent_email(self, client: AsyncClient):
        response = await client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "nobody@test.com"},
        )
        assert response.status_code == 200

    @pytest.mark.asyncio
    async def test_reset_password(self, client: AsyncClient):
        await self._register(client, email="reset@test.com", username="resetuser")

        forgot_resp = await client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "reset@test.com"},
        )
        assert forgot_resp.status_code == 200

        from app.core.database import test_async_session_factory
        from app.models.password_reset import PasswordReset
        from sqlalchemy import select

        async with test_async_session_factory() as session:
            stmt = select(PasswordReset).where(
                PasswordReset.is_used == False
            )
            result = await session.execute(stmt)
            reset = result.scalar_one_or_none()

        assert reset is not None, "No password reset token found in DB"

        response = await client.post(
            "/api/v1/auth/reset-password",
            json={"token": reset.token, "new_password": "New@Pass123"},
        )
        assert response.status_code == 200
        assert response.json()["message"] == "Password has been reset successfully"

        login_response = await client.post(
            "/api/v1/auth/login",
            json={"email": "reset@test.com", "password": "New@Pass123"},
        )
        assert login_response.status_code == 200

    @pytest.mark.asyncio
    async def test_reset_password_invalid_token(self, client: AsyncClient):
        response = await client.post(
            "/api/v1/auth/reset-password",
            json={"token": "invalid-token", "new_password": "New@Pass123"},
        )
        assert response.status_code == 400

    @pytest.mark.asyncio
    async def test_token_refresh_after_password_change(self, client: AsyncClient):
        reg_response = await self._register(
            client, email="refreshpw@test.com", username="refreshpwuser",
            password="Old@Pass123"
        )
        access_token = reg_response.json()["tokens"]["access_token"]
        old_refresh = reg_response.json()["tokens"]["refresh_token"]

        await client.post(
            "/api/v1/auth/change-password",
            json={"current_password": "Old@Pass123", "new_password": "New@Pass456"},
            headers={"Authorization": f"Bearer {access_token}"},
        )

        response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": old_refresh},
        )
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_session_revocation_on_logout(self, client: AsyncClient):
        reg_response = await self._register(
            client, email="sesslogout@test.com", username="sesslogout"
        )
        access_token = reg_response.json()["tokens"]["access_token"]
        refresh_token = reg_response.json()["tokens"]["refresh_token"]

        await client.post(
            "/api/v1/auth/logout",
            headers={"Authorization": f"Bearer {access_token}"},
        )

        response = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": refresh_token},
        )
        assert response.status_code == 401
