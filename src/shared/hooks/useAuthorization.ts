import { useEffect } from 'react';
import { useAuthStore } from '../../features/auth';
import { useProfileStore } from '../../features/profile';
import { AuthorizationUtil } from '../utils';

/**
 * Authorization Hook - Bridge between Store and Util
 * 
 * ARCHITECTURE:
 * - Syncs AuthorizationUtil with auth store (source of truth)
 * - Provides reactive authorization functions for React components
 * - Automatically updates when user roles change
 * - Preferred way to use authorization in React components
 */
export const useAuthorization = () => {
  const { userRoles } = useAuthStore();
  const { user } = useProfileStore();

  // Sync AuthorizationUtil với stores khi có thay đổi
  useEffect(() => {
    if (userRoles.length > 0) {
      AuthorizationUtil.setUserRoles(userRoles);
    }
  }, [userRoles]);

  useEffect(() => {
    if (user?.id) {
      AuthorizationUtil.setCurrentUserId(String(user.id));
    }
  }, [user?.id]);

  return {
    hasRole: AuthorizationUtil.hasRole.bind(AuthorizationUtil),
    isGlobalManager: AuthorizationUtil.isGlobalManager.bind(AuthorizationUtil),
    isProjectManager: AuthorizationUtil.isProjectManager.bind(AuthorizationUtil),
    isProjectMember: AuthorizationUtil.isProjectMember.bind(AuthorizationUtil),

    canCreateUser: AuthorizationUtil.canCreateUser.bind(AuthorizationUtil),
    canManageUser: AuthorizationUtil.canManageUser.bind(AuthorizationUtil),


    canCreateProject: AuthorizationUtil.canCreateProject.bind(AuthorizationUtil),
    canManageProject: AuthorizationUtil.canManageProject.bind(AuthorizationUtil),
    canDeleteProject: AuthorizationUtil.canDeleteProject.bind(AuthorizationUtil),
    canAccessProject: AuthorizationUtil.canAccessProject.bind(AuthorizationUtil),

    canCreateTask: AuthorizationUtil.canCreateTask.bind(AuthorizationUtil),
    canManageTask: AuthorizationUtil.canManageTask.bind(AuthorizationUtil),
    canViewTask: AuthorizationUtil.canViewTask.bind(AuthorizationUtil),


    getRoleText: AuthorizationUtil.getRoleText.bind(AuthorizationUtil),
    getScopeText: AuthorizationUtil.getScopeText.bind(AuthorizationUtil),
    getHighestRole: AuthorizationUtil.getHighestRole.bind(AuthorizationUtil),
  };
}; 