from __future__ import annotations

import json
from typing import Any, Optional
from uuid import UUID

from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit_log import AuditLog
from app.repositories.audit_log import AuditLogRepository


class AuditService:
    def __init__(self, db: AsyncSession):
        self.repo = AuditLogRepository(db)

    async def log(
        self,
        action: str,
        user_id: Optional[UUID] = None,
        resource: Optional[str] = None,
        resource_id: Optional[str] = None,
        details: Optional[dict[str, Any]] = None,
        request: Optional[Request] = None,
        status: str = "success",
    ) -> AuditLog:
        log_entry = await self.repo.create(
            user_id=user_id,
            action=action,
            resource=resource,
            resource_id=resource_id,
            details=json.dumps(details) if details else None,
            ip_address=request.client.host if request and request.client else None,
            user_agent=request.headers.get("user-agent") if request else None,
            status=status,
        )
        return log_entry

    async def log_login(
        self,
        user_id: Optional[UUID] = None,
        request: Optional[Request] = None,
        success: bool = True,
    ) -> AuditLog:
        return await self.log(
            action="login",
            user_id=user_id,
            resource="auth",
            status="success" if success else "failure",
            request=request,
        )

    async def log_logout(
        self,
        user_id: UUID,
        request: Optional[Request] = None,
    ) -> AuditLog:
        return await self.log(
            action="logout",
            user_id=user_id,
            resource="auth",
            request=request,
        )

    async def log_register(
        self,
        user_id: UUID,
        request: Optional[Request] = None,
    ) -> AuditLog:
        return await self.log(
            action="register",
            user_id=user_id,
            resource="auth",
            request=request,
        )

    async def log_email_verification(
        self,
        user_id: UUID,
        request: Optional[Request] = None,
        success: bool = True,
    ) -> AuditLog:
        return await self.log(
            action="email_verification",
            user_id=user_id,
            resource="auth",
            status="success" if success else "failure",
            request=request,
        )

    async def log_password_reset_request(
        self,
        user_id: UUID,
        request: Optional[Request] = None,
    ) -> AuditLog:
        return await self.log(
            action="password_reset_request",
            user_id=user_id,
            resource="auth",
            request=request,
        )

    async def log_password_reset_confirm(
        self,
        user_id: UUID,
        request: Optional[Request] = None,
        success: bool = True,
    ) -> AuditLog:
        return await self.log(
            action="password_reset_confirm",
            user_id=user_id,
            resource="auth",
            status="success" if success else "failure",
            request=request,
        )

    async def log_token_refresh(
        self,
        user_id: UUID,
        request: Optional[Request] = None,
        success: bool = True,
    ) -> AuditLog:
        return await self.log(
            action="token_refresh",
            user_id=user_id,
            resource="auth",
            status="success" if success else "failure",
            request=request,
        )

    async def log_role_change(
        self,
        admin_id: UUID,
        target_user_id: UUID,
        old_role: str,
        new_role: str,
        request: Optional[Request] = None,
    ) -> AuditLog:
        return await self.log(
            action="role_change",
            user_id=admin_id,
            resource="user",
            resource_id=str(target_user_id),
            details={"old_role": old_role, "new_role": new_role},
            request=request,
        )

    async def get_recent_logs(
        self, limit: int = 100, offset: int = 0
    ) -> list[AuditLog]:
        return await self.repo.get_recent(limit, offset)

    async def get_user_logs(
        self,
        user_id: UUID,
        limit: int = 50,
        offset: int = 0,
        action: Optional[str] = None,
    ) -> list[AuditLog]:
        return await self.repo.get_by_user(user_id, limit, offset, action)
