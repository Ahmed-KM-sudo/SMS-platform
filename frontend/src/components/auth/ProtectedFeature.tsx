import React from 'react';
import { usePermissions } from '../../hooks/usePermissions';

interface ProtectedFeatureProps {
  children: React.ReactNode;
  permission?: string;
  role?: 'agent' | 'supervisor' | 'admin';
  fallback?: React.ReactNode;
}

/**
 * Composant pour afficher du contenu basé sur les permissions
 * 
 * @example
 * // Afficher seulement si l'utilisateur a la permission 'create_campaigns'
 * <ProtectedFeature permission="create_campaigns">
 *   <button>Create Campaign</button>
 * </ProtectedFeature>
 * 
 * @example
 * // Afficher seulement si l'utilisateur est supervisor ou admin
 * <ProtectedFeature role="supervisor">
 *   <Analytics />
 * </ProtectedFeature>
 */
export const ProtectedFeature: React.FC<ProtectedFeatureProps> = ({ 
  children, 
  permission, 
  role,
  fallback = null 
}) => {
  const { hasPermission, hasRole } = usePermissions();

  // Vérifier permission si spécifiée
  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>;
  }

  // Vérifier rôle si spécifié
  if (role && !hasRole(role)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
