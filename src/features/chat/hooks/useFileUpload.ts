import { useState, useCallback } from 'react';
import { fileService } from '../../../services/file.service';
import { createLogger } from '../../../shared/utils/logger';

const logger = createLogger({ namespace: 'useFileUpload' });

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}

interface UseFileUploadReturn {
  uploadFiles: (files: File[], conversationId: string) => Promise<string[]>;
  isUploading: boolean;
  uploadProgress: number;
  uploadedFiles: UploadedFile[];
  clearUploadedFiles: () => void;
}

export const useFileUpload = (): UseFileUploadReturn => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const uploadFiles = useCallback(async (files: File[], conversationId: string): Promise<string[]> => {
    if (files.length === 0) return [];

    setIsUploading(true);
    setUploadProgress(0);

    const uploadedFileIds: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        logger.info('Uploading file:', { name: file.name, size: file.size, type: file.type });

        // Step 1: Get presigned upload URL
        const presignedResponse = await fileService.getPresignedUploadUrl({
          name: file.name,
          size: file.size,
          type: file.type,
          fileTargetType: 'CONVERSATION',
          targetId: conversationId
        });

        if (presignedResponse.code !== 200 || !presignedResponse.data) {
          throw new Error(`Failed to get presigned URL for ${file.name}`);
        }

        const { presignedFileId: fileId, url: uploadUrl } = presignedResponse.data;

        // Step 2: Upload file to S3 using presigned URL
        const uploadResponse = await fetch(uploadUrl, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': file.type,
          },
        });

        if (!uploadResponse.ok) {
          throw new Error(`Failed to upload ${file.name} to S3`);
        }

        logger.info('File uploaded to S3:', { fileId, name: file.name });

        // Step 3: Confirm upload
        const confirmResponse = await fileService.confirmFileUpload(fileId);

        if (confirmResponse.code !== 200) {
          throw new Error(`Failed to confirm upload for ${file.name}`);
        }

        logger.info('Upload confirmed:', { fileId, name: file.name });

        uploadedFileIds.push(fileId);
        setUploadedFiles(prev => [...prev, {
          id: fileId,
          name: file.name,
          size: file.size,
          type: file.type
        }]);

        // Update progress
        setUploadProgress(((i + 1) / files.length) * 100);
      }

      logger.info('All files uploaded successfully:', uploadedFileIds);
      return uploadedFileIds;

    } catch (error) {
      logger.error('File upload failed:', error);
      throw error;
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, []);

  const clearUploadedFiles = useCallback(() => {
    setUploadedFiles([]);
  }, []);

  return {
    uploadFiles,
    isUploading,
    uploadProgress,
    uploadedFiles,
    clearUploadedFiles
  };
};
