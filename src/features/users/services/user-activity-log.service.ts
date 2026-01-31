import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type {UserActivityLogResponse} from '../types';

class UserActivityLogService {
    /**
     * Get all activity logs grouped by user
     */
    async getAllActivityLogs(): Promise<FlowXResponse<Record<string, UserActivityLogResponse[]>>> {
        const response = await apiService.instance.get<FlowXResponse<Record<string, UserActivityLogResponse[]>>>(
            '/api/activity-log/get-all'
        );
        return response.data;
    }

    /**
     * Get activity logs for a specific user
     */
    async getActivityLogsByUserId(userId: string | number): Promise<FlowXResponse<UserActivityLogResponse[]>> {
        const response = await apiService.instance.get<FlowXResponse<UserActivityLogResponse[]>>(
            `/api/activity-log/${userId}`
        );
        return response.data;
    }

    /**
     * Get activity logs for current user
     */
    async getMyActivityLogs(): Promise<FlowXResponse<UserActivityLogResponse[]>> {
        const response = await apiService.instance.get<FlowXResponse<UserActivityLogResponse[]>>(
            '/api/activity-log/me'
        );
        return response.data;
    }
}

export const userActivityLogService = new UserActivityLogService(); 