import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fileService } from '../../../services';
import { Loading } from '../../../shared';
import { FilePreviewModal } from '../../../shared/components';
import type { FileResponse } from '../../../shared/types';

interface UserPhotosProps {
  userId: string;
  userName: string;
  isOwnProfile?: boolean;
}

export const UserPhotos: React.FC<UserPhotosProps> = ({
  userId,
  userName,
  isOwnProfile = false
}) => {
  const { t } = useTranslation();
  const [allPhotos, setAllPhotos] = useState<FileResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState(0);

  useEffect(() => {
    const fetchUserPhotos = async () => {
      if (!userId) return;

      try {
        setIsLoading(true);
        setError(null);

        const response = await fileService.getFilesByTargetId(userId, 0, 1000);

        if (response.code === 200 && response.data?.content) {
          // Filter only image files
          const imageFiles = response.data.content.filter(file => {
            const extension = file.name.split('.').pop()?.toLowerCase();
            return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(extension || '');
          });
          setAllPhotos(imageFiles);
        } else {
          setAllPhotos([]);
        }
      } catch (err: any) {
        console.error('Failed to fetch user photos:', err);
        setError(err.message || 'Failed to load photos');
        setAllPhotos([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserPhotos();
  }, [userId]);

  const handlePhotoClick = (index: number) => {
    setPreviewPhotoIndex(index);
    setPreviewModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Loading
          size="md"
          text={t('common.loading')}
          className="py-8"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">{t('error.errorLoadingData')}</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {t('error.tryAgain')}
          </button>
        </div>
      </div>
    );
  }

  if (allPhotos.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            {isOwnProfile ? t('profile.noPhotos') : t('profile.noPhotos')}
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            {isOwnProfile
              ? t('profile.shareFirstPhoto')
              : t('profile.shareFirstPhoto')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Photos header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {isOwnProfile ? t('profile.myPhotos') : t('profile.photoOf', { name: userName })}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {allPhotos.length} {t('profile.photo', { count: allPhotos.length })}
          </p>
        </div>
      </div>

      {/* Photos grid */}
      <div className="grid grid-cols-3 gap-4">
        {allPhotos.map((photo, index) => (
          <div
            key={`${photo.id}-${index}`}
            className="relative group aspect-square overflow-hidden rounded-lg bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500 cursor-pointer hover:shadow-lg transition-all duration-300"
            onClick={() => handlePhotoClick(index)}
          >
            <img
              src={photo.url}
              alt={photo.name}
              className="w-full h-full object-cover rounded-lg"
              style={{
                objectFit: 'cover',
                display: 'block'
              }}
              onError={(e) => {
                console.error('Image load error:', photo.url, photo);
                // Show a simple placeholder
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.innerHTML = `
                  <div class="w-full h-full flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg">
                    <svg class="w-8 h-8 text-gray-400 dark:text-gray-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                    <span class="text-xs text-gray-500 dark:text-gray-400">${t('profile.cannotLoadPhoto')}</span>
                  </div>
                `;
              }}
            />

            {/* Hover overlay - only display on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
              <div className="w-full p-2 text-white text-xs truncate">
                {photo.name}
              </div>
            </div>

            {/* Zoom icon - only display on hover */}
            <div className="absolute top-2 right-2 bg-white/90 dark:bg-gray-800/90 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <svg className="w-3 h-3 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* File Preview Modal */}
      <FilePreviewModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        files={allPhotos}
        initialIndex={previewPhotoIndex}
      />
    </div>
  );
};
