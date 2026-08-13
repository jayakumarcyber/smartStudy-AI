from __future__ import annotations

from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.dependencies import get_current_user, require_roles
from app.repositories.user import UserRepository
from app.schemas.common import MessageResponse
from app.schemas.user import UserResponse, UserUpdate
from app.services.audit import AuditService
from app.services.auth import AuthService
from app.services.session import SessionManagementService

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


@router.get(
    "/me/sessions",
    response_model=List[dict],
    summary="Get current user's active sessions",
)
async def get_my_sessions(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = SessionManagementService(db)
    sessions = await service.get_active_sessions(current_user.id)
    return [
        {
            "id": str(s.id),
            "device_info": s.device_info,
            "ip_address": s.ip_address,
            "last_activity": s.last_activity.isoformat() if s.last_activity else None,
            "created_at": s.created_at.isoformat() if s.created_at else None,
            "user_agent": s.user_agent,
        }
        for s in sessions
    ]


@router.delete(
    "/me/sessions/{session_id}",
    response_model=MessageResponse,
    summary="Revoke a specific session",
)
async def revoke_session(
    session_id: UUID,
    request: Request,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db, request)
    await service.logout(current_user.id, session_id=session_id)
    return MessageResponse(message="Session revoked successfully")


@router.delete(
    "/me/sessions",
    response_model=MessageResponse,
    summary="Revoke all sessions (logout everywhere)",
)
async def revoke_all_sessions(
    request: Request,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = AuthService(db, request)
    await service.logout(current_user.id)
    return MessageResponse(message="All sessions revoked successfully")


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
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return UserResponse.model_validate(user)


@router.get(
    "/",
    response_model=List[UserResponse],
    summary="List all users (admin only)",
)
async def list_users(
    db: AsyncSession = Depends(get_session),
    _: UserResponse = Depends(require_roles("admin")),
    skip: int = 0,
    limit: int = 100,
):
    repo = UserRepository(db)
    users = await repo.find_all(skip=skip, limit=limit)
    return [UserResponse.model_validate(u) for u in users]


@router.patch(
    "/{user_id}/role",
    response_model=MessageResponse,
    summary="Change user role (admin only)",
)
async def change_user_role(
    user_id: UUID,
    new_role: str,
    request: Request,
    db: AsyncSession = Depends(get_session),
    current_user: UserResponse = Depends(require_roles("admin")),
):
    allowed_roles = {"student", "teacher", "admin"}
    if new_role.lower() not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Role must be one of: {', '.join(sorted(allowed_roles))}",
        )

    repo = UserRepository(db)
    user = await repo.get_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    old_role = user.role
    await repo.update(user_id, role=new_role.lower())

    audit = AuditService(db)
    await audit.log_role_change(
        current_user.id, user_id, old_role, new_role.lower(), request
    )

    return MessageResponse(
        message=f"User role changed from {old_role} to {new_role.lower()}"
    )


@router.patch(
    "/{user_id}/deactivate",
    response_model=MessageResponse,
    summary="Deactivate user account (admin only)",
)
async def deactivate_user(
    user_id: UUID,
    request: Request,
    db: AsyncSession = Depends(get_session),
    current_user: UserResponse = Depends(require_roles("admin")),
):
    repo = UserRepository(db)
    user = await repo.get_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    await repo.update(user_id, is_active=False)
    await SessionManagementService(db).revoke_all_sessions(user_id)

    audit = AuditService(db)
    await audit.log(
        action="user_deactivated",
        user_id=current_user.id,
        resource="user",
        resource_id=str(user_id),
        request=request,
    )

    return MessageResponse(message="User deactivated successfully")
