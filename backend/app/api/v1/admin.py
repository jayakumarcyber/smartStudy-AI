from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import List, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.dependencies import get_current_user, require_roles
from app.repositories.audit_log import AuditLogRepository
from app.repositories.user import UserRepository
from app.schemas.audit import AuditLogResponse
from app.schemas.common import MessageResponse
from app.schemas.user import UserResponse, UserUpdate
from app.services.audit import AuditService

router = APIRouter()


@router.get(
    "/dashboard",
    response_model=dict,
    summary="Get admin dashboard stats",
)
async def admin_dashboard(
    db: AsyncSession = Depends(get_session),
    _: UserResponse = Depends(require_roles("admin")),
):
    user_repo = UserRepository(db)
    audit_repo = AuditLogRepository(db)

    total_users = await user_repo.count()
    total_teachers = await user_repo.count(role="teacher")
    total_students = await user_repo.count(role="student")
    total_admins = await user_repo.count(role="admin")
    active_today = await audit_repo.count_by_action(
        "login", since=datetime.now(timezone.utc) - timedelta(days=1)
    )

    recent_audit = await audit_repo.get_recent(limit=10)

    return {
        "totalUsers": total_users,
        "totalTeachers": total_teachers,
        "totalStudents": total_students,
        "totalAdmins": total_admins,
        "activeToday": active_today,
        "recentActivity": [
            {
                "id": str(a.id),
                "action": a.action,
                "details": a.details,
                "createdAt": a.created_at.isoformat(),
            }
            for a in recent_audit
        ],
    }


@router.get(
    "/users",
    response_model=List[UserResponse],
    summary="List all users",
)
async def list_users(
    db: AsyncSession = Depends(get_session),
    _: UserResponse = Depends(require_roles("admin")),
    role: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    repo = UserRepository(db)
    if role:
        return await repo.find_all(skip=skip, limit=limit, role=role)
    users = await repo.find_all(skip=skip, limit=limit)
    if search:
        search_lower = search.lower()
        users = [
            u for u in users
            if search_lower in u.email.lower()
            or search_lower in u.full_name.lower()
            or search_lower in u.username.lower()
        ]
    return [UserResponse.model_validate(u) for u in users]


@router.get(
    "/users/{user_id}",
    response_model=UserResponse,
    summary="Get user by ID",
)
async def get_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_session),
    _: UserResponse = Depends(require_roles("admin")),
):
    repo = UserRepository(db)
    user = await repo.get_by_id_including_inactive(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse.model_validate(user)


@router.patch(
    "/users/{user_id}",
    response_model=UserResponse,
    summary="Update user (admin)",
)
async def update_user(
    user_id: UUID,
    data: UserUpdate,
    request: Request,
    db: AsyncSession = Depends(get_session),
    current_user: UserResponse = Depends(require_roles("admin")),
):
    repo = UserRepository(db)
    user = await repo.get_by_id_including_inactive(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    updated = await repo.update(
        user_id,
        **data.model_dump(exclude_none=True),
    )
    audit = AuditService(db)
    await audit.log(
        action="user_updated",
        user_id=current_user.id,
        resource="user",
        resource_id=str(user_id),
        request=request,
    )
    return UserResponse.model_validate(updated)


@router.patch(
    "/users/{user_id}/role",
    response_model=MessageResponse,
    summary="Change user role",
)
async def change_user_role(
    user_id: UUID,
    new_role: str = Query(...),
    request: Request = None,  # type: ignore
    db: AsyncSession = Depends(get_session),
    current_user: UserResponse = Depends(require_roles("admin")),
):
    allowed_roles = {"student", "teacher", "admin"}
    if new_role.lower() not in allowed_roles:
        raise HTTPException(
            status_code=400,
            detail=f"Role must be one of: {', '.join(sorted(allowed_roles))}",
        )

    repo = UserRepository(db)
    user = await repo.get_by_id_including_inactive(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    old_role = user.role
    await repo.update(user_id, role=new_role.lower())

    audit = AuditService(db)
    await audit.log_role_change(
        current_user.id, user_id, old_role, new_role.lower(), request
    )
    return MessageResponse(
        message=f"User role changed from {old_role} to {new_role.lower()}"
    )


@router.post(
    "/users/{user_id}/deactivate",
    response_model=MessageResponse,
    summary="Deactivate user",
)
async def deactivate_user(
    user_id: UUID,
    request: Request,
    db: AsyncSession = Depends(get_session),
    current_user: UserResponse = Depends(require_roles("admin")),
):
    repo = UserRepository(db)
    user = await repo.get_by_id_including_inactive(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if str(user.id) == str(current_user.id):
        raise HTTPException(status_code=400, detail="Cannot deactivate yourself")

    await repo.update(user_id, is_active=False)

    audit = AuditService(db)
    await audit.log(
        action="user_deactivated",
        user_id=current_user.id,
        resource="user",
        resource_id=str(user_id),
        request=request,
    )
    return MessageResponse(message="User deactivated successfully")


@router.post(
    "/users/{user_id}/activate",
    response_model=MessageResponse,
    summary="Activate user",
)
async def activate_user(
    user_id: UUID,
    request: Request,
    db: AsyncSession = Depends(get_session),
    current_user: UserResponse = Depends(require_roles("admin")),
):
    repo = UserRepository(db)
    user = await repo.get_by_id_including_inactive(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    await repo.update(user_id, is_active=True)

    audit = AuditService(db)
    await audit.log(
        action="user_activated",
        user_id=current_user.id,
        resource="user",
        resource_id=str(user_id),
        request=request,
    )
    return MessageResponse(message="User activated successfully")


@router.get(
    "/audit-logs",
    response_model=List[AuditLogResponse],
    summary="Get audit logs",
)
async def list_audit_logs(
    db: AsyncSession = Depends(get_session),
    _: UserResponse = Depends(require_roles("admin")),
    action: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
):
    repo = AuditLogRepository(db)
    if action:
        logs = await repo.get_by_action(action, limit=limit, offset=offset)
    else:
        logs = await repo.get_recent(limit=limit, offset=offset)
    return [AuditLogResponse.model_validate(log) for log in logs]


@router.get(
    "/analytics",
    response_model=dict,
    summary="Get system analytics",
)
async def system_analytics(
    db: AsyncSession = Depends(get_session),
    _: UserResponse = Depends(require_roles("admin")),
):
    user_repo = UserRepository(db)
    audit_repo = AuditLogRepository(db)

    total_users = await user_repo.count()
    teachers = await user_repo.count(role="teacher")
    students = await user_repo.count(role="student")
    admins = await user_repo.count(role="admin")

    now = datetime.now(timezone.utc)
    logins_24h = await audit_repo.count_by_action("login", since=now - timedelta(days=1))
    logins_7d = await audit_repo.count_by_action("login", since=now - timedelta(days=7))
    logins_30d = await audit_repo.count_by_action("login", since=now - timedelta(days=30))

    registrations_24h = await audit_repo.count_by_action(
        "user_registered", since=now - timedelta(days=1)
    )
    registrations_7d = await audit_repo.count_by_action(
        "user_registered", since=now - timedelta(days=7)
    )

    return {
        "totalUsers": total_users,
        "teachers": teachers,
        "students": students,
        "admins": admins,
        "logins24h": logins_24h,
        "logins7d": logins_7d,
        "logins30d": logins_30d,
        "registrations24h": registrations_24h,
        "registrations7d": registrations_7d,
        "userDistribution": {
            "teachers": teachers,
            "students": students,
            "admins": admins,
        },
    }


@router.get(
    "/settings",
    response_model=dict,
    summary="Get system settings",
)
async def get_settings(
    _: UserResponse = Depends(require_roles("admin")),
):
    from app.core.config import settings

    return {
        "appName": settings.app_name,
        "appVersion": settings.app_version,
        "appEnv": settings.app_env,
        "debug": settings.debug,
        "rateLimitEnabled": True,
        "rateLimitRequests": settings.rate_limit_per_minute,
        "rateLimitWindow": 60,
        "maxUploadSize": 50,
    }


@router.get(
    "/courses",
    response_model=dict,
    summary="List all courses",
)
async def list_courses(
    _: UserResponse = Depends(require_roles("admin")),
):
    return {"items": [], "total": 0}
