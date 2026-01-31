import { apiService } from '../../../services';
import type { FlowXResponse, TaskStatus, Page } from '../../../shared';
import type {TaskResponse, TaskCreateRequest, TaskUpdateRequest} from '../types';

class TaskService {
    /**
     * Create a new task
     */
    async createTask(request: TaskCreateRequest): Promise<FlowXResponse<TaskResponse>> {
        const response = await apiService.instance.post<FlowXResponse<TaskResponse>>(
            '/api/task',
            request
        );
        return response.data;
    }

    /**
     * Update task by ID
     */
    async updateTask(id: string, request: TaskUpdateRequest): Promise<FlowXResponse<TaskResponse>> {
        const response = await apiService.instance.put<FlowXResponse<TaskResponse>>(
            `/api/task/${id}`,
            request
        );
        return response.data;
    }

    /**
     * Update task status
     */
    async updateTaskStatus(id: string, status: TaskStatus): Promise<FlowXResponse<TaskResponse>> {
        const response = await apiService.instance.put<FlowXResponse<TaskResponse>>(
            `/api/task/${id}/status`,
            null,
            { params: { status } }
        );
        return response.data;
    }

    /**
     * Mark task as completed
     */
    async markTaskCompleted(id: string): Promise<FlowXResponse<TaskResponse>> {
        return this.updateTaskStatus(id, 'COMPLETED' as TaskStatus);
    }

    /**
     * Mark task as incomplete (reopen)
     */
    async markTaskIncomplete(id: string): Promise<FlowXResponse<TaskResponse>> {
        return this.updateTaskStatus(id, 'TO_DO' as TaskStatus);
    }

    /**
     * Delete task by ID
     */
    async deleteTask(id: string): Promise<FlowXResponse<void>> {
        const response = await apiService.instance.delete<FlowXResponse<void>>(
            `/api/task/${id}`
        );
        return response.data;
    }

    /**
     * Get task by ID
     */
    async getTaskById(id: string): Promise<FlowXResponse<TaskResponse>> {
        const response = await apiService.instance.get<FlowXResponse<TaskResponse>>(
            `/api/task/${id}`
        );
        return response.data;
    }

    /**
     * Get tasks by project ID
     * Manager: all tasks, Member: only assigned tasks
     */
    async getTasksByProjectId(projectId: string, page = 0, size = 20): Promise<FlowXResponse<Page<TaskResponse>>> {
        const response = await apiService.instance.get<FlowXResponse<Page<TaskResponse>>>(
            `/api/task/project/${projectId}`,
            { params: { page, size } }
        );
        return response.data;
    }

    /**
     * Get all my tasks (assigned + created)
     */
    async getMyTasks(page = 0, size = 20): Promise<FlowXResponse<{ myAssigned: Page<TaskResponse>, myCreated: Page<TaskResponse> }>> {
        const response = await apiService.instance.get<FlowXResponse<{ myAssigned: Page<TaskResponse>, myCreated: Page<TaskResponse> }>>(
            '/api/task/tasks',
            { params: { page, size } }
        );
        return response.data;
    }

    /**
     * Attach files to task
     */
    async attachFilesToTask(taskId: string, fileIds: string[]): Promise<FlowXResponse<TaskResponse>> {
        const response = await apiService.instance.post<FlowXResponse<TaskResponse>>(
            `/api/task/${taskId}/files`,
            fileIds
        );
        return response.data;
    }

    /**
     * Detach file from task
     */
    async detachFileFromTask(taskId: string, fileId: string): Promise<FlowXResponse<TaskResponse>> {
        const response = await apiService.instance.delete<FlowXResponse<TaskResponse>>(
            `/api/task/${taskId}/files/${fileId}`
        );
        return response.data;
    }
}

export const taskService = new TaskService(); 