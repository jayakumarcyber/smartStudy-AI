from __future__ import annotations

import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional
from uuid import UUID

from app.core.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    def __init__(self):
        self._client: Optional["smtplib.SMTP"] = None
        self._initialized = False

    async def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
    ) -> bool:
        try:
            import smtplib

            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"{settings.smtp_from_name} <{settings.smtp_from_email}>"
            msg["To"] = to_email

            if not text_content:
                import re
                text_content = re.sub(r"<[^>]+>", "", html_content).strip()

            msg.attach(MIMEText(text_content, "plain"))
            msg.attach(MIMEText(html_content, "html"))

            if settings.app_env == "testing":
                logger.info(f"[EMAIL DISABLED IN TESTING] To: {to_email}, Subject: {subject}")
                return True

            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as server:
                server.starttls()
                if settings.smtp_user and settings.smtp_password:
                    server.login(settings.smtp_user, settings.smtp_password)
                server.sendmail(settings.smtp_from_email, to_email, msg.as_string())

            logger.info(f"Email sent to {to_email}: {subject}")
            return True
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {e}")
            return False

    async def send_verification_email(
        self, to_email: str, token: str, username: str
    ) -> bool:
        subject = "Verify your email - SmartStudy AI"
        verify_url = f"{settings.app_url or 'http://localhost:3000'}/verify-email?token={token}"
        html = f"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:sans-serif;padding:20px;max-width:600px;margin:auto;">
<h2>Welcome to SmartStudy AI!</h2>
<p>Hi {username},</p>
<p>Please verify your email address by clicking the link below:</p>
<p><a href="{verify_url}" style="display:inline-block;padding:12px 24px;background:#4f46e5;color:white;text-decoration:none;border-radius:6px;">Verify Email</a></p>
<p>Or copy and paste this link: {verify_url}</p>
<p>This link expires in {settings.verification_token_expire_minutes} minutes.</p>
<p>If you did not create an account, please ignore this email.</p>
</body>
</html>"""
        return await self.send_email(to_email, subject, html)

    async def send_password_reset_email(
        self, to_email: str, token: str, username: str
    ) -> bool:
        subject = "Reset your password - SmartStudy AI"
        reset_url = f"{settings.app_url or 'http://localhost:3000'}/reset-password?token={token}"
        html = f"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:sans-serif;padding:20px;max-width:600px;margin:auto;">
<h2>Password Reset Request</h2>
<p>Hi {username},</p>
<p>We received a request to reset your password. Click the link below:</p>
<p><a href="{reset_url}" style="display:inline-block;padding:12px 24px;background:#4f46e5;color:white;text-decoration:none;border-radius:6px;">Reset Password</a></p>
<p>Or copy and paste this link: {reset_url}</p>
<p>This link expires in {settings.password_reset_token_expire_minutes} minutes.</p>
<p>If you did not request a password reset, please ignore this email.</p>
</body>
</html>"""
        return await self.send_email(to_email, subject, html)


email_service = EmailService()
