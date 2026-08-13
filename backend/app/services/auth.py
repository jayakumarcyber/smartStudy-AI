from __future__ import annotations

import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional, Tuple
from uuid import UUID

from fastapi import HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.repositories.email_verification import EmailVerificationRepository
from app.repositories.password_reset import PasswordResetRepository
from app.repositories.user import UserRepository
from app.schemas.auth import (
    LoginResponse,
    RegisterResponse,
    TokenResponse,
)
from app.schemas.user import UserCreate, UserLogin, UserResponse
from app.services.audit import AuditService
from app.services.email import email_service
from app.services.session import SessionManagementService


class AuthService:
    def __init__(self, db: AsyncSession, request: Optional[Request] = None):
        self.db = db
        self.request = request
        self.repo = UserRepository(db)
        self.email_verification_repo = EmailVerificationRepository(db)
        self.password_reset_repo = PasswordResetRepository(db)
        self.session_service = SessionManagementService(db)
        self.audit_service = AuditService(db)

    async def register(
        self, data: UserCreate
    ) -> RegisterResponse:
        normalized_email = data.email.lower().strip()
        normalized_username = data.username.strip()

        if await self.repo.email_exists(normalized_email):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered",
            )

        if await self.repo.username_exists(normalized_username):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Username already taken",
            )

        user = await self.repo.create(
            email=normalized_email,
            username=normalized_username,
            hashed_password=hash_password(data.password),
            full_name=data.full_name.strip(),
            role=data.role,
        )

        await self.audit_service.log_register(user.id, self.request)

        await self._send_verification_email(user)

        access_token = create_access_token(
            str(user.id), extra_claims={"role": user.role}
        )
        refresh_token = create_refresh_token(str(user.id))

        await self.session_service.create_session(
            user.id, refresh_token, self.request
        )

        user_response = UserResponse.model_validate(user)
        return RegisterResponse(
            user=user_response,
            tokens=TokenResponse(
                access_token=access_token,
                refresh_token=refresh_token,
                expires_in=15,
            ),
        )

    async def login(
        self, data: UserLogin
    ) -> LoginResponse:
        email = data.email.lower().strip()
        user = await self.repo.get_by_email(email)
        if not user:
            await self.audit_service.log_login(
                None, self.request, success=False
            )
            print(f"[AUTH LOGIN FAIL] User with email '{email}' not found.", flush=True)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        if not verify_password(data.password, user.hashed_password):
            await self.audit_service.log_login(user.id, self.request, success=False)
            print(f"[AUTH LOGIN FAIL] Password verification failed for user '{email}'.", flush=True)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        if not user.is_active:
            await self.audit_service.log_login(user.id, self.request, success=False)
            print(f"[AUTH LOGIN FAIL] Account deactivated for user '{email}'.", flush=True)
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is deactivated",
            )

        await self.repo.update_last_login(user.id)

        access_token = create_access_token(
            str(user.id), extra_claims={"role": user.role}
        )
        refresh_token = create_refresh_token(str(user.id))

        await self.session_service.create_session(
            user.id, refresh_token, self.request
        )

        await self.audit_service.log_login(user.id, self.request, success=True)

        user_response = UserResponse.model_validate(user)
        return LoginResponse(
            user=user_response,
            tokens=TokenResponse(
                access_token=access_token,
                refresh_token=refresh_token,
                expires_in=15,
            ),
        )

    async def refresh_token(
        self, refresh_token_str: str
    ) -> TokenResponse:
        session = await self.session_service.get_session_by_refresh_token(
            refresh_token_str
        )
        if not session:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired refresh token",
            )

        user = await self.repo.get_by_id(session.user_id)
        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or deactivated",
            )

        new_access_token = create_access_token(
            str(user.id), extra_claims={"role": user.role}
        )
        new_refresh_token = create_refresh_token(str(user.id))

        if settings.refresh_token_rotation_enabled:
            await self.session_service.rotate_session(
                session, new_refresh_token, self.request
            )
        else:
            await self.session_service.create_session(
                user.id, new_refresh_token, self.request
            )

        await self.audit_service.log_token_refresh(
            user.id, self.request, success=True
        )

        return TokenResponse(
            access_token=new_access_token,
            refresh_token=new_refresh_token,
            expires_in=15,
        )

    async def logout(self, user_id: UUID, session_id: Optional[UUID] = None) -> None:
        if session_id:
            await self.session_service.revoke_session(session_id)
        else:
            await self.session_service.revoke_all_sessions(user_id)
        await self.audit_service.log_logout(user_id, self.request)

    async def change_password(
        self, user_id: UUID, current_password: str, new_password: str
    ) -> None:
        user = await self.repo.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        if not verify_password(current_password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect",
            )

        await self.repo.update(
            user_id, hashed_password=hash_password(new_password)
        )

        await self.session_service.revoke_all_sessions(user_id)

    async def verify_email(
        self, token: str
    ) -> None:
        verification = await self.email_verification_repo.get_by_token(token)
        if not verification:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid verification token",
            )

        if verification.is_used:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Verification token has already been used",
            )

        if verification.expires_at < datetime.now(timezone.utc).replace(tzinfo=None):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Verification token has expired",
            )

        user = await self.repo.get_by_id(verification.user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        verification.is_used = True
        verification.verified_at = datetime.now(timezone.utc).replace(tzinfo=None)
        user.is_verified = True
        await self.db.flush()

        await self.audit_service.log_email_verification(
            user.id, self.request, success=True
        )

    async def resend_verification_email(
        self, user_id: UUID
    ) -> None:
        user = await self.repo.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        if user.is_verified:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is already verified",
            )

        await self._send_verification_email(user)

    async def request_password_reset(
        self, email: str
    ) -> None:
        user = await self.repo.get_by_email(email)
        if not user:
            return

        await self.password_reset_repo.invalidate_user_tokens(user.id)

        token = secrets.token_urlsafe(48)
        expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(
            minutes=settings.password_reset_token_expire_minutes
        )

        await self.password_reset_repo.create(
            user_id=user.id,
            token=token,
            expires_at=expires_at,
        )

        await email_service.send_password_reset_email(
            user.email, token, user.username
        )

        await self.audit_service.log_password_reset_request(
            user.id, self.request
        )

    async def confirm_password_reset(
        self, token: str, new_password: str
    ) -> None:
        reset = await self.password_reset_repo.get_by_token(token)
        if not reset:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid reset token",
            )

        if reset.is_used:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Reset token has already been used",
            )

        if reset.expires_at < datetime.now(timezone.utc).replace(tzinfo=None):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Reset token has expired",
            )

        user = await self.repo.get_by_id(reset.user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        reset.is_used = True
        reset.used_at = datetime.now(timezone.utc).replace(tzinfo=None)

        await self.repo.update(
            user.id, hashed_password=hash_password(new_password)
        )

        await self.session_service.revoke_all_sessions(user.id)

        await self.audit_service.log_password_reset_confirm(
            user.id, self.request, success=True
        )

    async def _send_verification_email(self, user: Any) -> None:
        await self.email_verification_repo.invalidate_user_tokens(user.id)

        token = secrets.token_urlsafe(48)
        expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(
            minutes=settings.verification_token_expire_minutes
        )

        await self.email_verification_repo.create(
            user_id=user.id,
            token=token,
            expires_at=expires_at,
        )

        await email_service.send_verification_email(
            user.email, token, user.username
        )
