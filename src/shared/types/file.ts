import type {FileTargetType, FileStatus} from './enums';
import type {UserResponse} from '../../features/users/types/user';

export interface FileResponse {
    id: string; // Changed from number to string to match backend UUID
    name: string;
    type?: string;
    size?: number;
    contentHash?: string;
    targetId: string; // Changed from entityId to targetId and string type
    description?: string;
    uploaderId?: string; // Backend returns uploaderId (UUID)
    uploader?: UserResponse; // Optional - may not be populated
    createdAt: string; // ISO datetime string
    fileTargetType: FileTargetType;
    url?: string;
    actualSize?: number;
    fileStatus: FileStatus;
}

export interface FileCreateRequest {
    name: string;
    type: string; // Made required to match backend
    size: number; // Made required to match backend  
    description?: string;
    targetId: string; // Changed from number to string
    fileTargetType: FileTargetType;
}

export interface FileUpdateRequest {
    name?: string;
    description?: string;
}

export interface FileUploadRequest {
    file: File;
    fileTargetType: FileTargetType;
    targetId: string; // Changed from entityId to targetId and string type
    description?: string;
}

export interface PresignedUploadResponse {
    presignedFileId: string; // Changed from number to string
    url: string;
    objectKey: string;
}

export interface PresignedResponse {
    url: string;
    bucket: string;
    objectKey: string;
}

export interface BatchDeleteRequest {
    fileIds: string[]; // Changed from number[] to string[]
}