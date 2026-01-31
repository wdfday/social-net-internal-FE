import axios, {type AxiosInstance } from 'axios';
import {envConfig} from "../app/configs/env.config";
import { createLogger } from '../shared/utils/logger';

const httpLogger = createLogger({ namespace: 'HTTP' });

/**
 * Service for managing HTTP API requests with authentication and token refresh capabilities.
 * It handles request/response interceptors, automatic token attachment, and refresh token logic
 * to maintain user sessions seamlessly.
 */
class ApiService {
    private readonly api: AxiosInstance;

    constructor() {
        this.api = axios.create({
            baseURL: `${envConfig.be.url}`,
            headers: {
                'Content-Type': 'application/json',
            },
            withCredentials: true // Important: để gửi cookies
        });

        this.api.interceptors.request.use(async (config) => {
            // Log request start
            (config as any).metadata = { start: Date.now() };
            httpLogger.debug(`→ ${config.method?.toUpperCase()} ${config.baseURL || ''}${config.url}`);
            try {
                // Dynamic import to avoid circular dependency
                const { useAuthStore } = await import("../features/auth");
                const { accessToken } = useAuthStore.getState();
                if (accessToken) {
                    config.headers.Authorization = `Bearer ${accessToken}`;
                }
            } catch (e) {
                // Store might not be ready yet, continue without token
            }
            return config;
        });

        this.api.interceptors.response.use(
            (response) => {
                const meta = (response.config as any).metadata;
                const durationMs = meta?.start ? Date.now() - meta.start : undefined;
                httpLogger.info(`← ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`, { durationMs });
                return response;
            },
            async (error) => {
                const originalRequest = error.config;
                const status = error.response?.status;
                const url = originalRequest?.url;
                const method = originalRequest?.method;
                const meta = (originalRequest as any)?.metadata;
                const durationMs = meta?.start ? Date.now() - meta.start : undefined;
                httpLogger.error(`← ${status ?? 'ERR'} ${method?.toUpperCase()} ${url}`, { durationMs, error: error.message });
                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true;
                    
                    // Skip refresh token for login/register endpoints
                    const skipRefreshEndpoints = [
                        '/api/authentication/login',
                        '/api/authentication/refresh'
                    ];
                    
                    const shouldSkipRefresh = skipRefreshEndpoints.some(endpoint => 
                        originalRequest.url?.includes(endpoint)
                    );
                    
                    if (shouldSkipRefresh) {
                        // Don't attempt refresh for auth endpoints, just reject
                        return Promise.reject(error);
                    }
                    
                    // Check if user was authenticated before attempting refresh
                    const { useAuthStore } = await import("../features/auth");
                    const wasAuthenticated = useAuthStore.getState().isAuthenticated;
                    
                    // Only attempt refresh if user was previously authenticated
                    if (!wasAuthenticated) {
                        return Promise.reject(error);
                    }
                    
                    try {
                        const response = await axios.post(`${envConfig.be.url}/api/authentication/refresh`, {}, {
                            withCredentials: true,
                        });
                        
                        useAuthStore.getState().setAccessToken(response.data.data.token);
                        return this.api(originalRequest);
                    } catch (refreshError) {
                        // Clear data when refresh fails for authenticated users
                        const { clearAllApplicationData } = await import("../shared/utils/logout.util");
                        await clearAllApplicationData();
                        throw refreshError;
                    }
                }

                return Promise.reject(error);
            }
        );
    }

    get instance() {
        return this.api;
    }
}

export const apiService = new ApiService();
