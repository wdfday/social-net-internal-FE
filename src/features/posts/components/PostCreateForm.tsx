import React, { useState, useRef } from 'react';
import { usePostStore } from '../stores';
import type { PostCreateRequest, PostVisibility } from '../types';
import { UserAvatar, EmojiPicker } from '../../../shared';
import { X, MapPin, Users, Globe, Lock, FileText, Camera } from 'lucide-react';
import { fileService } from '../../../services/file.service';
import type { FileCreateRequest } from '../../../shared';
import { useAuthStore } from '../../auth';
import { useProfileStore } from '../../profile/stores';
import { createLogger } from '../../../shared/utils/logger';

// File upload constants
const FILE_UPLOAD_CONFIG = {
  MAX_FILES: 10,
  MAX_SIZE_PER_FILE: 50 * 1024 * 1024, // 50MB
  ACCEPTED_TYPES: ['image/*', 'video/*', 'application/pdf'],
  ACCEPTED_TYPES_STRING: 'image/*,video/*,application/pdf'
} as const;

// File validation utilities
const validateFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file type
  const isValidType = FILE_UPLOAD_CONFIG.ACCEPTED_TYPES.some(type => {
    if (type.endsWith('/*')) {
      return file.type.startsWith(type.slice(0, -1));
    }
    return file.type === type;
  });

  if (!isValidType) {
    return {
      isValid: false,
      error: `File type ${file.type} is not supported. Please upload images, videos, or PDF files.`
    };
  }

  // Check file size
  if (file.size > FILE_UPLOAD_CONFIG.MAX_SIZE_PER_FILE) {
    return {
      isValid: false,
      error: `File ${file.name} is too large. Maximum size is ${FILE_UPLOAD_CONFIG.MAX_SIZE_PER_FILE / 1024 / 1024}MB.`
    };
  }

  return { isValid: true };
};

const processFiles = (files: File[]): { validFiles: File[]; errors: string[] } => {
  const validFiles: File[] = [];
  const errors: string[] = [];

  files.forEach(file => {
    const validation = validateFile(file);
    if (validation.isValid) {
      validFiles.push(file);
    } else {
      errors.push(validation.error!);
    }
  });

  return { validFiles, errors };
};

interface PostCreateFormProps {
  visibility: PostVisibility;
  targetId?: string; // For project posts
  placeholder?: string;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
  onCancel?: () => void;
  className?: string;
}

export const PostCreateForm: React.FC<PostCreateFormProps> = ({
  visibility,
  targetId,
  placeholder,
  onSuccess,
  onError,
  onCancel,
  className = ""
}) => {
  const { createPost, isLoading } = usePostStore();
  const { isAuthenticated } = useAuthStore();
  const { fetchProfile, user } = useProfileStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const logger = createLogger({ namespace: 'PostCreateForm' });

  const [formData, setFormData] = useState({
    body: '',
    subtitle: ''
  });
  const [files, setFiles] = useState<File[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedPrivacy] = useState<'PUBLIC' | 'FRIENDS' | 'PRIVATE'>('PUBLIC');
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileErrors, setFileErrors] = useState<string[]>([]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    logger.debug('submit:start', {
      hasBody: !!formData.body?.trim(),
      filesCount: files.length,
      isAuthenticated,
      userId: user?.id,
      visibility,
      targetId
    });

    // Allow submission if either body has content or files are attached
    const hasContent = formData.body?.trim() || files.length > 0;
    if (!hasContent) {
      onError?.('Post must have either content or files');
      logger.warn('submit:empty_body_and_no_files');
      return;
    }

    // If attaching files, user must be authenticated
    if (files.length > 0 && !isAuthenticated) {
      const msg = 'You must be logged in to upload files';
      onError?.(msg);
      logger.warn('submit:blocked_unauthenticated_upload', { filesCount: files.length });
      return;
    }

    try {
      if (visibility === 'PROJECT' && !targetId) {
        const msg = 'Missing project target to upload files for a project post';
        logger.warn('submit:missing_project_target');
        throw new Error(msg);
      }
      // Upload files first (if any) to obtain fileIds
      let uploadedFileIds: string[] = [];
      if (files.length > 0) {
        let currentUserId = user?.id;
        if (!currentUserId && isAuthenticated) {
          logger.debug('upload:user_profile_missing_try_fetch');
          try {
            await fetchProfile();
          } catch { }
          // Note: useAuthorization's user may not immediately update; we re-read from store directly
          const refreshedUser = useProfileStore.getState().user;
          currentUserId = refreshedUser?.id;
        }
        if (!currentUserId) {
          const msg = 'User profile not loaded yet. Please try again in a moment.';
          logger.warn('upload:missing_user_id_after_fetch');
          throw new Error(msg);
        }
        // Determine targetId for files based on visibility

        for (const file of files) {
          logger.info('upload:file:start', { name: file.name, type: file.type, size: file.size });
          const createReq: FileCreateRequest = {
            name: file.name,
            type: file.type,
            size: file.size,
            // Provide required fields to satisfy backend validation
            fileTargetType: (visibility === 'GLOBAL') ? 'USER' : 'PROJECT',
            targetId: visibility === 'GLOBAL' ? currentUserId : (targetId || currentUserId)
          };

          const presigned = await fileService.getPresignedUploadUrl(createReq);
          if (!presigned.data) {
            logger.error('upload:file:presigned_missing');
            throw new Error('Failed to get presigned URL');
          }

          logger.debug('upload:file:put', { url: presigned.data.url });
          const uploadResp = await fetch(presigned.data.url, {
            method: 'PUT',
            body: file,
            headers: { 'Content-Type': file.type }
          });
          if (!uploadResp.ok) {
            logger.error('upload:file:put_failed', { status: uploadResp.status, statusText: uploadResp.statusText });
            throw new Error(`Upload failed: ${uploadResp.statusText}`);
          }

          await fileService.confirmFileUpload(presigned.data.presignedFileId);
          logger.info('upload:file:confirmed', { fileId: presigned.data.presignedFileId });
          uploadedFileIds.push(presigned.data.presignedFileId);
        }
      }

      const request: PostCreateRequest = {
        body: formData.body.trim(),
        subtitle: formData.subtitle.trim() || undefined,
        visibility,
        targetId,
        fileIds: uploadedFileIds.length > 0 ? uploadedFileIds : undefined
      };
      logger.debug('createPost:request', request);
      await createPost(request);
      logger.info('createPost:success');

      setFormData({ body: '', subtitle: '' });
      setFiles([]);
      setFileErrors([]);

      onSuccess?.('Post created successfully!');
    } catch (error: any) {
      const serverMsg = error?.response?.data?.message || error?.response?.data?.error || error?.message;
      logger.error('submit:error', {
        message: error?.message,
        status: error?.response?.status,
        server: serverMsg,
      });
      onError?.(serverMsg || 'Failed to create post');
    }
  };


  // Unified file handler
  const handleFiles = (newFiles: File[]) => {
    const { validFiles, errors } = processFiles(newFiles);

    // Check if adding these files would exceed max limit
    const currentFileCount = files.length;
    const totalFiles = currentFileCount + validFiles.length;

    if (totalFiles > FILE_UPLOAD_CONFIG.MAX_FILES) {
      const allowedFiles = validFiles.slice(0, FILE_UPLOAD_CONFIG.MAX_FILES - currentFileCount);
      setFiles(prev => [...prev, ...allowedFiles]);
      setFileErrors(prev => [
        ...prev,
        ...errors,
        `Only ${FILE_UPLOAD_CONFIG.MAX_FILES} files are allowed. Some files were not added.`
      ]);
    } else {
      setFiles(prev => [...prev, ...validFiles]);
      setFileErrors(prev => [...prev, ...errors]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    // Clear errors when removing files
    setFileErrors([]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileInputClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = FILE_UPLOAD_CONFIG.ACCEPTED_TYPES_STRING;
    input.onchange = (e) => {
      const newFiles = Array.from((e.target as HTMLInputElement).files || []);
      if (newFiles.length > 0) {
        handleFiles(newFiles);
      }
    };
    input.click();
  };

  const handleTextareaFocus = () => {
    setIsExpanded(true);
  };

  const handleTextareaChange = (value: string) => {
    setFormData(prev => ({ ...prev, body: value }));
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    const newValue = formData.body + emoji;
    setFormData(prev => ({ ...prev, body: newValue }));
    // Focus back to textarea
    if (textareaRef.current) {
      textareaRef.current.focus();
      // Move cursor to end
      setTimeout(() => {
        if (textareaRef.current) {
          const len = textareaRef.current.value.length;
          textareaRef.current.setSelectionRange(len, len);
        }
      }, 0);
    }
  };

  // (removed unused uploadPostFiles helper)

  const getPrivacyIcon = () => {
    switch (selectedPrivacy) {
      case 'PUBLIC':
        return <Globe className="w-4 h-4" />;
      case 'FRIENDS':
        return <Users className="w-4 h-4" />;
      case 'PRIVATE':
        return <Lock className="w-4 h-4" />;
      default:
        return <Globe className="w-4 h-4" />;
    }
  };

  const getPrivacyLabel = () => {
    switch (selectedPrivacy) {
      case 'PUBLIC':
        return 'Public';
      case 'FRIENDS':
        return 'Friends';
      case 'PRIVATE':
        return 'Only me';
      default:
        return 'Public';
    }
  };

  const dynamicPlaceholder = placeholder || `Share something or post a photo, ${user?.fullName?.split(' ')[0] || 'you'}...`;

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}>
      {/* Header with Avatar */}
      <div className="p-4">
        <div className="flex items-center gap-3">
          {user && (
            <UserAvatar
              user={user}
              size="md"
              clickable={false}
              showOnlineStatus={false}
            />
          )}
          <div className="flex-1">
            <button
              type="button"
              onClick={handleTextareaFocus}
              className={`w-full text-left px-4 py-2.5 rounded-full border transition-all duration-200 ${isExpanded
                ? 'border-purple-300 dark:border-purple-600 bg-white dark:bg-gray-800'
                : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              aria-label="Open post editor"
            >
              <span className={`${isExpanded ? 'hidden' : 'text-sm text-gray-500 dark:text-gray-400'}`}>
                {dynamicPlaceholder}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Form */}
      {isExpanded && (
        <form onSubmit={handleSubmit}>
          {/* Integrated Text and File Upload Area */}
          <div
            className={`p-4 transition-all relative ${isDragOver
              ? 'bg-purple-50 dark:bg-purple-900/10'
              : ''
              }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={formData.body}
              onChange={(e) => handleTextareaChange(e.target.value)}
              placeholder={dynamicPlaceholder}
              className="w-full text-base resize-none border-0 outline-none placeholder-gray-400 dark:placeholder-gray-500 min-h-[100px] bg-transparent text-gray-900 dark:text-gray-100"
              style={{ lineHeight: '1.5' }}
              maxLength={1000}
              autoFocus
            />

            {/* Drag and Drop Hint */}
            {files.length === 0 && !formData.body && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center text-gray-400 dark:text-gray-500">
                  <Camera className="w-6 h-6 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">Drag photos here or use the button below</p>
                </div>
              </div>
            )}
          </div>



          {/* File Previews */}
          {files.length > 0 && (
            <div className="px-4 pb-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {files.map((file, index) => (
                  <div key={index} className="relative group">
                    {file.type.startsWith('image/') ? (
                      <div className="relative aspect-square">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/70 rounded-full flex items-center justify-center hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-3.5 h-3.5 text-white" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                        <FileText className="w-6 h-6 text-purple-500 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {(file.size / 1024 / 1024).toFixed(1)} MB
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full flex-shrink-0"
                        >
                          <X className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* File Errors */}
          {fileErrors.length > 0 && (
            <div className="mx-4 mb-3 p-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <div className="flex items-start gap-2">
                <X className="w-4 h-4 text-red-500 dark:text-red-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-red-800 dark:text-red-300 mb-1">Upload errors:</p>
                  <ul className="text-xs text-red-700 dark:text-red-400 space-y-0.5">
                    {fileErrors.map((error, index) => (
                      <li key={index} className="truncate">• {error}</li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setFileErrors([])}
                  className="text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 flex-shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Footer with Actions */}
          <div className="px-4 py-3">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleFileInputClick}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors group"
                  title="Photo/Video"
                >
                  <Camera className="w-5 h-5 text-green-500 group-hover:text-green-600" />
                </button>
                <EmojiPicker onEmojiSelect={handleEmojiSelect} className="" />
                <button
                  type="button"
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors group"
                  title="Tag people"
                >
                  <Users className="w-5 h-5 text-blue-500 group-hover:text-blue-600" />
                </button>
                <button
                  type="button"
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors group"
                  title="Check in"
                >
                  <MapPin className="w-5 h-5 text-red-500 group-hover:text-red-600" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  title="Privacy"
                >
                  {getPrivacyIcon()}
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{getPrivacyLabel()}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    disabled={isLoading}
                    className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                )}
                <span className={`text-xs ${formData.body.length > 900 ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'}`}>
                  {formData.body.length}/1000
                </span>
              </div>

              <button
                type="submit"
                disabled={isLoading || (!formData.body.trim() && files.length === 0)}
                className={`px-6 py-2 rounded-lg font-semibold text-sm transition-all duration-200 ${(formData.body.trim() || files.length > 0)
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-sm hover:shadow-md'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                  }`}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Posting...</span>
                  </div>
                ) : (
                  files.length > 0 && !formData.body.trim() ? 'Post photo' : 'Post'
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

