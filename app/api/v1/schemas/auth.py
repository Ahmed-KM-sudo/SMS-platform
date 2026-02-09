from pydantic import BaseModel, EmailStr, Field
from typing import Optional

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None = None

class UserLogin(BaseModel):
    identifiant: str
    password: str

class UserRegister(BaseModel):
    nom_agent: str = Field(..., min_length=2, max_length=100, description="Full name")
    identifiant: str = Field(..., min_length=3, max_length=50, description="Login identifier")
    email: Optional[EmailStr] = Field(None, description="Email address (optional)")
    password: str = Field(..., min_length=8, description="Password (min 8 characters)")
    role: str = Field(default="agent", description="User role")


class UserResponse(BaseModel):
    id_agent: int
    nom_agent: str
    identifiant: str
    email: Optional[str] = None
    role: str
    is_active: bool
    
    class Config:
        from_attributes = True


class ForgotPasswordRequest(BaseModel):
    identifier: str = Field(..., description="User identifier or email")


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., description="Password reset token")
    new_password: str = Field(..., min_length=8, description="New password (min 8 characters)")


class MessageResponse(BaseModel):
    message: str
    success: bool = True
    reset_link: Optional[str] = None  # Only populated in dev mode for password reset
