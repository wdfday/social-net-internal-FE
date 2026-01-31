import type {RoleScope} from '../../../shared';

export interface Role {
    id: string;
    name: string;
    description?: string;
    createdAt: string; // ISO datetime string
    updatedAt: string; // ISO datetime string
}

export interface RoleResponse {
    id: string;
    name: string;
    description?: string;
    createdAt: string; // ISO datetime string
    updatedAt: string; // ISO datetime string
}


// Main UserRoleResponse interface that matches backend
export interface UserRoleResponse {
    id: string;
    userId: string;
    role: RoleResponse;
    scope: RoleScope;
    scopeId: string; // UUID string to match backend
}

export interface UserRoleCreateRequest {
    userId: string | number;
    roleId: number;
    scope: RoleScope;
    scopeId: number;
}
