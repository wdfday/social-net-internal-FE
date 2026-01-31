import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type { 
    AuthenticationRequest, 
    AuthenticationResponse, 
    ChangePasswordRequest, 
    LogoutRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
} from '../types';
import { useAuthStore } from "../stores";

/**
 * Service for handling authentication operations such as login, logout, password management,
 * and token refresh. It provides methods to authenticate users, change passwords,
 * and manage authentication tokens.
 */
class AuthService {
    /**
     * Authenticate user with email and password credentials.
     * Returns access token and user information upon successful authentication.
     */
    async login(request: AuthenticationRequest): Promise<FlowXResponse<AuthenticationResponse>> {
        const response = await apiService.instance.post<FlowXResponse<AuthenticationResponse>>(
            '/api/authentication/login',
            request
        );
        return response.data;
    }

    /**
     * Change the current authenticated user's password.
     * Requires the current password and new password for security validation.
     */
    async changePassword(request: ChangePasswordRequest): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.put<FlowXResponse<void>>(
            '/api/password/change-password',
            request
        );
        return response.data;
    }

    /**
     * Logout the current authenticated user and invalidate their session.
     * Sends the access token to the server for proper session termination.
     */
    async logout(): Promise<FlowXResponse<void>> {
        const accessToken = useAuthStore.getState().accessToken;
        const request: LogoutRequest = {
            token: accessToken || ''
        }
        const response = await apiService.instance.post<FlowXResponse<void>>(
            '/api/authentication/logout',
            request
        );
        return response.data;
    }

    /**
     * Send password reset email to the specified email address.
     * Initiates the password recovery process by sending a reset link.
     */
    async forgotPassword(request: ForgotPasswordRequest): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.post<FlowXResponse<void>>(
            '/api/password/forgot-password',
            request
        );
        return response.data;
    }

    /**
     * Reset user password using the provided reset token.
     * Completes the password recovery process with a new password.
     */
    async resetPassword(request: ResetPasswordRequest): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.post<FlowXResponse<void>>(
            '/api/password/reset-password',
            request
        );
        return response.data;
    }

    /**
     * Authenticate user using Google OAuth2 ID token.
     * Provides alternative authentication method through Google services.
     */
    async authenticateWithGoogle(idToken: string): Promise<FlowXResponse<AuthenticationResponse>> {
        const response = await apiService.instance.post<FlowXResponse<AuthenticationResponse>>(
            '/api/authentication/google-oauth2',
            { idToken }
        );
        return response.data;
    }

    /**
     * Refresh the access token using stored refresh token from cookies.
     * Extends the user session without requiring re-authentication.
     */
    async refreshToken(): Promise<FlowXResponse<AuthenticationResponse>> {
        const response = await apiService.instance.post<FlowXResponse<AuthenticationResponse>>(
            '/api/authentication/refresh'
        );
        return response.data;
    }
}

export const authService = new AuthService(); 