from __future__ import annotations

import pytest
from httpx import AsyncClient


class TestUsers:
    async def _register_and_login(self, client: AsyncClient) -> tuple:
        payload = {
            "email": "user@test.com",
            "username": "testuser",
            "password": "TestPass123",
            "full_name": "Test User",
            "role": "student",
        }
        resp = await client.post("/api/v1/auth/register", json=payload)
        data = resp.json()
        return data["tokens"]["access_token"], data["user"]

    @pytest.mark.asyncio
    async def test_get_profile(self, client: AsyncClient):
        token, _ = await self._register_and_login(client)
        response = await client.get(
            "/api/v1/users/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "user@test.com"
        assert data["username"] == "testuser"

    @pytest.mark.asyncio
    async def test_update_profile(self, client: AsyncClient):
        token, _ = await self._register_and_login(client)
        response = await client.put(
            "/api/v1/users/me",
            json={"full_name": "Updated Name"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        assert response.json()["full_name"] == "Updated Name"

    @pytest.mark.asyncio
    async def test_delete_account(self, client: AsyncClient):
        token, _ = await self._register_and_login(client)
        response = await client.delete(
            "/api/v1/users/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200

        profile_resp = await client.get(
            "/api/v1/users/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert profile_resp.status_code == 404

    @pytest.mark.asyncio
    async def test_unauthorized_access(self, client: AsyncClient):
        response = await client.get("/api/v1/users/me")
        assert response.status_code == 401

    @pytest.mark.asyncio
    async def test_health_check(self, client: AsyncClient):
        response = await client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"
