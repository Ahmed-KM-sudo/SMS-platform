"""
Email service for sending password reset emails.
In development mode, it prints the reset link to the console.
In production mode, it uses SMTP to send emails.
"""
import os
import secrets
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta, timezone
from typing import Optional
import logging

logger = logging.getLogger(__name__)


class EmailService:
    def __init__(self):
        self.smtp_host = os.getenv("SMTP_HOST", "")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_user = os.getenv("SMTP_USER", "")
        self.smtp_password = os.getenv("SMTP_PASSWORD", "")
        self.from_email = os.getenv("EMAIL_FROM", "noreply@sms-platform.com")
        self.frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
        self.dev_mode = not self.smtp_host or os.getenv("EMAIL_DEV_MODE", "true").lower() == "true"
    
    def generate_reset_token(self) -> str:
        """Generate a 6-digit numeric OTP for password reset."""
        return "".join(secrets.choice("0123456789") for _ in range(6))
    
    def get_token_expiry(self, hours: int = 1) -> datetime:
        """Get the expiry time for a reset token (default 15 mins for OTP)."""
        # Overriding hours logic to default to shorter time for OTP security if not specified differently
        # But keeping signature compatible
        return datetime.now(timezone.utc) + timedelta(minutes=15)
    
    def send_password_reset_email(
        self, 
        to_email: str, 
        reset_token: str, 
        user_name: str = "Utilisateur"
    ) -> bool:
        """
        Send a password reset email with OTP.
        In dev mode, prints the code to console.
        In production, sends via SMTP.
        """
        # reset_link = f"{self.frontend_url}/reset-password/{reset_token}" # No longer sending link
        
        if self.dev_mode:
            # Development mode - log the link
            logger.info("=" * 60)
            logger.info("🔐 PASSWORD RESET CODE (Dev Mode)")
            logger.info(f"   User: {user_name}")
            logger.info(f"   Email: {to_email}")
            logger.info(f"   CODE: {reset_token}")
            logger.info("=" * 60)
            print("\n" + "=" * 60)
            print("🔐 PASSWORD RESET CODE (Dev Mode)")
            print(f"   User: {user_name}")
            print(f"   Email: {to_email}")
            print(f"   CODE: {reset_token}")
            print("=" * 60 + "\n")
            return True
        
        # Production mode - send email via SMTP
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = "Votre code de réinitialisation - SMS Platform"
            msg["From"] = self.from_email
            msg["To"] = to_email
            
            # Plain text version
            text_content = f"""
Bonjour {user_name},

Vous avez demandé à réinitialiser votre mot de passe sur SMS Platform.

Votre code de vérification est : {reset_token}

Ce code est valide pendant 15 minutes.

Si vous n'avez pas fait cette demande, vous pouvez ignorer cet email.

Cordialement,
L'équipe SMS Platform
            """
            
            # HTML version
            html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
        .content {{ background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }}
        .code {{ font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #3b82f6; text-align: center; margin: 20px 0; }}
        .footer {{ text-align: center; color: #6b7280; font-size: 12px; margin-top: 20px; }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Réinitialisation du mot de passe</h1>
        </div>
        <div class="content">
            <p>Bonjour <strong>{user_name}</strong>,</p>
            <p>Vous avez demandé à réinitialiser votre mot de passe sur SMS Platform.</p>
            <p>Votre code de vérification est :</p>
            <div class="code">{reset_token}</div>
            <p><small>Ce code est valide pendant <strong>15 minutes</strong>.</small></p>
            <p>Si vous n'avez pas fait cette demande, vous pouvez ignorer cet email.</p>
        </div>
        <div class="footer">
            <p>SMS Platform - Votre solution de campagnes SMS</p>
        </div>
    </div>
</body>
</html>
            """
            
            msg.attach(MIMEText(text_content, "plain"))
            msg.attach(MIMEText(html_content, "html"))
            
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                server.starttls()
                if self.smtp_user and self.smtp_password:
                    server.login(self.smtp_user, self.smtp_password)
                server.sendmail(self.from_email, to_email, msg.as_string())
            
            logger.info(f"Password reset email sent to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send password reset email: {str(e)}")
            return False

# Singleton instance
email_service = EmailService()
