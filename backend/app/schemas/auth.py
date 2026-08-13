from __future__ import annotations

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, EmailStr

from app.schemas.user import (
    ChangePasswordRequest,
    PasswordResetConfirmRequest,
    TokenResponse,
    UserResponse,
)


class RegisterResponse(BaseModel):
    user: UserResponse
    tokens: TokenResponse
    message: str = "Registration successful. Please verify your email."


class LoginResponse(BaseModel):
    user: UserResponse
    tokens: TokenResponse


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class EmailVerificationRequest(BaseModel):
    token: str


class EmailVerificationResponse(BaseModel):
    message: str = "Email verified successfully"


class PasswordResetRequest(BaseModel):
    email: EmailStr
