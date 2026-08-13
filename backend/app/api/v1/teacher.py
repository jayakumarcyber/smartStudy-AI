from __future__ import annotations

from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.dependencies import get_current_user, require_roles
from app.schemas.user import UserResponse

router = APIRouter(prefix="/teacher", tags=["Teacher"])


@router.get("/dashboard")
async def teacher_dashboard(current_user: UserResponse = Depends(require_roles("teacher"))):
    return {
        "totalStudents": 0,
        "totalClasses": 0,
        "totalNotes": 0,
        "totalQuizzes": 0,
        "classPerformance": [],
    }


@router.get("/activity")
async def teacher_activity(current_user: UserResponse = Depends(require_roles("teacher"))):
    return {"items": [], "total": 0}


@router.get("/classes")
async def list_classes(current_user: UserResponse = Depends(require_roles("teacher"))):
    return {"items": [], "total": 0}


@router.post("/classes")
async def create_class(data: dict, current_user: UserResponse = Depends(require_roles("teacher"))):
    return {
        "id": "00000000-0000-0000-0000-000000000001",
        "name": data.get("name", "New Class"),
        "description": data.get("description", ""),
        "subject": data.get("subject", ""),
        "code": "CLASS01",
        "studentCount": 0,
    }


@router.delete("/classes/{class_id}")
async def delete_class(class_id: UUID, current_user: UserResponse = Depends(require_roles("teacher"))):
    return {"message": "Class deleted"}


@router.get("/students")
async def list_students(current_user: UserResponse = Depends(require_roles("teacher"))):
    return {"items": [], "total": 0}


@router.post("/invite")
async def invite_student(data: dict, current_user: UserResponse = Depends(require_roles("teacher"))):
    return {"message": "Invitation sent", "email": data.get("email", "")}


@router.get("/analytics")
async def teacher_analytics(
    class_id: Optional[str] = None,
    current_user: UserResponse = Depends(require_roles("teacher")),
):
    return {
        "avgQuizScore": 0,
        "completionRate": 0,
        "totalStudents": 0,
        "activeToday": 0,
        "classBreakdown": [],
    }


@router.post("/share")
async def share_content(data: dict, current_user: UserResponse = Depends(require_roles("teacher"))):
    return {"message": "Content shared successfully"}
