import { apiService } from '../../../services';
import type { FlowXResponse, Page } from '../../../shared';
import type {
    UserResponse,
    UserCreateRequest,
    UserUpdateRequest,
} from '../types';

/**
 * Service for managing user operations such as creation, updates, profile management,
 * and authentication. It handles user lifecycle, status changes,
 * and password management for the user management system.
 */
class UserService {
    /**
     * Create a new user account with specified profile information.
     * Returns created user details with system-generated identifiers.
     */
    async createUser(request: UserCreateRequest): Promise<FlowXResponse<UserResponse>> {
        const response = await apiService.instance.post<FlowXResponse<UserResponse>>(
            '/api/user/create',
            request
        );
        return response.data;
    }

    // Note: General updateUser endpoint doesn't exist in backend
    // Use updateMyProfile() for current user or updateUserPosition() for position only



    /**
     * Update user's job position and role description within organization.
     * Modifies position title while maintaining permission structure.
     * Note: This endpoint only updates position, not full user data
     */
    async updateUserPosition(id: string, position: string): Promise<FlowXResponse<UserResponse>> {
        const response = await apiService.instance.put<FlowXResponse<UserResponse>>(
            `/api/user/update-position/${id}`,
            null,
            { params: { position } }
        );
        return response.data;
    }

    /**
     * Delete user account and remove all associated data from system.
     * Permanently removes user while maintaining data integrity for historical records.
     */
    async deleteUser(id: string | number): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.delete<FlowXResponse<void>>(
            `/api/user/delete/${id}`
        );
        return response.data;
    }

    /**
     * Retrieve complete list of all users in the system with pagination.
     * Returns user profiles with basic information and status details.
     */
    async getAllUsers(page = 0, size = 10): Promise<FlowXResponse<Page<UserResponse>>> {
        const response = await apiService.instance.get<FlowXResponse<Page<UserResponse>>>(
            '/api/user/get-all',
            { params: { page, size } }
        );
        return response.data;
    }


    /**
     * Retrieve specific user profile information by user ID.
     * Returns complete user details including status information.
     */
    async getUserById(id: string | number): Promise<FlowXResponse<UserResponse>> {
        const response = await apiService.instance.get<FlowXResponse<UserResponse>>(
            `/api/user/get/${id}`
        );
        return response.data;
    }

    /**
     * Get multiple users by their IDs in a single request
     * More efficient than multiple individual requests
     * Backend endpoint: POST /api/user/batch-get with { userIds: string[] }
     */
    async getUsersByIds(userIds: (string | number)[]): Promise<FlowXResponse<UserResponse[]>> {
        const response = await apiService.instance.post<FlowXResponse<UserResponse[]>>(
            '/api/user/batch-get',
            { userIds }
        );
        return response.data;
    }

    /**
     * Retrieve current authenticated user's complete profile information.
     * Returns personal profile details with permissions and preferences.
     */
    async getMyProfile(): Promise<FlowXResponse<UserResponse>> {
        const response = await apiService.instance.get<FlowXResponse<UserResponse>>(
            '/api/user/my-profile'
        );
        return response.data;
    }

    /**
     * Update current authenticated user's profile with new information.
     * Allows users to modify their own profile details and preferences.
     */
    async updateMyProfile(request: UserUpdateRequest): Promise<FlowXResponse<UserResponse>> {
        const response = await apiService.instance.put<FlowXResponse<UserResponse>>(
            '/api/user/my-profile',
            request
        );
        return response.data;
    }

    /**
     * Update current authenticated user's avatar (profile photo).
     * Automatically creates a post announcing the avatar change.
     * @param fileId - File ID of the uploaded avatar image (must be confirmed first)
     */
    async updateMyAvatar(fileId: string): Promise<FlowXResponse<UserResponse>> {
        const response = await apiService.instance.put<FlowXResponse<UserResponse>>(
            '/api/user/my-avatar',
            null,
            { params: { fileId } }
        );
        return response.data;
    }

    /**
     * Update current authenticated user's cover photo (background image).
     * Automatically creates a post announcing the cover photo change.
     * @param fileId - File ID of the uploaded cover photo image (must be confirmed first)
     * @param body - Optional description/caption for the post
     */
    async updateMyCoverPhoto(fileId: string, body?: string): Promise<FlowXResponse<UserResponse>> {
        const params: any = { fileId };
        if (body) {
            params.body = body;
        }
        const response = await apiService.instance.put<FlowXResponse<UserResponse>>(
            '/api/user/my-cover-photo',
            null,
            { params }
        );
        return response.data;
    }

    // Note: changePassword method moved to PasswordService
    // Use passwordService.changePassword() instead

}

export const userService = new UserService(); 