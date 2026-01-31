import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type { 
    ChangePasswordRequest, 
    ForgotPasswordRequest,
    ResetPasswordRequest,
} from '../types';

/**
 * Service for handling password operations such as change, forgot, and reset password.
 * It provides methods to manage password-related operations securely.
 */
class PasswordService {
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
     * Request password reset by sending email with reset token.
     * Sends a password reset email to the user.
     */
    async forgotPassword(request: ForgotPasswordRequest): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.post<FlowXResponse<void>>(
            '/api/password/forgot-password',
            request
        );
        return response.data;
    }

    /**
     * Reset password using the token received via email.
     * Resets user password using the token and new password.
     */
    async resetPassword(request: ResetPasswordRequest): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.post<FlowXResponse<void>>(
            '/api/password/reset-password',
            request
        );
        return response.data;
    }
}

export const passwordService = new PasswordService();
