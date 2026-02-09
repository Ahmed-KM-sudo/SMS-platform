from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.v1.schemas import user as user_schema
from app.api.v1.schemas.auth import UserRegister, UserResponse
from app.services import user_service
from app.db.session import get_db
from app.db.models import Agent
from app.core.security import get_current_user, get_password_hash
from app.core.rbac import require_admin

router = APIRouter()


@router.get("/me", response_model=user_schema.User)
def read_users_me(current_user: Agent = Depends(get_current_user)):
    """
    Get current user.
    """
    return current_user


@router.post("/create", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user_by_admin(
    user_data: UserRegister, 
    db: Session = Depends(get_db),
    current_user: Agent = Depends(require_admin)
):
    """
    Create a new user account (Admin only).
    
    Admins can create users with any role including other admins.
    """
    # Check if identifier already exists
    existing_user = db.query(Agent).filter(Agent.identifiant == user_data.identifiant).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this identifier already exists"
        )
    
    # Validate role
    allowed_roles = ["agent", "supervisor", "admin"]
    requested_role = user_data.role.lower() if user_data.role else "agent"
    
    if requested_role not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role. Must be one of: {', '.join(allowed_roles)}"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    new_user = Agent(
        nom_agent=user_data.nom_agent,
        identifiant=user_data.identifiant,
        mot_de_passe=hashed_password,
        role=requested_role,
        is_active=True
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user


@router.get("/", response_model=List[UserResponse])
def get_all_users(
    db: Session = Depends(get_db),
    current_user: Agent = Depends(require_admin)
):
    """
    Get all users (Admin only).
    """
    users = db.query(Agent).all()
    return users


@router.get("/{user_id}", response_model=UserResponse)
def get_user_by_id(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: Agent = Depends(require_admin)
):
    """
    Get user by ID (Admin only).
    """
    user = db.query(Agent).filter(Agent.id_agent == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return user


@router.put("/me/password")
def update_password(
    password_data: user_schema.UserPasswordUpdate,
    db: Session = Depends(get_db),
    current_user: Agent = Depends(get_current_user)
):
    """
    Update current user's password.
    """
    from app.core.security import verify_password
    
    if not verify_password(password_data.current_password, current_user.mot_de_passe):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mot de passe actuel incorrect"
        )
    
    current_user.mot_de_passe = get_password_hash(password_data.new_password)
    db.commit()
    
    return {"message": "Mot de passe mis à jour avec succès", "success": True}
