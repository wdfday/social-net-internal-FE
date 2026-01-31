/**
 * Debug utility for role fetching and authorization
 * Use this to troubleshoot role-related issues
 */

import { userRoleService } from '../../users';
import { AuthorizationUtil } from '../../../shared/utils/authorization.util';

export class RoleDebugUtil {
    /**
     * Debug role fetching from API
     */
    static async debugRoleFetch() {
        console.group('🔍 Role Fetch Debug');
        
        try {
            console.log('📡 Fetching roles from API...');
            const response = await userRoleService.getMyRoles();
            
            console.log('📥 Raw API Response:', response);
            
            if (response && response.code === 200 && response.data) {
                console.log('✅ API Success');
                console.log('📊 Response Code:', response.code);
                console.log('📄 Response Message:', response.message);
                console.log('🎭 Raw Roles Data:', response.data);
                console.log('🔢 Number of Roles:', response.data?.length || 0);
                
                if (Array.isArray(response.data) && response.data.length > 0) {
                    console.log('👤 Role Details:');
                    response.data.forEach((role, index) => {
                        console.log(`  Role ${index + 1}:`, {
                            id: role.id,
                            userId: role.userId,
                            roleName: role.role?.name,
                            scope: role.scope,
                            scopeId: role.scopeId
                        });
                    });
                    
                    // Test authorization
                    AuthorizationUtil.setUserRoles(response.data);
                    console.log('🔐 Authorization Tests:');
                    console.log('  - Is Global Manager:', AuthorizationUtil.isGlobalManager());
                    console.log('  - Has MANAGER role:', AuthorizationUtil.hasRole('MANAGER'));
                    console.log('  - Has MEMBER role:', AuthorizationUtil.hasRole('MEMBER'));
                } else {
                    console.warn('⚠️ No roles found in response');
                }
            } else {
                console.error('❌ API Error:', {
                    code: response?.code,
                    message: response?.message,
                    data: response?.data
                });
            }
        } catch (error) {
            console.error('💥 Role Fetch Error:', error);
            
            if (error?.response) {
                console.error('📡 HTTP Error Details:', {
                    status: error.response.status,
                    statusText: error.response.statusText,
                    data: error.response.data
                });
            }
        }
        
        console.groupEnd();
    }

    /**
     * Debug authorization state
     */
    static debugAuthState() {
        console.group('🔐 Authorization State Debug');
        
        const roles = (AuthorizationUtil as any).userRoles || [];
        
        console.log('📋 Current Roles in AuthorizationUtil:', roles);
        console.log('🔢 Number of Roles:', roles.length);
        
        if (roles.length > 0) {
            roles.forEach((role: any, index: number) => {
                console.log(`Role ${index + 1}:`, {
                    id: role.id,
                    userId: role.userId,
                    roleName: role.role?.name || role.roleName,
                    scope: role.scope,
                    scopeId: role.scopeId || role.entityId
                });
            });
        } else {
            console.warn('⚠️ No roles found in AuthorizationUtil');
        }
        
        // Test common permissions
        console.log('🧪 Permission Tests:');
        console.log('  - isGlobalManager():', AuthorizationUtil.isGlobalManager());
        console.log('  - canCreateUser():', AuthorizationUtil.canCreateUser());
        console.log('  - canCreateProject():', AuthorizationUtil.canCreateProject());
        
        console.groupEnd();
    }

    /**
     * Full role debugging session
     */
    static async fullDebug() {
        console.clear();
        console.log('🚀 Starting Full Role Debug Session');
        
        await this.debugRoleFetch();
        this.debugAuthState();
        
        console.log('✅ Debug Session Complete');
    }
}

// Make it available globally for console debugging
(window as any).RoleDebugUtil = RoleDebugUtil;
