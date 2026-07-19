from __future__ import annotations

import asyncio
import uuid

from app.core.database import async_session_factory, init_db
from app.core.security import hash_password
from app.models.user import User


async def seed() -> None:
    await init_db()

    async with async_session_factory() as session:
        admin = User(
            id=uuid.uuid4(),
            email="admin@smartstudy.ai",
            username="admin",
            hashed_password=hash_password("Admin123!"),
            full_name="System Admin",
            role="admin",
            is_verified=True,
        )
        session.add(admin)

        teacher = User(
            id=uuid.uuid4(),
            email="teacher@smartstudy.ai",
            username="teacher1",
            hashed_password=hash_password("Teacher123!"),
            full_name="Demo Teacher",
            role="teacher",
            is_verified=True,
        )
        session.add(teacher)

        student = User(
            id=uuid.uuid4(),
            email="student@smartstudy.ai",
            username="student1",
            hashed_password=hash_password("Student123!"),
            full_name="Demo Student",
            role="student",
            is_verified=True,
        )
        session.add(student)

        await session.commit()

    print("Seed data created successfully!")
    print("Admin:   admin@smartstudy.ai / Admin123!")
    print("Teacher: teacher@smartstudy.ai / Teacher123!")
    print("Student: student@smartstudy.ai / Student123!")


if __name__ == "__main__":
    asyncio.run(seed())
