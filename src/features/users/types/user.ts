
export interface UserResponse {
    id: string; // Changed from number to string to match backend UUID
    email: string;
    fullName: string;
    avatar?: string;
    background?: string;
    phoneNumber?: string;
    dateOfBirth?: string; // ISO date string
    address?: string;
    position?: string;
    bio?: string;
    facebook?: string;
    linkedin?: string;
    twitter?: string;
    joinDate?: string; // ISO date string
    createdAt: string; // ISO datetime string
    updatedAt: string; // ISO datetime string
    gender?: string; // Changed to string to match backend
}

export interface UserCreateRequest {
    // Required fields
    email: string;
    fullName: string;

    // Optional fields for basic user creation
    phoneNumber?: string;
    position?: string;
    dateOfBirth?: string; // ISO date string
    gender?: string; // 'MALE' | 'FEMALE' | 'OTHER'

    // Note: Other profile fields (avatar, background, bio, address, social links)
    // should be updated via UserUpdateRequest after user creation
}

export interface UserUpdateRequest {
    fullName?: string;
    phoneNumber?: string;
    dateOfBirth?: string; // ISO date string
    gender?: string; // 'MALE' | 'FEMALE' | 'OTHER'
    address?: string;
    bio?: string;
    facebook?: string;
    linkedin?: string;
    twitter?: string;
}

export interface UserActivityLogResponse {
    id: string; // Changed from number to string
    user: UserResponse;
    action: string;
    entityType?: string;
    entityId?: string; // Changed from number to string
    details?: string;
    ipAddress?: string;
    userAgent?: string;
    createdAt: string; // ISO datetime string
}

// Legacy user role interface - deprecated, use UserRoleResponse from userrole.ts
export interface LegacyUserRoleResponse {
    id: string;
    userId: string;
    roleName: string;
    scope: string;
    entityType?: string;
    entityId?: string;
    createdAt: string;
    updatedAt: string;
}