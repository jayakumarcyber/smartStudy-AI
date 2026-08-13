from __future__ import annotations

from datetime import datetime
from typing import Optional
from uuid import UUID

from sqlalchemy import Boolean, DateTime, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import BaseModel
from app.models.guid import GUID


class Session(BaseModel):
    __tablename__ = "sessions"

    user_id: Mapped[UUID] = mapped_column(
        GUID, nullable=False, index=True
    )
    refresh_token_hash: Mapped[str] = mapped_column(
        String(512), nullable=False
    )
    device_info: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    ip_address: Mapped[Optional[str]] = mapped_column(
        String(45), nullable=True
    )
    user_agent: Mapped[Optional[str]] = mapped_column(
        Text, nullable=True
    )
    last_activity: Mapped[datetime] = mapped_column(
        DateTime(),
        default=datetime.utcnow,
        nullable=False,
    )
    is_revoked: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False, index=True
    )
    expires_at: Mapped[datetime] = mapped_column(
        DateTime(), nullable=False
    )
