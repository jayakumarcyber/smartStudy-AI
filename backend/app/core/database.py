from __future__ import annotations

from typing import AsyncGenerator, Optional

from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings

is_sqlite = "sqlite" in settings.database_url

async_engine_kwargs: dict = {"echo": settings.debug}
if not is_sqlite:
    async_engine_kwargs.update(pool_size=20, max_overflow=10, pool_pre_ping=True, pool_recycle=3600)

engine = create_async_engine(settings.database_url, **async_engine_kwargs)

sync_engine_kwargs: dict = {"echo": settings.debug}
if not is_sqlite:
    sync_engine_kwargs.update(pool_size=10, max_overflow=5, pool_pre_ping=True)

sync_engine = create_engine(settings.database_sync_url, **sync_engine_kwargs)

SessionLocal = sessionmaker(bind=sync_engine)

async_session_factory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


# Test database configuration
TEST_DATABASE_URL = "sqlite+aiosqlite:///./test.db"
test_engine = create_async_engine(TEST_DATABASE_URL, echo=False)
test_async_session_factory = async_sessionmaker(
    test_engine, class_=AsyncSession, expire_on_commit=False
)


async def get_session() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_factory() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db() -> None:
    async with engine.begin() as conn:
        from app.models import BaseModel

        await conn.run_sync(BaseModel.metadata.create_all)


async def close_db() -> None:
    await engine.dispose()
