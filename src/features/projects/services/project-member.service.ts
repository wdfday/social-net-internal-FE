import { apiService } from '../../../services';
import type { FlowXResponse, MemberStatus, RoleDefault } from '../../../shared';
import type { 
    ProjectMemberResponse, 
    ProjectMemberCreateRequest
} from '../types';

class ProjectMemberService {
    /**
     * Create a new project member
     */
    async createProjectMember(request: ProjectMemberCreateRequest): Promise<FlowXResponse<ProjectMemberResponse>> {
        const response = await apiService.instance.post<FlowXResponse<ProjectMemberResponse>>(
            '/api/project-member/add',
            request
        );
        return response.data;
    }

    /**
     * Update member role
     */
    async updateMemberRole(id: string | number, role: RoleDefault): Promise<FlowXResponse<ProjectMemberResponse>> {
        const response = await apiService.instance.put<FlowXResponse<ProjectMemberResponse>>(
            `/api/project-member/${id}/role`,
            role
        );
        return response.data;
    }

    /**
     * Update member status
     */
    async updateMemberStatus(id: string | number, status: MemberStatus): Promise<FlowXResponse<ProjectMemberResponse>> {
        const response = await apiService.instance.put<FlowXResponse<ProjectMemberResponse>>(
            `/api/project-member/${id}/status`,
            null,
            { params: { status } }
        );
        return response.data;
    }

    /**
     * Bulk update member status
     */
    async bulkUpdateMemberStatus(memberIds: (string | number)[], status: MemberStatus): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.put<FlowXResponse<void>>(
            '/api/project-member/bulk-status',
            null,
            { params: { memberIds, status } }
        );
        return response.data;
    }

    /**
     * Delete project member by ID
     */
    async deleteProjectMember(id: string | number): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.delete<FlowXResponse<void>>(
            `/api/project-member/delete/${id}`
        );
        return response.data;
    }

    /**
     * Get project member by ID
     */
    async getProjectMemberById(id: string | number): Promise<FlowXResponse<ProjectMemberResponse>> {
        const response = await apiService.instance.get<FlowXResponse<ProjectMemberResponse>>(
            `/api/project-member/get/${id}`
        );
        return response.data;
    }

    /**
     * Get members by project ID
     */
    async getMembersByProjectId(projectId: string | number): Promise<FlowXResponse<ProjectMemberResponse[]>> {
        const response = await apiService.instance.get<FlowXResponse<ProjectMemberResponse[]>>(
            `/api/project-member/get-by-project/${projectId}`
        );
        return response.data;
    }
}

export const projectMemberService = new ProjectMemberService(); 