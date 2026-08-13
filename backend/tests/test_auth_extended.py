from __future__ import annotations

import pytest
from httpx import AsyncClient


class TestAuthExtended:
    @pytest.mark.asyncio
    async def test_register_teacher_role(self, client: AsyncClient):
        payload = {
            "email": "teacher@test.com",
            "username": "teacher1",
            "password": "Teacher@Pass1",
            "full_name": "Test Teacher",
            "role": "teacher",
        }
        response = await client.post("/api/v1/auth/register", json=payload)
        assert response.status_code == 201
        assert response.json()["user"]["role"] == "teacher"

    @pytest.mark.asyncio
    async def test_register_admin_role(self, client: AsyncClient):
        payload = {
            "email": "admin@test.com",
            "username": "admin1",
            "password": "Admin@Pass1",
            "full_name": "Test Admin",
            "role": "admin",
        }
        response = await client.post("/api/v1/auth/register", json=payload)
        assert response.status_code == 201
        assert response.json()["user"]["role"] == "admin"

    @pytest.mark.asyncio
    async def test_register_invalid_role(self, client: AsyncClient):
        payload = {
            "email": "invalidrole@test.com",
            "username": "invalidrole",
            "password": "Test@Pass123",
            "full_name": "Invalid Role",
            "role": "moderator",
        }
        response = await client.post("/api/v1/auth/register", json=payload)
        assert response.status_code == 422

    @pytest.mark.asyncio
    async def test_verify_email_twice_fails(self, client: AsyncClient):
        payload = {
            "email": "verify2@test.com",
            "username": "verify2",
            "password": "Test@Pass123",
            "full_name": "Verify Twice",
        }
        await client.post("/api/v1/auth/register", json=payload)

        from app.core.database import test_async_session_factory
        from app.models.email_verification import EmailVerification
        from sqlalchemy import select

        async with test_async_session_factory() as session:
            stmt = select(EmailVerification).where(
                EmailVerification.is_used == False
            )
            result = await session.execute(stmt)
            verification = result.scalar_one_or_none()

        await client.post(
            "/api/v1/auth/verify-email",
            json={"token": verification.token},
        )

        response = await client.post(
            "/api/v1/auth/verify-email",
            json={"token": verification.token},
        )
        assert response.status_code == 400

    @pytest.mark.asyncio
    async def test_password_reset_strict(self, client: AsyncClient):
        payload = {
            "email": "strictreset@test.com",
            "username": "strictreset",
            "password": "Test@Pass123",
            "full_name": "Strict Reset",
        }
        await client.post("/api/v1/auth/register", json=payload)

        await client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "strictreset@test.com"},
        )

        from app.core.database import test_async_session_factory
        from app.models.password_reset import PasswordReset
        from sqlalchemy import select

        async with test_async_session_factory() as session:
            stmt = select(PasswordReset).where(
                PasswordReset.is_used == False
            )
            result = await session.execute(stmt)
            reset = result.scalar_one_or_none()

        response = await client.post(
            "/api/v1/auth/reset-password",
            json={"token": reset.token, "new_password": "New@Pass123"},
        )
        assert response.status_code == 200

        response = await client.post(
            "/api/v1/auth/reset-password",
            json={"token": reset.token, "new_password": "Another@123"},
        )
        assert response.status_code == 400

    @pytest.mark.asyncio
    async def test_refresh_token_rotation(self, client: AsyncClient):
        payload = {
            "email": "rotation@test.com",
            "username": "rotation",
            "password": "Test@Pass123",
            "full_name": "Token Rotation",
        }
        reg = await client.post("/api/v1/auth/register", json=payload)
        old_refresh = reg.json()["tokens"]["refresh_token"]

        resp1 = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": old_refresh},
        )
        assert resp1.status_code == 200
        new_refresh = resp1.json()["refresh_token"]

        resp2 = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": old_refresh},
        )
        assert resp2.status_code == 401

        resp3 = await client.post(
            "/api/v1/auth/refresh",
            json={"refresh_token": new_refresh},
        )
        assert resp3.status_code == 200

    @pytest.mark.asyncio
    async def test_multiple_sessions(self, client: AsyncClient):
        payload = {
            "email": "multisess@test.com",
            "username": "multisess",
            "password": "Test@Pass123",
            "full_name": "Multi Session",
        }
        reg = await client.post("/api/v1/auth/register", json=payload)
        token1 = reg.json()["tokens"]["access_token"]

        login = await client.post(
            "/api/v1/auth/login",
            json={"email": "multisess@test.com", "password": "Test@Pass123"},
        )
        token2 = login.json()["tokens"]["access_token"]

        resp = await client.get(
            "/api/v1/users/me/sessions",
            headers={"Authorization": f"Bearer {token1}"},
        )
        assert len(resp.json()) == 2

    @pytest.mark.asyncio
    async def test_cookie_set_on_login(self, client: AsyncClient):
        payload = {
            "email": "cookie@test.com",
            "username": "cookieuser",
            "password": "Test@Pass123",
            "full_name": "Cookie Test",
        }
        reg = await client.post("/api/v1/auth/register", json=payload)
        assert "refresh_token" in reg.cookies
