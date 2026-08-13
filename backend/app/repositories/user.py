from __future__ import annotations

from typing import Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    def __init__(self, session: AsyncSession):
        super().__init__(User, session)

    async def get_by_email(self, email: str) -> Optional[User]:
        from sqlalchemy import func
        stmt = select(User).where(func.lower(User.email) == email.lower().strip())
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def get_by_username(self, username: str) -> Optional[User]:
        stmt = select(User).where(User.username == username)
        result = await self.session.execute(stmt)
        return result.scalar_one_or_none()

    async def email_exists(self, email: str) -> bool:
        from sqlalchemy import func
        stmt = select(func.count()).select_from(User).where(func.lower(User.email) == email.lower().strip())
        result = await self.session.execute(stmt)
        return result.scalar_one() > 0

    async def username_exists(self, username: str) -> bool:
        return await self.exists(username=username.strip())

    async def update_refresh_token(
        self, user_id: UUID, refresh_token: Optional[str]
    ) -> None:
        user = await self.get_by_id_including_inactive(user_id)
        if user:
            user.refresh_token = refresh_token
            await self.session.flush()

    async def update_last_login(self, user_id: UUID) -> None:
        from datetime import datetime, timezone

        user = await self.get_by_id_including_inactive(user_id)
        if user:
            user.last_login = datetime.now(timezone.utc)
            await self.session.flush()
