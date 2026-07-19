from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.dependencies import get_current_user, require_roles
from app.repositories.user import UserRepository
from app.schemas.common import MessageResponse
from app.schemas.user import UserResponse, UserUpdate

router = APIRouter()


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current user profile",
)
async def get_profile(
    current_user: UserResponse = Depends(get_current_user),
):
    return current_user


@router.put(
    "/me",
    response_model=UserResponse,
    summary="Update current user profile",
)
async def update_profile(
    data: UserUpdate,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = UserRepository(db)
    updated = await repo.update(current_user.id, **data.model_dump(exclude_none=True))
    return UserResponse.model_validate(updated)


@router.get(
    "/{user_id}",
    response_model=UserResponse,
    summary="Get user by ID (admin only)",
)
async def get_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_session),
    _: UserResponse = Depends(require_roles("admin")),
):
    repo = UserRepository(db)
    user = await repo.get_by_id(user_id)
    if not user:
        from fastapi import HTTPException
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return UserResponse.model_validate(user)


@router.delete(
    "/me",
    response_model=MessageResponse,
    summary="Delete current user account",
)
async def delete_account(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    repo = UserRepository(db)
    await repo.soft_delete(current_user.id)
    return MessageResponse(message="Account deleted successfully")
