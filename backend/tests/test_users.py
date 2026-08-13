from __future__ import annotations

import pytest
from httpx import AsyncClient


class TestUsers:
    async def _register_and_login(self, client: AsyncClient, **overrides) -> tuple:
        payload = {
            "email": "user@test.com",
            "username": "testuser",
            "password": "Test@Pass123",
            "full_name": "Test User",
            "role": "student",
        }
        payload.update(overrides)
        resp = await client.post("/api/v1/auth/register", json=payload)
        data = resp.json()
        return data["tokens"]["access_token"], data["user"]

    @pytest.mark.asyncio
    async def test_get_profile(self, client: AsyncClient):
        token, _ = await self._register_and_login(client, email="profile@test.com", username="profileuser")
        response = await client.get(
            "/api/v1/users/me",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "profile@test.com"
        assert data["username"] == "profileuser"

    @pytest.mark.asyncio
    async def test_update_profile(self, client: AsyncClient):
        token, _ = await self._register_and_login(client, email="update@test.com", username="updateuser")
        response = await client.put(
            "/api/v1/users/me",
            json={"full_name": "Updated Name"},
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        assert response.json()["full_name"] == "Updated Name"

    @pytest.mark.asyncio
    async def test_delete_account(self, client: AsyncClient):
        token, _ = await self._register_and_login(client, email="delete@test.com", username="deleteuser")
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

    @pytest.mark.asyncio
    async def test_get_my_sessions(self, client: AsyncClient):
        token, _ = await self._register_and_login(client, email="sessions@test.com", username="sessionsuser")
        response = await client.get(
            "/api/v1/users/me/sessions",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1
        assert "id" in data[0]
        assert "created_at" in data[0]

    @pytest.mark.asyncio
    async def test_revoke_session(self, client: AsyncClient):
        token, _ = await self._register_and_login(client, email="revoke@test.com", username="revokeuser")
        sessions_resp = await client.get(
            "/api/v1/users/me/sessions",
            headers={"Authorization": f"Bearer {token}"},
        )
        session_id = sessions_resp.json()[0]["id"]

        response = await client.delete(
            f"/api/v1/users/me/sessions/{session_id}",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        assert response.json()["message"] == "Session revoked successfully"

    @pytest.mark.asyncio
    async def test_revoke_all_sessions(self, client: AsyncClient):
        token, _ = await self._register_and_login(client, email="revokeall@test.com", username="revokealluser")
        response = await client.delete(
            "/api/v1/users/me/sessions",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        assert response.json()["message"] == "All sessions revoked successfully"

    @pytest.mark.asyncio
    async def test_admin_list_users(self, client: AsyncClient):
        await self._register_and_login(client, email="admin@test.com", username="adminuser", role="admin")
        token, _ = await self._register_and_login(client, email="admin2@test.com", username="admin2", role="admin")

        response = await client.get(
            "/api/v1/users/",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 2

    @pytest.mark.asyncio
    async def test_admin_get_user_by_id(self, client: AsyncClient):
        _, student_user = await self._register_and_login(
            client, email="target@test.com", username="targetuser"
        )
        admin_token, _ = await self._register_and_login(
            client, email="admin3@test.com", username="admin3", role="admin"
        )

        response = await client.get(
            f"/api/v1/users/{student_user['id']}",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == 200
        assert response.json()["email"] == "target@test.com"

    @pytest.mark.asyncio
    async def test_non_admin_cannot_list_users(self, client: AsyncClient):
        token, _ = await self._register_and_login(
            client, email="student@test.com", username="studentuser"
        )
        response = await client.get(
            "/api/v1/users/",
            headers={"Authorization": f"Bearer {token}"},
        )
        assert response.status_code == 403

    @pytest.mark.asyncio
    async def test_admin_change_role(self, client: AsyncClient):
        _, student_user = await self._register_and_login(
            client, email="changerole@test.com", username="changeroleuser"
        )
        admin_token, _ = await self._register_and_login(
            client, email="admin4@test.com", username="admin4", role="admin"
        )

        response = await client.patch(
            f"/api/v1/users/{student_user['id']}/role?new_role=teacher",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == 200
        assert "teacher" in response.json()["message"]

    @pytest.mark.asyncio
    async def test_admin_deactivate_user(self, client: AsyncClient):
        _, student_user = await self._register_and_login(
            client, email="deactivate@test.com", username="deactivateuser"
        )
        admin_token, _ = await self._register_and_login(
            client, email="admin5@test.com", username="admin5", role="admin"
        )

        response = await client.patch(
            f"/api/v1/users/{student_user['id']}/deactivate",
            headers={"Authorization": f"Bearer {admin_token}"},
        )
        assert response.status_code == 200
        assert response.json()["message"] == "User deactivated successfully"
