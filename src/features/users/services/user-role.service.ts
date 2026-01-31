import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type {UserRoleResponse, UserRoleCreateRequest} from '../types';

class UserRoleService {
    /**
     * Get all roles for a user
     */
    async getRolesForUser(userId: string | number): Promise<FlowXResponse<UserRoleResponse[]>> {
        const response = await apiService.instance.get<FlowXResponse<UserRoleResponse[]>>(
            `/api/user-role/user/${userId}`
        );
        return response.data;
    }

    /**
     * Get my roles
     */
    async getMyRoles(): Promise<FlowXResponse<UserRoleResponse[]>> {
        const response = await apiService.instance.get<FlowXResponse<UserRoleResponse[]>>(
            `/api/user-role/my-roles`
        );
        return response.data;
    }

    // Note: getUsersForRole endpoint doesn't exist in backend
    // Backend only has endpoints to get roles for user, not users for role

    // Note: assignRoleToUser endpoint doesn't exist in backend
    // Role assignment might be handled in a separate admin module

    // Note: deleteRoleFromUser endpoint doesn't exist in backend
    // Role management might be handled in a separate admin module
}

export const userRoleService = new UserRoleService(); 