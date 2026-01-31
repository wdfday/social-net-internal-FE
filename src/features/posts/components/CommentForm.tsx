import React, { useState } from 'react';
import { useCommentStore, usePostStore } from '../stores';
import type { CommentCreateRequest } from '../types';
import { FileUpload, UserAvatar } from '../../../shared';
import { useProfileStore } from '../../profile';
import { Send, Image, X } from 'lucide-react';
import { fileService } from '../../../services/file.service';
import type { FileCreateRequest } from '../../../shared';

interface CommentFormProps {
  postId: string;
  parentId?: string; // For nested comments
  placeholder?: string;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
  onCancel?: () => void;
  className?: string;
}

export const CommentForm: React.FC<CommentFormProps> = ({
  postId,
  parentId,
  placeholder = "Write a comment or post a photo...",
  onSuccess,
  onError,
  onCancel,
  className = ""
}) => {
  const { createComment, isLoading } = useCommentStore();
  const { posts, currentPost } = usePostStore();
  const { user } = useProfileStore();

  const [body, setBody] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [showFileUpload, setShowFileUpload] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Allow submission if either body has content or files are attached
    const hasContent = body.trim() || files.length > 0;
    if (!hasContent) {
      onError?.('Comment must have either content or files');
      return;
    }

    try {
      // Upload files first (if any) to obtain fileIds
      let uploadedFileIds: string[] = [];
      if (files.length > 0) {
        uploadedFileIds = await uploadCommentFiles(files);
      }

      const request: CommentCreateRequest = {
        body: body.trim() || undefined, // Only include body if it has content
        postId,
        parentId,
        fileIds: uploadedFileIds.length > 0 ? uploadedFileIds : undefined
      };

      await createComment(request);

      setBody('');
      setFiles([]);
      setShowFileUpload(false);

      onSuccess?.('Comment added successfully!');
    } catch (error: any) {
      onError?.(error.message || 'Failed to create comment');
    }
  };

  const handleFileChange = (newFiles: File[]) => {
    setFiles(newFiles);
  };

  const handleRemoveFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadCommentFiles = async (filesToUpload: File[]): Promise<string[]> => {
    // Find parent post to get target info
    const post = posts.find(p => p.id === postId) || (currentPost && currentPost.id === postId ? currentPost : null);
    if (!post) {
      throw new Error('Parent post not found');
    }

    // Get current user ID for target mapping
    const currentUserId = user?.id;
    if (!currentUserId) {
      throw new Error('User not authenticated');
    }

    const uploadedFileIds: string[] = [];
    for (const file of filesToUpload) {
      const createReq: FileCreateRequest = {
        name: file.name,
        type: file.type,
        size: file.size,
        // Comments inherit mapping from parent post target
        targetId: post.targetId || currentUserId,
        fileTargetType: 'PROJECT'
      };
      const presigned = await fileService.getPresignedUploadUrl(createReq);
      if (!presigned.data) throw new Error('Failed to get presigned URL');

      const uploadResp = await fetch(presigned.data.url, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type }
      });
      if (!uploadResp.ok) throw new Error(`Upload failed: ${uploadResp.statusText}`);

      await fileService.confirmFileUpload(presigned.data.presignedFileId);
      uploadedFileIds.push(presigned.data.presignedFileId);
    }

    return uploadedFileIds;
  };

  return (
    <form onSubmit={handleSubmit} className={`${className}`}>
      <div className="flex items-start gap-3">
        {/* Avatar */}
        {user ? (
          <UserAvatar
            user={user}
            size="sm"
            clickable={false}
            showOnlineStatus={false}
          />
        ) : (
          <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 rounded-full flex-shrink-0"></div>
        )}

        {/* Input Container */}
        <div className="flex-1 flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-2 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          {/* Text Input */}
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={placeholder}
            maxLength={500}
            className="flex-1 bg-transparent border-none outline-none text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
            disabled={isLoading}
          />

          {/* Image Button */}
          <button
            type="button"
            onClick={() => setShowFileUpload(!showFileUpload)}
            className={`p-1.5 rounded-full transition-colors ${
              showFileUpload || files.length > 0
                ? 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30'
                : 'text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            title="Add image"
          >
            <Image className="w-4 h-4" />
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={isLoading || (!body.trim() && files.length === 0)}
            className="p-1.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            title="Send"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* File Upload Section */}
      {showFileUpload && (
        <div className="ml-11 mt-2 space-y-2">
          <FileUpload
            onFilesChange={handleFileChange}
            acceptedTypes={['image/*', 'application/pdf', 'text/*']}
            maxFiles={3}
            maxSizePerFile={10 * 1024 * 1024}
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-3"
          />

          {files.length > 0 && (
            <div className="space-y-1.5">
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded-lg text-xs">
                  <span className="text-gray-700 dark:text-gray-300 truncate flex-1 mr-2">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(index)}
                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Cancel button for replies */}
      {onCancel && (
        <div className="ml-11 mt-2">
          <button
            type="button"
            onClick={onCancel}
            className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Cancel
          </button>
        </div>
      )}
    </form>
  );
};

