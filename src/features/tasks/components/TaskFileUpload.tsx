import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfileStore } from '../../profile';
import { fileService } from '../../../services';
import { FilePreviewModal } from '../../../shared/components';
import type { FileResponse, FileCreateRequest } from '../../../shared';
import { getErrorMessage } from '../../../shared';
import { Upload, X, FileIcon, Image as ImageIcon, Video, FileText, Download, Eye, Trash2 } from 'lucide-react';

interface TaskFileUploadProps {
  taskId: string;
  projectId: string; // Project ID for file target mapping
  canUpload: boolean; // Chỉ assigner and assignee mới được upload
  files?: FileResponse[]; // Files từ task response
  onFilesUpdated?: () => void;
}

// File size limits (in bytes)
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_TOTAL_SIZE = 200 * 1024 * 1024; // 200MB total

// Allowed file types
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
];
const ALLOWED_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES, ...ALLOWED_DOCUMENT_TYPES];

export const TaskFileUpload: React.FC<TaskFileUploadProps> = ({
  taskId: _taskId,
  projectId,
  canUpload,
  files: propFiles = [],
  onFilesUpdated
}) => {
  const { t } = useTranslation();
  const { user } = useProfileStore();
  const [files, setFiles] = useState<FileResponse[]>(propFiles);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFilesPreview, setSelectedFilesPreview] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  // Preview modal state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewFiles, setPreviewFiles] = useState<FileResponse[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);

  useEffect(() => {
    setFiles(propFiles);
  }, [propFiles]);

  // Validate file
  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      return `File "${file.name}" vượt quá giới hạn ${formatFileSize(MAX_FILE_SIZE)}`;
    }

    // Check file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `File "${file.name}" có định dạng không được hỗ trợ`;
    }

    return null;
  };

  // Validate multiple files
  const validateFiles = (filesToValidate: File[]): string | null => {
    // Check total size
    const totalSize = filesToValidate.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > MAX_TOTAL_SIZE) {
      return `Tổng dung lượng file vượt quá ${formatFileSize(MAX_TOTAL_SIZE)}`;
    }

    // Check individual files
    for (const file of filesToValidate) {
      const error = validateFile(file);
      if (error) return error;
    }

    return null;
  };

  // Get file icon based on type
  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <FileIcon className="w-5 h-5" />;
    
    if (ALLOWED_IMAGE_TYPES.includes(fileType)) {
      return <ImageIcon className="w-5 h-5" />;
    }
    if (ALLOWED_VIDEO_TYPES.includes(fileType)) {
      return <Video className="w-5 h-5" />;
    }
    if (ALLOWED_DOCUMENT_TYPES.includes(fileType)) {
      return <FileText className="w-5 h-5" />;
    }
    return <FileIcon className="w-5 h-5" />;
  };

  // Drag and drop handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    dragCounter.current = 0;

    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      handleFilesSelected(droppedFiles);
    }
  };

  const handleFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    handleFilesSelected(Array.from(selectedFiles));
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFilesSelected = (filesToAdd: File[]) => {
    // Validate files
    const validationError = validateFiles(filesToAdd);
    if (validationError) {
      setError(validationError);
      setTimeout(() => setError(null), 5000);
      return;
    }

    setSelectedFilesPreview(filesToAdd);
    setError(null);
  };

  const handleRemoveSelectedFile = (index: number) => {
    setSelectedFilesPreview(prev => prev.filter((_, i) => i !== index));
  };

  const handleConfirmUpload = async () => {
    if (selectedFilesPreview.length === 0) return;

    setIsUploading(true);
    setError(null);

    try {
      await uploadFiles(selectedFilesPreview);
      setSelectedFilesPreview([]);
      onFilesUpdated?.(); // This will refresh the task data including files
    } catch (error) {
      console.error('Upload failed:', error);
      setError(getErrorMessage(error, t('file.uploadFailed')));
    } finally {
      setIsUploading(false);
      setUploadProgress({});
    }
  };

  const handleCancelUpload = () => {
    setSelectedFilesPreview([]);
    setError(null);
  };

  const uploadFiles = async (filesToUpload: File[]) => {
    const uploadPromises = filesToUpload.map(async (file) => {
      try {
        setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));

        // Step 1: Get presigned upload URL via unified endpoint with explicit target mapping
        const fileRequest: FileCreateRequest = {
          name: file.name,
          type: file.type,
          size: file.size,
          targetId: projectId,
          fileTargetType: 'PROJECT'
        };

        const presignedResponse = await fileService.getPresignedUploadUrl(fileRequest);

        if (!presignedResponse.data) {
          throw new Error(`Không nhận được URL upload cho file "${file.name}"`);
        }

        setUploadProgress(prev => ({ ...prev, [file.name]: 20 }));

        // Step 2: Upload file directly to MinIO using presigned URL
        const uploadResponse = await fetch(presignedResponse.data.url, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': file.type,
          },
        });

        if (!uploadResponse.ok) {
          throw new Error(`Upload file "${file.name}" thất bại: ${uploadResponse.statusText}`);
        }

        setUploadProgress(prev => ({ ...prev, [file.name]: 60 }));

        // Step 3: Confirm file upload with backend
        try {
          await fileService.confirmFileUpload(presignedResponse.data.presignedFileId);
          setUploadProgress(prev => ({ ...prev, [file.name]: 80 }));
        } catch (confirmError) {
          console.error('Failed to confirm file upload:', file.name, confirmError);
          throw new Error(`Failed to confirm upload for "${file.name}"`);
        }

        setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));
        return presignedResponse.data.presignedFileId;
      } catch (error) {
        console.error('Failed to upload file:', file.name, error);
        setUploadProgress(prev => {
          const newProgress = { ...prev };
          delete newProgress[file.name];
          return newProgress;
        });
        throw error;
      }
    });

    const fileIds = await Promise.all(uploadPromises);
    
    // Step 4: Attach files to task
    try {
      const { taskService } = await import('../services');
      await taskService.attachFilesToTask(_taskId, fileIds);
    } catch (attachError) {
      console.error('Failed to attach files to task:', attachError);
      throw new Error(t('file.uploadSuccess'));
    }
  };

  const handleDownload = (file: FileResponse) => {
    if (file.url) {
      // Create a temporary link to download the file using existing URL
      const link = document.createElement('a');
      link.href = file.url;
      link.download = file.name;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      setError(t('file.fileUnavailable'));
    }
  };

  const handlePreview = (index: number) => {
    // Use existing URLs from file objects
    setPreviewFiles(files);
    setPreviewIndex(index);
    setIsPreviewOpen(true);
  };

  const handleDelete = async (file: FileResponse) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa file "${file.name}"?`)) return;

    try {
      setError(null);
      
      // Step 1: Detach file from task
      const { taskService } = await import('../services');
      await taskService.detachFileFromTask(_taskId, file.id);
      
      // Step 2: Delete the actual file
      await fileService.deleteFile(file.id);
      
      onFilesUpdated?.(); // This will refresh the task data including files
    } catch (error) {
      console.error('Failed to delete file:', error);
      setError(getErrorMessage(error, t('file.deleteFile')));
      setTimeout(() => setError(null), 5000);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const canDeleteFile = (file: FileResponse) => {
    return user?.id === file.uploader?.id;
  };

  return (
    <div>
      {/* Upload Area */}
      {canUpload && (
        <div className="mb-4">
          <div
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative border-2 border-dashed rounded-xl p-6 transition-all duration-200 ${
              isDragging
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
            } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
          >
            <div className="text-center">
              <Upload className={`mx-auto h-10 w-10 mb-3 ${isDragging ? 'text-blue-600' : 'text-gray-400'}`} />
              <p className="text-sm font-medium theme-text-primary mb-1">
                {isDragging ? t('file.dropHere') : t('file.dragOrClick')}
              </p>
              <p className="text-xs theme-text-muted mb-3">
                {t('file.supportedFormats')} ({t('file.maxSize', { size: formatFileSize(MAX_FILE_SIZE) })})
              </p>
              <button
                onClick={handleFileSelect}
                disabled={isUploading}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Upload className="w-4 h-4" />
                Chọn file
              </button>
            </div>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleFileChange}
            accept={ALLOWED_TYPES.join(',')}
            disabled={isUploading}
          />
        </div>
      )}

      {/* Selected Files Preview */}
      {selectedFilesPreview.length > 0 && (
        <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border-2 border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100">
              {t('file.selectedFiles')} ({selectedFilesPreview.length})
            </h4>
            <div className="flex gap-2">
              <button
                onClick={handleConfirmUpload}
                disabled={isUploading}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                {isUploading ? t('file.uploading') : t('file.upload')}
              </button>
              <button
                onClick={handleCancelUpload}
                disabled={isUploading}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                {t('common.cancel')}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            {selectedFilesPreview.map((file, index) => (
              <div key={index} className="flex items-center gap-3 p-2 bg-white dark:bg-gray-800 rounded-lg">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900/50 rounded flex items-center justify-center text-blue-600 dark:text-blue-400">
                  {getFileIcon(file.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium theme-text-primary truncate">{file.name}</p>
                  <p className="text-xs theme-text-muted">{formatFileSize(file.size)}</p>
                </div>
                {!isUploading && (
                  <button
                    onClick={() => handleRemoveSelectedFile(index)}
                    className="flex-shrink-0 p-1 text-gray-400 hover:text-red-600 rounded transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload progress */}
      {isUploading && Object.keys(uploadProgress).length > 0 && (
        <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border-2 border-green-200 dark:border-green-800">
          <h4 className="text-sm font-semibold text-green-900 dark:text-green-100 mb-3">Đang upload files...</h4>
          <div className="space-y-3">
            {Object.entries(uploadProgress).map(([fileName, progress]) => (
              <div key={fileName}>
                <div className="flex justify-between text-sm theme-text-primary mb-1.5">
                  <span className="truncate font-medium">{fileName}</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">{progress}%</span>
                </div>
                <div className="w-full bg-green-200 dark:bg-green-900/50 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-2.5 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-xl">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-5 h-5 text-red-600 dark:text-red-400">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-sm font-medium text-red-800 dark:text-red-200">{error}</p>
          </div>
        </div>
      )}

      {/* Uploaded Files List */}
      <div className="mb-3">
        <h4 className="text-sm font-semibold theme-text-primary mb-3">
          File đã tải lên {files.length > 0 && `(${files.length})`}
        </h4>
        
        {files.length > 0 ? (
          <div className="grid grid-cols-1 gap-3">
            {files.map((file, index) => (
              <div 
                key={file.id} 
                className="group relative flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800/50 rounded-xl border-2 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all duration-200"
              >
                {/* File Icon */}
                <div 
                  className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/50 dark:to-blue-800/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 cursor-pointer hover:scale-110 transition-transform"
                  onClick={() => handlePreview(index)}
                >
                  {getFileIcon(file.type)}
                </div>

                {/* File Info */}
                <div 
                  className="flex-1 min-w-0 cursor-pointer"
                  onClick={() => handlePreview(index)}
                >
                  <p className="text-sm font-semibold theme-text-primary truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {file.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs theme-text-muted mt-1">
                    <span className="font-medium">{formatFileSize(file.size)}</span>
                    <span>•</span>
                    <span className="truncate max-w-[150px]">
                      {file.uploader?.fullName || 'Unknown user'}
                    </span>
                    <span>•</span>
                    <span>{formatDate(file.createdAt)}</span>
                  </div>
                  {file.description && (
                    <p className="text-xs theme-text-muted mt-1 truncate italic">{file.description}</p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1 ml-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePreview(index);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all"
                    title="Xem trước"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(file);
                    }}
                    className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/30 transition-all"
                    title="Tải xuống"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  {canDeleteFile(file) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(file);
                      }}
                      className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
                      title="Xóa file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 px-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full mb-4">
              <FileIcon className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-sm font-medium theme-text-primary mb-1">Chưa có file nào</p>
            <p className="text-xs theme-text-muted">
              {canUpload ? 'Kéo thả hoặc click "Chọn file" để upload file đầu tiên' : 'Chưa có file đính kèm'}
            </p>
          </div>
        )}
      </div>

      {/* File Preview Modal */}
      <FilePreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        files={previewFiles}
        initialIndex={previewIndex}
      />
    </div>
  );
};

