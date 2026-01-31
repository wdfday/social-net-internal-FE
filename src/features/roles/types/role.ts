export interface RoleResponse {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
}

export interface RoleRequest {
    name: string;
    description?: string;
}

export interface RoleCreateRequest extends RoleRequest {}

export interface RoleUpdateRequest {
    name?: string;
    description?: string;
} 