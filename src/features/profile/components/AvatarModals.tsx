import React, { useState } from 'react';
import { ImageCropper } from '../../../shared';
import { X, Plus, Upload, Loader2 } from 'lucide-react';
import { useProfileStore } from '../stores';
import type { FileCreateRequest } from '../../../shared';
import { fileService } from '../../../services';

interface AvatarModalProps {
  showAvatarModal: boolean;
  onCloseAvatarModal: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export const AvatarModal: React.FC<AvatarModalProps> = ({
  showAvatarModal,
  onCloseAvatarModal,
  onSuccess,
  onError
}) => {
  const { user, fetchProfile } = useProfileStore();

  // States for avatar only
  const [avatar, setAvatar] = useState<string>('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const [avatarPostBody, setAvatarPostBody] = useState<string>('');
  const [avatarCropperFile, setAvatarCropperFile] = useState<File | null>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        onError('Please choose a valid image file!');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        onError('Image is too large. Please choose a photo under 10MB!');
        return;
      }

      setAvatarCropperFile(file);
    }
  };

  const handleAvatarCropComplete = (croppedFile: File) => {
    const url = URL.createObjectURL(croppedFile);


    setAvatar(url);
    setAvatarFile(croppedFile);
    setAvatarPostBody('');
    setAvatarCropperFile(null);
  };

  const handleAvatarCropCancel = () => {
    setAvatarCropperFile(null);
  };

  const uploadContentFiles = async (contentId: string, files: File[]) => {
    const uploadPromises = files.map(async (file) => {
      try {
        const fileRequest: FileCreateRequest = {
          name: file.name,
          type: file.type,
          size: file.size,
          targetId: contentId,
          fileTargetType: 'USER'
        };

        const presignedResponse = await fileService.getPresignedUploadUrl(fileRequest);
        if (!presignedResponse.data) {
          throw new Error('No presigned URL returned from server');
        }

        const response = await fetch(presignedResponse.data.url, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': file.type,
          },
        });

        if (!response.ok) {
          throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
        }

        try {
          await fileService.confirmFileUpload(presignedResponse.data.presignedFileId);

        } catch (confirmError) {
          console.error('Failed to confirm file upload:', file.name, confirmError);
          throw new Error(`File upload confirmation failed: ${confirmError}`);
        }

        return presignedResponse.data;
      } catch (error) {
        console.error(`Failed to upload file ${file.name}:`, error);
        throw error;
      }
    });

    return Promise.all(uploadPromises);
  };

  const handleUpdateAvatar = async () => {
    if (!user || !avatarFile) return;

    setIsUpdatingAvatar(true);
    try {
      // Step 1: Upload file to S3 and get presigned data
      const uploadResults = await uploadContentFiles(user.id, [avatarFile]);

      if (!uploadResults || uploadResults.length === 0) {
        throw new Error('Failed to upload avatar file');
      }

      const uploadedFile = uploadResults[0];
      const fileId = uploadedFile.presignedFileId;

      if (!fileId) {
        throw new Error('No file ID returned from file upload');
      }

      // Step 2: Update user avatar with fileId
      const { userService } = await import('../../users/services/user.service');
      await userService.updateMyAvatar(fileId);

      // Step 3: Refresh profile to show new avatar
      await fetchProfile();

      handleCloseAvatarModal();
      onSuccess('Avatar updated successfully!');
    } catch (error: any) {
      console.error('Failed to update avatar:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Unable to update avatar. Please try again!';
      onError(errorMessage);
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  const handleCloseAvatarModal = () => {
    setAvatar('');
    setAvatarFile(null);
    setAvatarPostBody('');
    setAvatarCropperFile(null);
    onCloseAvatarModal();
  };

  if (!showAvatarModal) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-800 dark:via-gray-850 dark:to-gray-800 rounded-3xl p-0 max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-300">
        {/* Decorative gradient bar */}
        <div className="h-1.5 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500" />
        
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 dark:from-pink-400 dark:to-purple-400 bg-clip-text text-transparent">
            Update photo avatar
          </h3>
          <button
            onClick={handleCloseAvatarModal}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-xl hover:scale-110 active:scale-95"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-5rem)]">
          {avatarCropperFile ? (
            <div className="animate-in slide-in-from-top duration-300">
              <ImageCropper
                imageFile={avatarCropperFile}
                aspectRatio={1}
                onCropComplete={handleAvatarCropComplete}
                onCancel={handleAvatarCropCancel}
                cropType="avatar"
              />
            </div>
          ) : (
            <>
              <div className="mb-6">
                <textarea
                  value={avatarPostBody}
                  onChange={(e) => setAvatarPostBody(e.target.value)}
                  placeholder="Description"
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 dark:bg-gray-800 dark:text-white resize-none transition-all duration-200 hover:border-pink-300 dark:hover:border-pink-600"
                  rows={3}
                  maxLength={500}
                />
                <div className="text-right text-sm font-medium text-gray-500 dark:text-gray-400 mt-2">
                  {avatarPostBody.length}/500
                </div>
              </div>

              {avatar && (
                <div className="text-center mb-6 animate-in zoom-in-95 duration-300">
                  <div className="relative inline-block group">
                    <div className="w-56 h-56 bg-gradient-to-br from-pink-100 to-purple-100 dark:from-pink-900/30 dark:to-purple-900/30 border-4 border-gray-200 dark:border-gray-700 rounded-full overflow-hidden shadow-xl group-hover:shadow-2xl transition-all duration-300 p-1">
                      <div className="w-full h-full rounded-full overflow-hidden">
                        <img src={avatar} alt="Preview" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                      </div>
                    </div>
                    <div className="absolute inset-0 border-2 border-pink-500 dark:border-pink-400 border-dashed rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full border-4 border-white dark:border-gray-800 shadow-lg flex items-center justify-center">
                      <span className="text-2xl">✓</span>
                    </div>
                  </div>
                </div>
              )}

              {!avatar && (
                <div className="text-center mb-6">
                  <div className="w-56 h-56 mx-auto bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border-4 border-dashed border-gray-300 dark:border-gray-600 rounded-full flex items-center justify-center hover:border-pink-400 dark:hover:border-pink-500 transition-all duration-300 hover:scale-105">
                    <div className="text-center">
                      <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-pink-100 to-purple-100 dark:from-pink-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center">
                        <Plus className="w-8 h-8 text-pink-600 dark:text-pink-400" />
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-base font-semibold">Thêm photo avatar</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="text-center mb-6">
                <label className="cursor-pointer inline-block">
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                  <span className="inline-flex items-center space-x-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-bold px-6 py-3 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95">
                    <Upload className="w-5 h-5" />
                    <span>{avatar ? 'Change photo' : 'Choose photo'}</span>
                  </span>
                </label>
              </div>

              {avatar && (
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={handleCloseAvatarModal}
                    className="px-5 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all duration-200 font-semibold hover:scale-105 active:scale-95"
                    disabled={isUpdatingAvatar}
                  >
                    Hủy
                  </button>
                  <button
                    onClick={handleUpdateAvatar}
                    disabled={isUpdatingAvatar}
                    className="px-5 py-2.5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 font-bold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                  >
                    {isUpdatingAvatar && (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    )}
                    <span>{isUpdatingAvatar ? 'Updating...' : 'Update'}</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}; 