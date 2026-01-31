import axios from 'axios';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRoleResponse } from "../../users";
import { isJWTExpired, isValidJWTFormat,hasRefreshToken, AuthorizationUtil } from '../../../shared';

const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
} as const;

interface AuthState {
    // State
    accessToken: string | null;
    isAuthenticated: boolean;
    userRoles: UserRoleResponse[];
    isLoading: boolean;
    error: string | null;
    
    // Actions
    setAccessToken: (token: string | null) => void;
    setUserRoles: (roles: UserRoleResponse[]) => void;
    setError: (error: string | null) => void;
    
    // Role fetching
    fetchUserRoles: () => Promise<void>;
    
    // Auth actions
    logout: () => Promise<void>;
    clearAuth: () => void;
    setLoading: (loading: boolean) => void;
    checkAuthStatus: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            // Initial state
            accessToken: null,
            isAuthenticated: false,
            userRoles: [],
            isLoading: true,
            error: null,

            // Basic setters
            setAccessToken: (token) => {
                const isAuthenticated = !!token;
                
                set({ 
                    accessToken: token, 
                    isAuthenticated,
                    error: null
                });
                
                if (!isAuthenticated) {
                    set({ userRoles: [] });
                }
            },

            setUserRoles: (roles) => {
                set({ userRoles: roles });
                AuthorizationUtil.setUserRoles(roles);
            },

            setError: (error) => {
                set({ error });
            },

            // Data fetching
            fetchUserRoles: async () => {
                try {
                    // Dynamic import to avoid circular dependency
                    const { userRoleService } = await import("../../users");
                    const response = await userRoleService.getMyRoles();

                    if (response && (response.code === HTTP_STATUS.OK || response.code === HTTP_STATUS.CREATED)) {
                        const roles = Array.isArray(response.data) ? response.data : [];
                        console.log('Fetched user roles:', roles);
                        
                        // Use setUserRoles action instead of set() directly to trigger AuthorizationUtil.setUserRoles
                        get().setUserRoles(roles);
                        set({ error: null });
                    } else {
                        console.warn('Invalid role response:', response);
                        throw new Error(response?.message || 'Invalid response format or status code');
                    }
                } catch (error) {
                    console.error('Failed to fetch user roles:', error);
                    
                    if (axios.isAxiosError(error)) {
                        console.error('Axios error details:', {
                            status: error.response?.status,
                            data: error.response?.data,
                            message: error.message,
                        });
                    }
                    
                    // Set empty array as fallback
                    get().setUserRoles([]);
                    set({ error: 'Failed to fetch user roles' });
                    throw error; // Re-throw to allow callers to handle
                }
            },
            // Auth actions
            clearAuth: () => {
                set({ 
                    accessToken: null, 
                    isAuthenticated: false, 
                    userRoles: [],
                    error: null
                });
            },

            logout: async () => {
                try {
                    // Dynamic import to avoid circular dependency
                    const { authService } = await import('../services/auth.service');
                    await authService.logout();
                } catch (error) {
                    console.error('Failed to call logout service:', error);
                    throw error; // Re-throw to let caller handle
                }
            },

            setLoading: (loading) => {
                set({ isLoading: loading });
            },

            checkAuthStatus: async () => {
                if (!get().isLoading) return;

                try {
                    const { accessToken } = get();

                    // Handle case where no access token but refresh token exists
                    if (!accessToken && hasRefreshToken()) {
                        await get().fetchUserRoles();
                        set({ isLoading: false });
                        return;
                    }

                    // Handle case where no tokens exist
                    if (!accessToken) {
                        set({
                            isAuthenticated: false,
                            isLoading: false,
                        });
                        return;
                    }

                    // Validate token format and expiration
                    if (!isValidJWTFormat(accessToken) || isJWTExpired(accessToken)) {
                        if (hasRefreshToken()) {
                            // Try to refresh token
                            await get().fetchUserRoles();
                            set({ isLoading: false });
                            return;
                        }

                        // No refresh token available, clear auth
                        get().clearAuth();
                        set({ isLoading: false });
                        return;
                    }

                    // Token is valid, set authenticated state
                    set({
                        isAuthenticated: true,
                        isLoading: false,
                        error: null,
                    });

                    // Fetch user roles if not already loaded
                    const { userRoles } = get();
                    if (userRoles.length === 0) {
                        await get().fetchUserRoles();
                    }
                } catch (error) {
                    console.error('Auth status check failed:', error);
                    get().clearAuth();
                    set({ isLoading: false });
                }
            },
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({ 
                accessToken: state.accessToken,
                userRoles: state.userRoles
            }),
        }
    )
);

// Export specific actions for convenience
export const { setAccessToken, setUserRoles, clearAuth, setLoading, checkAuthStatus } = useAuthStore.getState();