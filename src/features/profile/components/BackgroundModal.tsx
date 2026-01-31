import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ImageCropper } from '../../../shared';
import { X, Plus, Upload, Loader2 } from 'lucide-react';

interface BackgroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  title?: string;
  targetType: string;
  targetId: string | number;
  targetName: string;
  onBackgroundUpdate?: () => Promise<void>; // Optional callback for refreshing data
}

export const BackgroundModal: React.FC<BackgroundModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onError,
  title,
  targetType,
  targetId,
  targetName,
  onBackgroundUpdate
}) => {
  const { t } = useTranslation();
  
  // States
  const [background, setBackground] = useState<string>('');
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [postBody, setPostBody] = useState<string>('');
  const [cropperFile, setCropperFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        onError(t('file.invalidFileType'));
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        onError(t('file.fileTooLarge'));
        return;
      }

      setCropperFile(file);
    }
  };

  const handleCropComplete = (croppedFile: File) => {
    const url = URL.createObjectURL(croppedFile);


    setBackground(url);
    setBackgroundFile(croppedFile);
    setPostBody('');
    setCropperFile(null);
  };

  const handleCropCancel = () => {
    setCropperFile(null);
  };

  const getSuccessMessage = () => {
    switch (targetType) {
      case 'PROJECT':
        return t('project.coverPhotoUpdated');
      case 'GLOBAL':
        return t('profile.coverPhotoUpdated');
      default:
        return t('profile.coverPhotoUpdated');
    }
  };

  const handleUpdate = async () => {
    if (!backgroundFile) return;

    setIsUpdating(true);
    try {
      // Step 1: Upload file to S3 and get presigned data
      const { fileService } = await import('../../../services');

      const fileRequest = {
        name: backgroundFile.name,
        type: backgroundFile.type,
        size: backgroundFile.size,
        targetId: String(targetId),
        fileTargetType: 'USER' as const
      };

      const presignedResponse = await fileService.getPresignedUploadUrl(fileRequest);
      if (!presignedResponse.data) {
        throw new Error('No presigned URL returned from server');
      }

      // Upload to S3
      const uploadResponse = await fetch(presignedResponse.data.url, {
        method: 'PUT',
        body: backgroundFile,
        headers: {
          'Content-Type': backgroundFile.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed: ${uploadResponse.status} ${uploadResponse.statusText}`);
      }

      // Confirm upload
      await fileService.confirmFileUpload(presignedResponse.data.presignedFileId);

      const fileId = presignedResponse.data.presignedFileId;
      if (!fileId) {
        throw new Error('No file ID returned from file upload');
      }

      // Step 2: Update cover photo/background with fileId and body
      if (targetType === 'USER' || targetType === 'GLOBAL') {
        const { userService } = await import('../../users/services/user.service');
        await userService.updateMyCoverPhoto(fileId, postBody);
      } else if (targetType === 'PROJECT') {
        const { projectService } = await import('../../projects/services/project.service');
        await projectService.updateProjectBackground(String(targetId), fileId, postBody);
      }

      // Step 3: Refresh data if callback provided
      if (onBackgroundUpdate) {
        await onBackgroundUpdate();
      }

      handleClose();
      onSuccess(getSuccessMessage());
    } catch (error: any) {
      console.error('Failed to update background:', error);
      const errorMessage = error.response?.data?.message || error.message || t('error.unableToSave');
      onError(errorMessage);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClose = () => {
    setBackground('');
    setBackgroundFile(null);
    setPostBody('');
    setCropperFile(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-800 dark:via-gray-850 dark:to-gray-800 rounded-3xl p-0 max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-300">
        {/* Decorative gradient bar */}
        <div className="h-1.5 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500" />
        
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
            {title || t('profile.chooseCoverPhoto')}
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-xl hover:scale-110 active:scale-95"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-5rem)]">
          {/* Show ImageCropper if file is selected for cropping */}
          {cropperFile ? (
            <div className="animate-in slide-in-from-top duration-300">
              <ImageCropper
                imageFile={cropperFile}
                aspectRatio={16 / 9}
                onCropComplete={handleCropComplete}
                onCancel={handleCropCancel}
                cropType="background"
              />
            </div>
          ) : (
            <>
              <div className="mb-6">
                <textarea
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  placeholder={t('profile.description')}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-800 dark:text-white resize-none transition-all duration-200 hover:border-purple-300 dark:hover:border-purple-600"
                  rows={3}
                  maxLength={500}
                />
                <div className="text-right text-sm font-medium text-gray-500 dark:text-gray-400 mt-2">
                  {postBody.length}/500
                </div>
              </div>

              {background && (
                <div className="text-center mb-6 animate-in zoom-in-95 duration-300">
                  <div className="relative group">
                    <div className="w-full h-56 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 border-4 border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden shadow-lg group-hover:shadow-2xl transition-all duration-300">
                      <img src={background} alt="Preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="absolute inset-0 border-2 border-purple-500 dark:border-purple-400 border-dashed rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </div>
                </div>
              )}

              {!background && (
                <div className="text-center mb-6">
                  <div className="w-full h-56 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border-4 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl flex items-center justify-center hover:border-purple-400 dark:hover:border-purple-500 transition-all duration-300 hover:scale-[1.02]">
                    <div className="text-center">
                      <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-2xl flex items-center justify-center">
                        <Plus className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-base font-semibold">{t('profile.addCoverPhoto')}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="text-center mb-6">
                <label className="cursor-pointer inline-block">
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  <span className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold px-6 py-3 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95">
                    <Upload className="w-5 h-5" />
                    <span>{background ? t('profile.changePhoto') : t('profile.choosePhoto')}</span>
                  </span>
                </label>
              </div>

              {background && (
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={handleClose}
                    className="px-5 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all duration-200 font-semibold hover:scale-105 active:scale-95"
                    disabled={isUpdating}
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    onClick={handleUpdate}
                    disabled={isUpdating}
                    className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 font-bold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                  >
                    {isUpdating && (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    )}
                    <span>{isUpdating ? t('common.loading') : t('common.update')}</span>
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