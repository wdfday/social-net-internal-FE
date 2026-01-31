import type {UserResponse} from '../../users';

export interface NotificationTarget {
    type: string;
    id: string;
    title?: string;
    description?: string;
    metadata?: string;
    redirectUrl?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface NotificationResponse {
    id: string;
    userId: string;
    type: string;
    title: string;
    content?: string;
    target?: NotificationTarget;
    isRead: boolean;
    readAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface NotificationCreateRequest {
    userId: string;
    type: string;
    title: string;
    content?: string;
    target?: NotificationTarget;
}

export interface NotificationUpdateRequest {
    isRead?: boolean;
    readAt?: string;
}