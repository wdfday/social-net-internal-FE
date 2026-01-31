/**
 * Centralized Authorization Utility
 * 
 * ARCHITECTURE NOTES:
 * - This is a PERFORMANCE LAYER, not the source of truth
 * - Source of truth: useAuthStore().userRoles 
 * - This util provides fast, non-reactive access to permission checks
 * - Always sync via useAuthorization hook or auth store actions
 * - Use this for: utility functions, non-React contexts, performance-critical checks
 * - Use useAuthorization hook for: React components, reactive updates
 */

import type { UserRoleResponse as DetailedUserRoleResponse } from '../../features/users/types/userrole';
import type { RoleScope, RoleDefault } from '../types';

export class AuthorizationUtil {
  private static userRoles: DetailedUserRoleResponse[] = [];
  private static currentUserId: string | null = null;

  static setUserRoles(roles: DetailedUserRoleResponse[]) {
    this.userRoles = roles;
  }

  static setCurrentUserId(userId: string) {
    this.currentUserId = userId;
  }


  static hasRole(roleName: string, roleScope?: RoleScope, scopeId?: number): boolean {
    const result = this.userRoles.some(userRole => 
      userRole.role.name.toUpperCase() === roleName.toUpperCase() &&
      (!roleScope || userRole.scope === roleScope) &&
      (scopeId === undefined || Number(userRole.scopeId) === scopeId)
    );
    return result;
  }

  static isGlobalManager(): boolean {
    return this.hasRole('MANAGER', 'GLOBAL');
  }


  static isProjectManager(projectId?: number | string): boolean {
    if (this.isGlobalManager()) return true;
    const numericId = typeof projectId === 'string' ? undefined : projectId;
    return this.hasRole('MANAGER', 'PROJECT', numericId);
  }

    static isProjectMember(projectId?: number | string): boolean {
        if (this.isGlobalManager()) return true;
        const numericId = typeof projectId === 'string' ? undefined : projectId;
        return this.hasRole('MEMBER', 'PROJECT', numericId);
    }

  // ===== USER MANAGEMENT PERMISSIONS =====

  static canCreateUser(): boolean {
    return this.isGlobalManager();
  }

  static canManageUser(userId: string): boolean {
    // Can't manage yourself for role changes
    if (userId === this.currentUserId) return false;
    
    // Global managers can manage anyone
    if (this.isGlobalManager()) return true;
    
    return false;
  }


  static canChangeUserStatus(): boolean {
    return this.isGlobalManager();
  }


  // ===== PROJECT MANAGEMENT PERMISSIONS =====

  static canCreateProject(): boolean {
    if (this.isGlobalManager()) return true;
    return false;
  }

  static canManageProject(projectId?: number): boolean {
    if (this.isGlobalManager()) return true;
    if (projectId && this.isProjectManager(projectId)) return true;
    return false;
  }

  static canDeleteProject(projectId?: number): boolean {
    return this.canManageProject(projectId);
  }

  static canAccessProject(projectId?: number): boolean {
    // More permissive than manage - members can access
    if (this.canManageProject(projectId)) return true;
    if (projectId && this.hasRole('MEMBER', 'PROJECT', projectId)) return true;
    return false;
  }

  // ===== TASK MANAGEMENT PERMISSIONS =====

  static canCreateTask(targetType: string, targetId: number): boolean {
    if (this.isGlobalManager()) return true;
    
    if (targetType === 'PROJECT') {
      return this.isProjectManager(targetId) || this.hasRole('MEMBER', 'PROJECT', targetId);
    }
    
    return false;
  }

  static canManageTask(taskId: number, assignerId?: string | number, assigneeId?: string | number, projectId?: number): boolean {
    // Global managers can manage any task
    if (this.isGlobalManager()) return true;
    
    // Task assigner can manage
    if (assignerId != null && this.currentUserId != null && String(assignerId) === String(this.currentUserId)) return true;
    
    // Project managers can manage tasks in their scope
    if (projectId && this.isProjectManager(projectId)) return true;
    
    return false;
  }

  static canViewTask(taskId: number, assignerId?: string | number, assigneeId?: string | number, projectId?: number): boolean {
    // Can manage = can view
    if (this.canManageTask(taskId, assignerId, assigneeId, projectId)) return true;
    
    // Task assignee can view
    if (assigneeId != null && this.currentUserId != null && String(assigneeId) === String(this.currentUserId)) return true;
    
    return false;
  }


  // ===== UTILITY METHODS =====

  static getRoleText(role: RoleDefault): string {
    const roleMap: Record<RoleDefault, string> = {
      'MANAGER': 'Management',
      'USER': 'User',
      'MEMBER': 'Members',
      'ADMIN': 'Administration'
    };
    return roleMap[role] || role;
  }

  static getScopeText(scope: RoleScope): string {
    const scopeMap: Record<RoleScope, string> = {
      'GLOBAL': 'Entire system',
      'PROJECT': 'Project'
    };
    return scopeMap[scope] || scope;
  }

  static getHighestRole(): string {
    if (this.isGlobalManager()) return 'Global Manager';
    if (this.isProjectManager()) return 'Project Manager';
    return 'User';
  }
} 