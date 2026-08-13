from __future__ import annotations

from typing import Optional
from uuid import UUID

from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import BaseModel
from app.models.guid import GUID


class AuditLog(BaseModel):
    __tablename__ = "audit_logs"

    user_id: Mapped[Optional[UUID]] = mapped_column(
        GUID, nullable=True, index=True
    )
    action: Mapped[str] = mapped_column(
        String(100), nullable=False, index=True
    )
    resource: Mapped[Optional[str]] = mapped_column(
        String(100), nullable=True
    )
    resource_id: Mapped[Optional[str]] = mapped_column(
        String(100), nullable=True
    )
    details: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    ip_address: Mapped[Optional[str]] = mapped_column(
        String(45), nullable=True
    )
    user_agent: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="success"
    )
