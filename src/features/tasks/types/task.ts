import type {TaskStatus, PriorityLevel, FileResponse} from '../../../shared';
import type {UserResponse} from '../../users';

// Match backend Visibility enum
export type TaskTargetType = 'GLOBAL' | 'PROJECT';

export interface TaskResponse {
    id: string; // Changed from number to string to match backend UUID
    title: string;
    description?: string;
    targetType?: TaskTargetType; // Match backend Visibility
    targetId?: string; // Changed from number to string to match backend UUID
    projectId?: string; // Backend uses projectId
    assignerId?: string; // ID of user who assigned the task
    assigneeId?: string; // ID of user assigned to the task
    assigner?: UserResponse; // Populated user object (frontend only)
    assignee?: UserResponse; // Populated user object (frontend only)
    startDate?: string; // ISO date string
    dueDate?: string; // ISO date string
    completedDate?: string; // ISO date string
    progress?: number; // Added to match backend
    hasFiles?: boolean;
    fileIds?: string[]; // List of file IDs associated with this task
    createdAt: string; // ISO datetime string
    updatedAt: string; // ISO datetime string
    status: TaskStatus;
    priority: PriorityLevel;
    files?: FileResponse[]; // List of attached files
}

export interface TaskCreateRequest {
    title: string;
    description?: string;
    projectId: string; // Backend uses projectId instead of targetType + targetId
    assigneeId: string; // Changed from number to string
    startDate: string; // Made required to match backend
    dueDate?: string; // ISO date string
    hasFiles?: boolean;
    status: TaskStatus; // Made required to match backend
    priority: PriorityLevel; // Made required to match backend
}

export interface TaskUpdateRequest {
    title?: string;
    description?: string;
    targetType?: TaskTargetType;
    targetId?: string; // Changed from number to string
    assigneeId?: string; // Changed from number to string
    startDate?: string; // ISO date string
    dueDate?: string; // ISO date string
    completedDate?: string; // ISO date string
    progress?: number; // Added to match backend
    hasFiles?: boolean;
    status?: TaskStatus;
    priority?: PriorityLevel;
}