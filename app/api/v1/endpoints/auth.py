from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from datetime import datetime, timezone
from app.api.v1.schemas.auth import (
    UserLogin, Token, UserRegister, UserResponse,
    ForgotPasswordRequest, ResetPasswordRequest, MessageResponse
)
from app.core.security import verify_password, create_access_token, get_password_hash
from app.db.session import get_db
from app.db.models import Agent, PasswordResetToken
from app.services.email_service import email_service

router = APIRouter()


@router.post("/login", response_model=Token)
def login(form_data: UserLogin, db: Session = Depends(get_db)):
    """
    Logs in a user and returns an access token.
    """
    user = db.query(Agent).filter(Agent.identifiant == form_data.identifiant).first()
    if not user or not verify_password(form_data.password, user.mot_de_passe):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")

    access_token = create_access_token(
        subject=user.identifiant,
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """
    Register a new user account.
    
    Role Assignment Rules:
    - agent: Anyone can register as agent (default)
    - supervisor: Anyone can register as supervisor
    - admin: Restricted - only if no admin exists in system, otherwise requires admin approval
    """
    try:
        # Check if identifier already exists
        existing_user = db.query(Agent).filter(Agent.identifiant == user_data.identifiant).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="An account with this identifier already exists"
            )
        
        # Check if email already exists (if provided)
        if user_data.email:
            existing_email = db.query(Agent).filter(Agent.email == user_data.email).first()
            if existing_email:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="An account with this email already exists"
                )
        
        # Validate role
        allowed_roles = ["agent", "supervisor", "admin"]
        requested_role = user_data.role.lower() if user_data.role else "agent"
        
        if requested_role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid role. Must be one of: {', '.join(allowed_roles)}"
            )
        
        # Check if trying to register as admin
        if requested_role == "admin":
            # Check if any admin exists
            existing_admin = db.query(Agent).filter(Agent.role == "admin").first()
            if existing_admin:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Cannot register as admin. Admin accounts must be created by existing administrators."
                )
            # If no admin exists, allow first admin creation
        
        # Create new user
        hashed_password = get_password_hash(user_data.password)
        new_user = Agent(
            nom_agent=user_data.nom_agent,
            identifiant=user_data.identifiant,
            email=user_data.email,
            mot_de_passe=hashed_password,
            role=requested_role,
            is_active=True
        )
        
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        return new_user
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        with open("error_log.txt", "w") as f:
            f.write("ERROR REGISTERING USER:\n")
            traceback.print_exc(file=f)
        print("ERROR REGISTERING USER:")
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal Server Error: {str(e)}"
        )


@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Request a password reset link.
    Accepts either identifier or email.
    Always returns success message to prevent user enumeration.
    """
    # Find user by identifier or email
    user = db.query(Agent).filter(
        or_(
            Agent.identifiant == request.identifier,
            Agent.email == request.identifier
        )
    ).first()
    
    # Always return success message to prevent enumeration
    if not user:
        return MessageResponse(
            message="Si un compte existe avec cet identifiant, un lien de réinitialisation a été envoyé.",
            success=True
        )
    
    # Invalidate any existing tokens for this user
    db.query(PasswordResetToken).filter(
        PasswordResetToken.agent_id == user.id_agent,
        PasswordResetToken.used == False
    ).update({"used": True})
    
    # Generate new reset token
    token = email_service.generate_reset_token()
    expires_at = email_service.get_token_expiry(hours=1)
    
    # Save token to database
    reset_token = PasswordResetToken(
        agent_id=user.id_agent,
        token=token,
        expires_at=expires_at,
        used=False
    )
    db.add(reset_token)
    db.commit()
    
    # Send reset email (or log to console in dev mode)
    email = user.email or f"{user.identifiant}@placeholder.local"
    email_service.send_password_reset_email(
        to_email=email,
        reset_token=token,
        user_name=user.nom_agent
    )
    
    # In dev mode, include the reset link in the response for convenience
    if email_service.dev_mode:
        reset_link = f"{email_service.frontend_url}/reset-password/{token}"
        return MessageResponse(
            message="Si un compte existe avec cet identifiant, un lien de réinitialisation a été envoyé.",
            success=True,
            reset_link=reset_link  # Only in dev mode
        )
    
    return MessageResponse(
        message="Si un compte existe avec cet identifiant, un lien de réinitialisation a été envoyé.",
        success=True
    )


@router.get("/verify-reset-token/{token}", response_model=MessageResponse)
def verify_reset_token(token: str, db: Session = Depends(get_db)):
    """
    Verify if a password reset token is valid.
    """
    reset_token = db.query(PasswordResetToken).filter(
        PasswordResetToken.token == token,
        PasswordResetToken.used == False
    ).first()
    
    if not reset_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token invalide ou déjà utilisé"
        )
    
    # Check if token has expired
    if reset_token.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le lien de réinitialisation a expiré"
        )
    
    return MessageResponse(
        message="Token valide",
        success=True
    )


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    """
    Reset user password using a valid reset token.
    """
    # Find the reset token
    reset_token = db.query(PasswordResetToken).filter(
        PasswordResetToken.token == request.token,
        PasswordResetToken.used == False
    ).first()
    
    if not reset_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token invalide ou déjà utilisé"
        )
    
    # Check if token has expired
    if reset_token.expires_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le lien de réinitialisation a expiré"
        )
    
    # Get the user
    user = db.query(Agent).filter(Agent.id_agent == reset_token.agent_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur non trouvé"
        )
    
    # Update password
    user.mot_de_passe = get_password_hash(request.new_password)
    
    # Mark token as used
    reset_token.used = True
    
    db.commit()
    
    return MessageResponse(
        message="Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter.",
        success=True
    )

