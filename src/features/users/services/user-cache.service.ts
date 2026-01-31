import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type { UserResponse } from '../types';

/**
 * Service for batch querying and caching user data
 * Optimizes performance by batching requests and caching results
 */
class UserCacheService {
    private userCache = new Map<string, UserResponse>();
    private pendingRequests = new Map<string, Promise<UserResponse | null>>();
    private batchQueue: Set<string> = new Set();
    private batchTimeout: ReturnType<typeof setTimeout> | null = null;
    private readonly BATCH_DELAY = 50; // ms - delay before executing batch request
    private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
    private cacheTimestamps = new Map<string, number>();

    /**
     * Get multiple users by IDs - new backend endpoint needed
     * POST /api/user/batch-get with body: { userIds: string[] }
     */
    private async batchGetUsers(userIds: string[]): Promise<FlowXResponse<UserResponse[]>> {
        const response = await apiService.instance.post<FlowXResponse<UserResponse[]>>(
            '/api/user/batch-get',
            { userIds }
        );
        return response.data;
    }

    /**
     * Execute batch request for queued user IDs
     */
    private async executeBatchRequest(): Promise<void> {
        if (this.batchQueue.size === 0) return;

        const userIds = Array.from(this.batchQueue);
        this.batchQueue.clear();

        console.log('[UserCache] Executing batch request for user IDs:', userIds);

        // Get all pending promises for these IDs
        const pendingPromises = new Map<string, { resolve: (user: UserResponse | null) => void }>();
        userIds.forEach(id => {
            const promise = this.pendingRequests.get(id);
            if (promise) {
                // Store resolve function (we'll call it after batch completes)
                // This is a workaround - we need to refactor the promise structure
            }
        });

        try {
            const response = await this.batchGetUsers(userIds);
            
            console.log('[UserCache] Batch response:', {
                code: response.code,
                dataLength: response.data?.length,
                users: response.data?.map(u => ({ id: u.id, fullName: u.fullName }))
            });
            
            if (response.code === 200 && response.data) {
                const now = Date.now();
                
                // Cache successful results
                response.data.forEach(user => {
                    this.userCache.set(user.id, user);
                    this.cacheTimestamps.set(user.id, now);
                    console.log('[UserCache] Cached user:', user.id, user.fullName);
                });

                // Mark missing users as null to avoid repeated requests
                const foundIds = new Set(response.data.map(u => u.id));
                userIds.forEach(id => {
                    if (!foundIds.has(id)) {
                        this.cacheTimestamps.set(id, now);
                        console.warn('[UserCache] User not found:', id);
                        // Don't cache null users, just mark timestamp to avoid re-requesting
                    }
                });
            }
            
            console.log('[UserCache] Batch request completed, cache now has:', this.userCache.size, 'users');
        } catch (error) {
            console.error('[UserCache] Batch user request failed:', error);
            // Clear pending requests for failed batch
            userIds.forEach(id => {
                this.pendingRequests.delete(id);
            });
        }
    }

    /**
     * Check if cached data is still valid
     */
    private isCacheValid(userId: string): boolean {
        const timestamp = this.cacheTimestamps.get(userId);
        if (!timestamp) return false;
        return Date.now() - timestamp < this.CACHE_DURATION;
    }

    // Store resolve functions for pending requests
    private pendingResolvers = new Map<string, (user: UserResponse | null) => void>();

    /**
     * Get single user by ID with caching
     */
    async getUserById(userId: string): Promise<UserResponse | null> {
        // Return cached data if valid
        if (this.isCacheValid(userId) && this.userCache.has(userId)) {
            return this.userCache.get(userId) || null;
        }

        // Return existing pending request
        if (this.pendingRequests.has(userId)) {
            return this.pendingRequests.get(userId) || null;
        }

        // Create new request promise
        const requestPromise = new Promise<UserResponse | null>((resolve) => {
            // Store resolve function
            this.pendingResolvers.set(userId, resolve);
            
            // Add to batch queue
            this.batchQueue.add(userId);

            // Set timeout to execute batch
            if (this.batchTimeout) {
                clearTimeout(this.batchTimeout);
            }

            this.batchTimeout = setTimeout(async () => {
                const batchUserIds = Array.from(this.batchQueue);
                await this.executeBatchRequest();
                
                // Resolve ALL pending promises for this batch
                batchUserIds.forEach(id => {
                    const resolver = this.pendingResolvers.get(id);
                    if (resolver) {
                        const user = this.userCache.get(id) || null;
                        resolver(user);
                        this.pendingResolvers.delete(id);
                        this.pendingRequests.delete(id);
                    }
                });
            }, this.BATCH_DELAY);
        });

        this.pendingRequests.set(userId, requestPromise);
        return requestPromise;
    }

    /**
     * Get multiple users by IDs - returns a map of userId -> UserResponse
     * IMPORTANT: Always returns a NEW Map instance to trigger React re-renders
     */
    async getUsersByIds(userIds: string[]): Promise<Map<string, UserResponse | null>> {
        console.log('[UserCache] getUsersByIds called with:', userIds);
        
        // ALWAYS create a new Map to ensure React detects changes
        const results = new Map<string, UserResponse | null>();
        const uncachedIds: string[] = [];

        // Check cache first
        userIds.forEach(id => {
            if (this.isCacheValid(id)) {
                const cachedUser = this.userCache.get(id) || null;
                results.set(id, cachedUser);
                console.log('[UserCache] Using cached user:', id, cachedUser?.fullName);
            } else {
                uncachedIds.push(id);
            }
        });

        console.log('[UserCache] Uncached IDs to fetch:', uncachedIds);

        // Fetch uncached users
        if (uncachedIds.length > 0) {
            console.log('[UserCache] Creating promises for uncached IDs...');
            const userPromises = uncachedIds.map(id => 
                this.getUserById(id).then(user => {
                    console.log('[UserCache] Promise resolved for:', id, user?.fullName);
                    return { id, user };
                })
            );
            
            console.log('[UserCache] Waiting for Promise.all...');
            const userResults = await Promise.all(userPromises);
            console.log('[UserCache] Promise.all resolved with:', userResults.length, 'results');
            
            userResults.forEach(({ id, user }) => {
                results.set(id, user);
                console.log('[UserCache] Fetched user:', id, user?.fullName);
            });
        }

        console.log('[UserCache] Final results map size:', results.size, 'returning NEW Map instance');
        // Return a new Map instance every time to trigger React re-renders
        return new Map(results);
    }

    /**
     * Get users with fallback to display names for missing users
     */
    async getUsersWithFallback(userIds: string[]): Promise<Array<{ 
        id: string; 
        user: UserResponse | null; 
        displayName: string;
    }>> {
        const userMap = await this.getUsersByIds(userIds);
        
        return userIds.map(id => ({
            id,
            user: userMap.get(id) || null,
            displayName: userMap.get(id)?.fullName || `User ${id.slice(-6)}`
        }));
    }

    /**
     * Invalidate cache for specific user
     */
    invalidateUser(userId: string): void {
        this.userCache.delete(userId);
        this.cacheTimestamps.delete(userId);
        this.pendingRequests.delete(userId);
    }

    /**
     * Update user in cache (useful after user updates)
     */
    updateUserInCache(user: UserResponse): void {
        this.userCache.set(user.id, user);
        this.cacheTimestamps.set(user.id, Date.now());
    }

    /**
     * Clear entire cache
     */
    clearCache(): void {
        this.userCache.clear();
        this.cacheTimestamps.clear();
        this.pendingRequests.clear();
        this.batchQueue.clear();
        
        if (this.batchTimeout) {
            clearTimeout(this.batchTimeout);
            this.batchTimeout = null;
        }
    }

    /**
     * Get cache stats for debugging
     */
    getCacheStats(): {
        cachedUsers: number;
        pendingRequests: number;
        queuedRequests: number;
        oldestCache: number;
    } {
        let oldestCache = Date.now();
        this.cacheTimestamps.forEach(timestamp => {
            if (timestamp < oldestCache) {
                oldestCache = timestamp;
            }
        });

        return {
            cachedUsers: this.userCache.size,
            pendingRequests: this.pendingRequests.size,
            queuedRequests: this.batchQueue.size,
            oldestCache: Date.now() - oldestCache
        };
    }
}

export const userCacheService = new UserCacheService();
