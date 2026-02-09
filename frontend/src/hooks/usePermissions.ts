import { useAuth } from './useAuth';

/**
 * Hook pour vérifier les permissions basées sur les rôles
 * Aligné avec la structure Call Center
 */

// Hiérarchie des rôles
const ROLE_HIERARCHY = {
  agent: 1,
  supervisor: 2,
  admin: 3,
};

// Permissions par rôle (aligné avec backend app/core/rbac.py)
const ROLE_PERMISSIONS = {
  agent: new Set([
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
  ]),

  supervisor: new Set([
    // Permissions Agent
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
    // Permissions Supervisor supplémentaires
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
  ]),

  admin: new Set([
    // Toutes les permissions Supervisor +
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
    // Permissions Admin supplémentaires
    'delete_campaigns',
    'delete_messages',
    'delete_contacts',
    'delete_templates',
    'view_all_users',
    'create_users',
    'edit_users',
    'delete_users',
    'manage_user_roles',
    'manage_system_settings',
    'configure_integrations',
    'view_audit_logs',
    'manage_permissions',
    'system_backup',
    'system_restore',
  ]),
};

export const usePermissions = () => {
  const { user } = useAuth();

  /**
   * Vérifie si l'utilisateur a une permission spécifique
   */
  const hasPermission = (permission: string): boolean => {
    if (!user || !user.is_active) return false;

    const userRole = user.role?.toLowerCase() as 'agent' | 'supervisor' | 'admin';
    const rolePermissions = ROLE_PERMISSIONS[userRole];

    return rolePermissions ? rolePermissions.has(permission) : false;
  };

  /**
   * Vérifie si l'utilisateur a le rôle requis ou supérieur
   */
  const hasRole = (requiredRole: 'agent' | 'supervisor' | 'admin'): boolean => {
    if (!user || !user.is_active) return false;

    const userRole = user.role?.toLowerCase() as 'agent' | 'supervisor' | 'admin';
    const userLevel = ROLE_HIERARCHY[userRole] || 0;
    const requiredLevel = ROLE_HIERARCHY[requiredRole] || 999;

    return userLevel >= requiredLevel;
  };

  /**
   * Vérifie si l'utilisateur est un agent
   */
  const isAgent = (): boolean => {
    return user?.role?.toLowerCase() === 'agent';
  };

  /**
   * Vérifie si l'utilisateur est un supervisor ou plus
   */
  const isSupervisor = (): boolean => {
    return hasRole('supervisor');
  };

  /**
   * Vérifie si l'utilisateur est un admin
   */
  const isAdmin = (): boolean => {
    return user?.role?.toLowerCase() === 'admin';
  };

  /**
   * Permissions pour les campagnes
   */
  const canCreateCampaigns = (): boolean => hasPermission('create_campaigns');
  const canEditCampaigns = (): boolean => hasPermission('edit_campaigns');
  const canDeleteCampaigns = (): boolean => hasPermission('delete_campaigns');
  const canLaunchCampaigns = (): boolean => hasPermission('launch_campaigns');
  const canViewAllCampaigns = (): boolean => hasPermission('view_all_campaigns');

  /**
   * Permissions pour les templates
   */
  /**
   * Permissions pour les templates
   */
  const canCreateTemplates = (): boolean => hasPermission('create_templates');
  const canEditTemplates = (): boolean => hasPermission('edit_templates');
  const canDeleteTemplates = (): boolean => hasPermission('delete_templates');
  const canViewTemplates = (): boolean => hasPermission('view_templates');

  /**
   * Permissions pour les contacts
   */
  const canDeleteContacts = (): boolean => hasPermission('delete_contacts');

  /**
   * Permissions pour les messages
   */
  const canCancelMessages = (): boolean => hasPermission('cancel_messages');
  const canRetryMessages = (): boolean => hasPermission('retry_messages');
  const canDeleteMessages = (): boolean => hasPermission('delete_messages');

  /**
   * Permissions pour les listes de diffusion
   */
  const canManageMailingLists = (): boolean => hasPermission('manage_mailing_lists');
  const canViewMailingLists = (): boolean => hasPermission('view_mailing_lists');

  /**
   * Permissions pour analytics
   */
  const canViewAnalytics = (): boolean => hasPermission('view_analytics');
  const canViewReports = (): boolean => hasPermission('view_reports');

  /**
   * Permissions pour la gestion des utilisateurs
   */
  const canViewAllUsers = (): boolean => hasPermission('view_all_users');
  const canCreateUsers = (): boolean => hasPermission('create_users');
  const canEditUsers = (): boolean => hasPermission('edit_users');
  const canDeleteUsers = (): boolean => hasPermission('delete_users');

  /**
   * Permissions système
   */
  const canManageSystemSettings = (): boolean => hasPermission('manage_system_settings');
  const canConfigureIntegrations = (): boolean => hasPermission('configure_integrations');

  return {
    hasPermission,
    hasRole,
    isAgent,
    isSupervisor,
    isAdmin,
    // Campagnes
    canCreateCampaigns,
    canEditCampaigns,
    canDeleteCampaigns,
    canLaunchCampaigns,
    canViewAllCampaigns,
    // Templates
    canCreateTemplates,
    canEditTemplates,
    canDeleteTemplates,
    canViewTemplates,
    // Contacts
    canDeleteContacts,
    // Messages
    canCancelMessages,
    canRetryMessages,
    canDeleteMessages,
    // Listes de diffusion
    canManageMailingLists,
    canViewMailingLists,
    // Analytics
    canViewAnalytics,
    canViewReports,
    // Utilisateurs
    canViewAllUsers,
    canCreateUsers,
    canEditUsers,
    canDeleteUsers,
    // Système
    canManageSystemSettings,
    canConfigureIntegrations,
  };
};
