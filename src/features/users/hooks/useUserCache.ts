import { useState, useEffect, useCallback, useMemo } from 'react';
import { userCacheService } from '../services/user-cache.service';
import type { UserResponse } from '../types';

export interface UseUserCacheOptions {
    /**
     * Whether to fetch immediately on mount
     */
    immediate?: boolean;
    /**
     * Fallback display name for missing users  
     */
    fallbackName?: (userId: string) => string;
    /**
     * Whether to show loading state
     */
    showLoading?: boolean;
}

/**
 * Hook for single user with caching
 */
export const useUser = (
    userId: string | null | undefined,
    options: UseUserCacheOptions = {}
) => {
    const { immediate = true, showLoading = true } = options;
    
    const [user, setUser] = useState<UserResponse | null>(null);
    const [isLoading, setIsLoading] = useState(showLoading);
    const [error, setError] = useState<string | null>(null);

    const fetchUser = useCallback(async () => {
        if (!userId) {
            setUser(null);
            setIsLoading(false);
            return;
        }

        try {
            setError(null);
            if (showLoading) setIsLoading(true);
            
            const userData = await userCacheService.getUserById(userId);
            setUser(userData);
        } catch (err) {
            console.error('Failed to fetch user:', err);
            setError('Unable to load user information');
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, [userId, showLoading]);

    useEffect(() => {
        if (immediate) {
            fetchUser();
        }
    }, [immediate, fetchUser]);

    const displayName = useMemo(() => {
        if (user?.fullName) return user.fullName;
        if (userId && options.fallbackName) return options.fallbackName(userId);
        return userId ? `User ${userId.slice(-6)}` : 'Unknown User';
    }, [user, userId, options.fallbackName]);

    return {
        user,
        isLoading,
        error,
        displayName,
        refetch: fetchUser,
        hasData: !!user
    };
};

/**
 * Hook for multiple users with caching
 */
export const useUsers = (
    userIds: (string | null | undefined)[],
    options: UseUserCacheOptions = {}
) => {
    const { immediate = true, showLoading = true } = options;
    
    const [users, setUsers] = useState<Map<string, UserResponse | null>>(new Map());
    const [isLoading, setIsLoading] = useState(showLoading);
    const [error, setError] = useState<string | null>(null);
    const [updateCounter, setUpdateCounter] = useState(0);

    // Debug log when users state changes
    useEffect(() => {
        console.log('[useUsers] Users state changed:', {
            size: users.size,
            keys: Array.from(users.keys()).slice(0, 3),
            hasData: users.size > 0,
            updateCounter
        });
    }, [users, updateCounter]);

    // Filter out null/undefined IDs
    const validUserIds = useMemo(
        () => userIds.filter((id): id is string => !!id),
        [userIds]
    );

    const fetchUsers = useCallback(async () => {
        if (validUserIds.length === 0) {
            setUsers(new Map());
            setIsLoading(false);
            return;
        }

        try {
            setError(null);
            if (showLoading) setIsLoading(true);
            
            const userData = await userCacheService.getUsersByIds(validUserIds);
            console.log('[useUsers] Setting users state:', {
                size: userData.size,
                keys: Array.from(userData.keys()),
                values: Array.from(userData.values()).map(u => ({ id: u?.id, fullName: u?.fullName }))
            });
            // Force new Map instance to trigger React re-render
            setUsers(new Map(userData));
            setUpdateCounter(prev => prev + 1);
        } catch (err) {
            console.error('Failed to fetch users:', err);
            setError('Unable to load user information');
            setUsers(new Map());
        } finally {
            setIsLoading(false);
        }
    }, [validUserIds, showLoading]);

    useEffect(() => {
        if (immediate) {
            fetchUsers();
        }
    }, [immediate, fetchUsers]);

    // Create array of users with fallback display names
    const usersWithFallback = useMemo(() => {
        return validUserIds.map(id => {
            const user = users.get(id) || null;
            let displayName: string;
            
            if (user?.fullName) {
                displayName = user.fullName;
            } else if (options.fallbackName) {
                displayName = options.fallbackName(id);
            } else {
                displayName = `User ${id.slice(-6)}`;
            }

            return {
                id,
                user,
                displayName,
                hasData: !!user
            };
        });
    }, [validUserIds, users, options.fallbackName]);

    return {
        users,
        usersWithFallback,
        isLoading,
        error,
        refetch: fetchUsers,
        hasData: users.size > 0,
        totalCount: validUserIds.length,
        loadedCount: Array.from(users.values()).filter(u => u !== null).length
    };
};

/**
 * Hook specifically for getting users with fallback display names
 */
export const useUsersWithFallback = (
    userIds: (string | null | undefined)[],
    options: UseUserCacheOptions = {}
) => {
    const { immediate = true, showLoading = true } = options;
    
    const [usersData, setUsersData] = useState<Array<{
        id: string;
        user: UserResponse | null;
        displayName: string;
    }>>([]);
    const [isLoading, setIsLoading] = useState(showLoading);
    const [error, setError] = useState<string | null>(null);

    const validUserIds = useMemo(
        () => userIds.filter((id): id is string => !!id),
        [userIds]
    );

    const fetchUsers = useCallback(async () => {
        if (validUserIds.length === 0) {
            setUsersData([]);
            setIsLoading(false);
            return;
        }

        try {
            setError(null);
            if (showLoading) setIsLoading(true);
            
            const userData = await userCacheService.getUsersWithFallback(validUserIds);
            setUsersData(userData);
        } catch (err) {
            console.error('Failed to fetch users with fallback:', err);
            setError('Unable to load user information');
            setUsersData(validUserIds.map(id => ({
                id,
                user: null,
                displayName: options.fallbackName?.(id) || `User ${id.slice(-6)}`
            })));
        } finally {
            setIsLoading(false);
        }
    }, [validUserIds, showLoading, options.fallbackName]);

    useEffect(() => {
        if (immediate) {
            fetchUsers();
        }
    }, [immediate, fetchUsers]);

    return {
        users: usersData,
        isLoading,
        error,
        refetch: fetchUsers,
        hasData: usersData.length > 0,
        totalCount: validUserIds.length,
        loadedCount: usersData.filter(u => u.user !== null).length
    };
};

/**
 * Hook for managing user cache
 */
export const useUserCacheManager = () => {
    return {
        invalidateUser: userCacheService.invalidateUser.bind(userCacheService),
        updateUser: userCacheService.updateUserInCache.bind(userCacheService),
        clearCache: userCacheService.clearCache.bind(userCacheService),
        getCacheStats: userCacheService.getCacheStats.bind(userCacheService)
    };
};
