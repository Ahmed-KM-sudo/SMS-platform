"""
Role-Based Access Control (RBAC) utilities and decorators.

Hierarchie des Rôles (basée sur la structure Call Center):

ADMIN (Administrateur Système)
  ↓ supervise et gère
SUPERVISOR (Chef d'Équipe / Manager)
  ↓ dirige et supervise
AGENT (Opérateur de Call Center)

Role Hierarchy:
- ADMIN: Contrôle total du système
- SUPERVISOR: Gestion d'équipes d'agents, Validation des campagnes
- AGENT: Exécution des campagnes, Gestion des contacts
"""

from functools import wraps
from fastapi import HTTPException, status, Depends
from app.db.models import Agent
from app.core.security import get_current_user

# Define role hierarchy (higher number = more privileges)
ROLE_HIERARCHY = {
    'agent': 1,
    'supervisor': 2,
    'admin': 3
}

# Define permissions for each role based on call center structure
ROLE_PERMISSIONS = {
    # AGENT (Opérateur de Call Center)
    # - Exécution des campagnes
    # - Gestion des contacts
    'agent': {
        'execute_campaigns',        # Exécuter les campagnes assignées
        'view_own_campaigns',        # Voir ses propres campagnes
        'send_messages',             # Envoyer des messages
        'view_messages',             # Voir les messages
        'manage_contacts',           # Gérer les contacts
        'view_contacts',             # Voir les contacts
        'create_contacts',           # Créer des contacts
        'edit_contacts',             # Modifier des contacts
        'view_templates',            # Voir les templates de messages
        'view_mailing_lists',        # Voir les listes de diffusion
    },
    
    # SUPERVISOR (Chef d'Équipe / Manager)
    # - Gestion d'équipes d'agents
    # - Validation des campagnes
    # Hérite de toutes les permissions AGENT +
    'supervisor': {
        # Permissions Agent
        'execute_campaigns',
        'view_own_campaigns',
        'send_messages',
        'view_messages',
        'manage_contacts',
        'view_contacts',
        'create_contacts',
        'edit_contacts',
        'view_templates',
        'view_mailing_lists',
        
        # Permissions Supervisor supplémentaires
        'view_all_campaigns',        # Voir toutes les campagnes
        'create_campaigns',          # Créer des campagnes
        'edit_campaigns',            # Modifier des campagnes
        'validate_campaigns',        # Valider des campagnes
        'launch_campaigns',          # Lancer des campagnes
        'pause_campaigns',           # Mettre en pause des campagnes
        'view_team_agents',          # Voir son équipe d'agents
        'assign_campaigns',          # Assigner des campagnes aux agents
        'create_templates',          # Créer des templates
        'edit_templates',            # Modifier des templates
        'manage_mailing_lists',      # Gérer les listes de diffusion
        'view_analytics',            # Voir les statistiques
        'view_reports',              # Voir les rapports
        'export_reports',            # Exporter les rapports
        'view_queue_dashboard',      # Voir le tableau de bord des files
        'cancel_messages',           # Annuler des messages
        'retry_messages',            # Réessayer des messages
    },
    
    # ADMIN (Administrateur Système)
    # - Contrôle total du système
    # Hérite de toutes les permissions SUPERVISOR +
    'admin': {
        # Permissions Agent
        'execute_campaigns',
        'view_own_campaigns',
        'send_messages',
        'view_messages',
        'manage_contacts',
        'view_contacts',
        'create_contacts',
        'edit_contacts',
        'view_templates',
        'view_mailing_lists',
        
        # Permissions Supervisor
        'view_all_campaigns',
        'create_campaigns',
        'edit_campaigns',
        'validate_campaigns',
        'launch_campaigns',
        'pause_campaigns',
        'view_team_agents',
        'assign_campaigns',
        'create_templates',
        'edit_templates',
        'manage_mailing_lists',
        'view_analytics',
        'view_reports',
        'export_reports',
        'view_queue_dashboard',
        'cancel_messages',
        'retry_messages',
        
        # Permissions Admin supplémentaires (Contrôle total)
        'delete_campaigns',          # Supprimer des campagnes
        'delete_messages',           # Supprimer des messages
        'delete_contacts',           # Supprimer des contacts
        'delete_templates',          # Supprimer des templates
        'view_all_users',            # Voir tous les utilisateurs
        'create_users',              # Créer des utilisateurs
        'edit_users',                # Modifier des utilisateurs
        'delete_users',              # Supprimer des utilisateurs
        'manage_user_roles',         # Gérer les rôles des utilisateurs
        'manage_system_settings',    # Gérer les paramètres système
        'configure_integrations',    # Configurer les intégrations (Twilio, etc.)
        'view_audit_logs',           # Voir les logs d'audit
        'manage_permissions',        # Gérer les permissions
        'system_backup',             # Sauvegarder le système
        'system_restore',            # Restaurer le système
    }
}


def has_permission(user: Agent, permission: str) -> bool:
    """Check if a user has a specific permission."""
    if not user or not user.is_active:
        return False
    
    user_role = user.role.lower()
    role_permissions = ROLE_PERMISSIONS.get(user_role, set())
    
    return permission in role_permissions


def has_role(user: Agent, required_role: str) -> bool:
    """Check if user has the required role or higher."""
    if not user or not user.is_active:
        return False
    
    user_level = ROLE_HIERARCHY.get(user.role.lower(), 0)
    required_level = ROLE_HIERARCHY.get(required_role.lower(), 999)
    
    return user_level >= required_level


def require_role(role: str):
    """Decorator to require a specific role or higher."""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, current_user: Agent = Depends(get_current_user), **kwargs):
            if not has_role(current_user, role):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"This action requires {role} role or higher"
                )
            return await func(*args, current_user=current_user, **kwargs)
        return wrapper
    return decorator


def require_permission(permission: str):
    """Decorator to require a specific permission."""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, current_user: Agent = Depends(get_current_user), **kwargs):
            if not has_permission(current_user, permission):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"You don't have permission to: {permission}"
                )
            return await func(*args, current_user=current_user, **kwargs)
        return wrapper
    return decorator


# Dependency functions for FastAPI
def require_admin(current_user: Agent = Depends(get_current_user)):
    """Require admin role."""
    if not has_role(current_user, 'admin'):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user


def require_supervisor(current_user: Agent = Depends(get_current_user)):
    """Require supervisor role or higher."""
    if not has_role(current_user, 'supervisor'):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Supervisor access required"
        )
    return current_user


def require_agent(current_user: Agent = Depends(get_current_user)):
    """Require any authenticated user (agent or higher)."""
    if not current_user or not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Authentication required"
        )
    return current_user
