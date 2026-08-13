import asyncio
from app.core.database import async_session_factory
from app.services.auth import AuthService
from app.schemas.user import UserLogin
from app.core.security import verify_password
import sqlite3

conn = sqlite3.connect("smartstudy.db")
cur = conn.cursor()
cur.execute("SELECT email, hashed_password FROM users")
rows = cur.fetchall()
conn.close()

for email, h in rows:
    try:
        valid = verify_password("Test1234!", h)
        print(f"User {email}: verify_password with 'Test1234!' = {valid}")
    except Exception as e:
        print(f"User {email}: verify_password EXCEPTION: {e}")
