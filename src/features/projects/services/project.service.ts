import { apiService } from '../../../services';
import type { FlowXResponse, ProjectStatus, Page } from '../../../shared';
import type { 
    ProjectResponse, 
    ProjectCreateRequest, 
    ProjectUpdateRequest,
    ProjectMemberResponse
} from '../types';

class ProjectService {
    /**
     * Create a new project
     */
    async createProject(request: ProjectCreateRequest): Promise<FlowXResponse<ProjectResponse>> {
        const response = await apiService.instance.post<FlowXResponse<ProjectResponse>>(
            '/api/project/create',
            request
        );
        return response.data;
    }

    /**
     * Update project by ID
     */
    async updateProject(id: string, request: ProjectUpdateRequest): Promise<FlowXResponse<ProjectResponse>> {
        const response = await apiService.instance.put<FlowXResponse<ProjectResponse>>(
            `/api/project/update/${id}`,
            request
        );
        return response.data;
    }

    /**
     * Update project status
     */
    async updateProjectStatus(id: string, status: ProjectStatus): Promise<FlowXResponse<ProjectResponse>> {
        const response = await apiService.instance.put<FlowXResponse<ProjectResponse>>(
            `/api/project/${id}/status`,
            null,
            { params: { status } }
        );
        return response.data;
    }

    // Note: completeProject endpoint doesn't exist in backend
    // Use updateProjectStatus() instead to set project status to completed

    /**
     * Delete project by ID
     */
    async deleteProject(id: string): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.delete<FlowXResponse<void>>(
            `/api/project/delete/${id}`
        );
        return response.data;
    }

    /**
     * Get all projects
     */
    async getAllProjects(page = 0, size = 10): Promise<FlowXResponse<Page<ProjectResponse>>> {
        const response = await apiService.instance.get<FlowXResponse<Page<ProjectResponse>>>(
            '/api/project/get-all',
            { params: { page, size } }
        );
        return response.data;
    }

    /**
     * Get project by ID
     */
    async getProjectById(id: string): Promise<FlowXResponse<ProjectResponse>> {
        const response = await apiService.instance.get<FlowXResponse<ProjectResponse>>(
            `/api/project/get/${id}`
        );
        return response.data;
    }

    /**
     * Get projects by status
     */
    // Removed: get by status endpoint not defined in backend controller


    /**
     * Get my projects
     */
    async getMyProjects(): Promise<FlowXResponse<ProjectResponse[]>> {
        const response = await apiService.instance.get<FlowXResponse<ProjectResponse[]>>(
            '/api/project/my-projects'
        );
        return response.data;
    }

    /**
     * Update project background/cover photo
     * @param id - Project ID
     * @param fileId - File ID of the uploaded background image
     * @param body - Optional description/caption for the post
     */
    async updateProjectBackground(id: string, fileId: string, body?: string): Promise<FlowXResponse<ProjectResponse>> {
        const params: any = { fileId };
        if (body) {
            params.body = body;
        }
        const response = await apiService.instance.put<FlowXResponse<ProjectResponse>>(
            `/api/project/${id}/background`,
            null,
            { params }
        );
        return response.data;
    }

    // Note: getProjectMembers endpoint doesn't exist in backend
    // Use separate project-member service instead
}

export const projectService = new ProjectService(); 