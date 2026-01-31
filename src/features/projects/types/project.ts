import type {MemberStatus, PriorityLevel, ProjectStatus, RoleDefault} from '../../../shared';

export interface ProjectResponse {
    id: string; // Changed from number to string to match backend UUID
    name: string;
    description?: string;
    background?: string;
    startDate?: string; // ISO date string
    endDate?: string; // ISO date string
    createdAt: string; // ISO datetime string
    updatedAt: string; // ISO datetime string
    status: ProjectStatus;
    priority: PriorityLevel;
}

export interface ProjectCreateRequest {
    name: string;
    description?: string;
    startDate?: string; // ISO date string
    endDate?: string; // ISO date string  
    status: ProjectStatus;
    priority: PriorityLevel;
    createdById?: number; // Optional for backward compatibility
    memberIds?: number[]; // Optional member IDs to add (deprecated)
    members?: ProjectMemberCreateRequest[]; // New field for members with roles
}

export interface ProjectUpdateRequest {
    name?: string;
    description?: string;
    startDate?: string; // ISO date string
    endDate?: string; // ISO date string
    status?: ProjectStatus;
    priority?: PriorityLevel;
}

export interface ProjectMemberResponse {
    id: string; // Changed from number to string to match backend UUID
    projectId: string; // Changed from project object to ID
    userId: string; // Changed from user object to ID
    role: RoleDefault;
    joinDate: string; // ISO date string
    createdAt: string; // ISO datetime string
    updatedAt: string; // ISO datetime string
    status: MemberStatus;
}

export interface ProjectMemberCreateRequest {
    projectId?: string; // Optional for project creation context
    userId: string; // Changed from number to string
    role: RoleDefault;
}

export interface ProjectMemberUpdateRequest {
    role?: RoleDefault;
    status?: MemberStatus;
}
