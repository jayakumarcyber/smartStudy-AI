from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_session
from app.core.dependencies import get_current_user, require_roles
from app.schemas.auth import (
    ChangePasswordRequest,
    EmailVerificationRequest,
    LoginResponse,
    PasswordResetConfirmRequest,
    PasswordResetRequest,
    RefreshTokenRequest,
    RegisterResponse,
    TokenResponse,
)
from app.schemas.common import MessageResponse
from app.schemas.user import UserCreate, UserLogin, UserResponse
from app.services.auth import AuthService

router = APIRouter()


def _set_cookie(response: Response, key: str, value: str, max_age: int) -> None:
    response.set_cookie(
        key=key,
        value=value,
        max_age=max_age,
        httponly=True,
        secure=settings.secure_cookies,
        samesite=settings.cookie_same_site,
        domain=settings.cookie_domain,
        path="/",
    )


@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
)
async def register(
    data: UserCreate,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db, request)
    result = await service.register(data)
    _set_cookie(
        response,
        "refresh_token",
        result.tokens.refresh_token,
        settings.jwt_refresh_token_expire_days * 86400,
    )
    return result


@router.post(
    "/login",
    response_model=LoginResponse,
    summary="Login with email and password",
)
async def login(
    data: UserLogin,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_session),
):
    try:
        service = AuthService(db, request)
        result = await service.login(data)
        _set_cookie(
            response,
            "refresh_token",
            result.tokens.refresh_token,
            settings.jwt_refresh_token_expire_days * 86400,
        )
        return result
    except HTTPException as he:
        import traceback
        print(f"[LOGIN FAIL] HTTPException: status={he.status_code}, detail={he.detail}", flush=True)
        traceback.print_exc()
        raise
    except Exception as e:
        import traceback
        print(f"[LOGIN ERROR] Backend Exception [{type(e).__name__}]: {str(e)}", flush=True)
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Login Exception [{type(e).__name__}]: {str(e)}\n{traceback.format_exc()}",
        )


@router.post(
    "/refresh",
    response_model=TokenResponse,
    summary="Refresh access token",
)
async def refresh(
    request: Request,
    response: Response,
    data: Optional[RefreshTokenRequest] = None,
    db: AsyncSession = Depends(get_session),
):
    refresh_token_str = (
        data.refresh_token if data else request.cookies.get("refresh_token")
    )
    if not refresh_token_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token is required",
        )

    service = AuthService(db, request)
    result = await service.refresh_token(refresh_token_str)
    _set_cookie(
        response,
        "refresh_token",
        result.refresh_token,
        settings.jwt_refresh_token_expire_days * 86400,
    )
    return result


@router.post(
    "/logout",
    response_model=MessageResponse,
    summary="Logout and revoke refresh token",
)
async def logout(
    request: Request,
    response: Response,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db, request)
    await service.logout(current_user.id)
    response.delete_cookie(
        key="refresh_token",
        path="/",
        domain=settings.cookie_domain,
    )
    return MessageResponse(message="Logged out successfully")


@router.post(
    "/change-password",
    response_model=MessageResponse,
    summary="Change password",
)
async def change_password(
    data: ChangePasswordRequest,
    request: Request,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db, request)
    await service.change_password(
        current_user.id, data.current_password, data.new_password
    )
    return MessageResponse(message="Password changed successfully")


@router.post(
    "/verify-email",
    response_model=MessageResponse,
    summary="Verify email address with token",
)
async def verify_email(
    data: EmailVerificationRequest,
    request: Request,
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db, request)
    await service.verify_email(data.token)
    return MessageResponse(message="Email verified successfully")


@router.post(
    "/resend-verification",
    response_model=MessageResponse,
    summary="Resend email verification link",
)
async def resend_verification(
    request: Request,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db, request)
    await service.resend_verification_email(current_user.id)
    return MessageResponse(message="Verification email sent")


@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    summary="Request password reset email",
)
async def forgot_password(
    data: PasswordResetRequest,
    request: Request,
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db, request)
    await service.request_password_reset(data.email)
    return MessageResponse(
        message="If the email exists, a password reset link has been sent"
    )


@router.post(
    "/reset-password",
    response_model=MessageResponse,
    summary="Reset password with token",
)
async def reset_password(
    data: PasswordResetConfirmRequest,
    request: Request,
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db, request)
    await service.confirm_password_reset(data.token, data.new_password)
    return MessageResponse(message="Password has been reset successfully")
