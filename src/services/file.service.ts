import { apiService } from './api.service';
import type { FlowXResponse } from '../shared';
import type { 
    FileResponse, 
    FileCreateRequest, 
    PresignedUploadResponse,
} from '../shared';
import { createLogger } from '../shared/utils/logger';

const logger = createLogger({ namespace: 'FileService' });

/**
 * Service for handling file management operations including upload, download, and storage.
 * It provides secure file handling with presigned URLs, entity associations,
 * and batch operations for efficient file management across the system.
 */
class FileService {
    // Note: presigned download endpoint doesn't exist in backend
    // Only presigned upload is supported

    /**
     * Generate presigned upload URL for secure file upload to cloud storage.
     * Returns temporary URL and metadata for direct file upload without server intermediation.
     */
    async getPresignedUploadUrl(request: FileCreateRequest): Promise<FlowXResponse<PresignedUploadResponse>> {
        logger.info('getPresignedUploadUrl: request', request);
        const response = await apiService.instance.post<FlowXResponse<PresignedUploadResponse>>(
            '/api/file/presigned-upload',
            request
        );
        const data = response.data;
        logger.info('getPresignedUploadUrl: response', data);
        return data;
    }

    /**
     * Confirm successful file upload completion and finalize file record.
     * Updates file status after successful upload to make it available for use.
     */
    async confirmFileUpload(fileId: string): Promise<FlowXResponse<void>> {
        logger.info('confirmFileUpload: request', { fileId });
        const response = await apiService.instance.post<FlowXResponse<void>>(
            `/api/file/confirm-upload/${fileId}`
        );
        const data = response.data;
        logger.info('confirmFileUpload: response', data);
        return data;
    }

    /**
     * Get files by target ID (e.g., user ID, project ID, etc.)
     * Returns paginated list of files associated with the target.
     */
    async getFilesByTargetId(targetId: string, page: number = 0, size: number = 100): Promise<FlowXResponse<{ content: FileResponse[], totalElements: number, totalPages: number }>> {
        logger.info('getFilesByTargetId: request', { targetId, page, size });
        const response = await apiService.instance.get<FlowXResponse<{ content: FileResponse[], totalElements: number, totalPages: number }>>(
            `/api/file/by-target/${targetId}`,
            { params: { page, size } }
        );
        const data = response.data;
        logger.info('getFilesByTargetId: response', data);
        return data;
    }
}

export const fileService = new FileService(); 