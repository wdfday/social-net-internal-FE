import { apiService } from './api.service';
import type { FlowXResponse } from '../shared';
import type {Role} from "../features/users";


class RoleService {
    /**
     * Get all roles
     */
    async getAllRoles(): Promise<FlowXResponse<Role[]>> {
        const response = await apiService.instance.get<FlowXResponse<Role[]>>(
            '/api/role'
        );
        return response.data;
    }
}

export const roleService = new RoleService(); 