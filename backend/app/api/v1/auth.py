from __future__ import annotations

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.dependencies import get_current_user
from app.schemas.common import MessageResponse
from app.schemas.user import (
    ChangePasswordRequest,
    RefreshTokenRequest,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserResponse,
)
from app.services.auth import AuthService

router = APIRouter()


@router.post(
    "/register",
    response_model=dict,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
)
async def register(data: UserCreate, db: AsyncSession = Depends(get_session)):
    service = AuthService(db)
    user, tokens = await service.register(data)
    return {
        "user": UserResponse.model_validate(user).model_dump(),
        "tokens": tokens.model_dump(),
    }


@router.post(
    "/login",
    response_model=dict,
    summary="Login with email and password",
)
async def login(data: UserLogin, db: AsyncSession = Depends(get_session)):
    service = AuthService(db)
    user, tokens = await service.login(data)
    return {
        "user": UserResponse.model_validate(user).model_dump(),
        "tokens": tokens.model_dump(),
    }


@router.post(
    "/refresh",
    response_model=TokenResponse,
    summary="Refresh access token",
)
async def refresh(data: RefreshTokenRequest, db: AsyncSession = Depends(get_session)):
    service = AuthService(db)
    return await service.refresh_token(data.refresh_token)


@router.post(
    "/logout",
    response_model=MessageResponse,
    summary="Logout and revoke refresh token",
)
async def logout(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db)
    await service.logout(current_user.id)
    return MessageResponse(message="Logged out successfully")


@router.post(
    "/change-password",
    response_model=MessageResponse,
    summary="Change password",
)
async def change_password(
    data: ChangePasswordRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db)
    await service.change_password(current_user.id, data.current_password, data.new_password)
    return MessageResponse(message="Password changed successfully")
