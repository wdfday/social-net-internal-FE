import React, { useState } from 'react';
import type { FileResponse } from '../types';
import { FilePreviewModal } from './FilePreviewModal';

interface FileGalleryProps {
  files: FileResponse[];
  showFileCount?: boolean;
  maxDisplayFiles?: number;
  compact?: boolean;
  className?: string;
}

export const FileGallery: React.FC<FileGalleryProps> = ({
  files,
  showFileCount = true,
  maxDisplayFiles = 3,
  compact = false,
  className = ""
}) => {
  const [showAllFiles, setShowAllFiles] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewFileIndex, setPreviewFileIndex] = useState(0);

  const isImage = (file: FileResponse) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '');
  };

  const getFileIcon = (file: FileResponse) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
      return '🖼️';
    } else if (['pdf'].includes(extension || '')) {
      return '📄';
    } else if (['doc', 'docx'].includes(extension || '')) {
      return '📝';
    } else if (['xls', 'xlsx'].includes(extension || '')) {
      return '📊';
    } else if (['zip', 'rar'].includes(extension || '')) {
      return '📦';
    }
    return '📁';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const displayFiles = showAllFiles ? files : files.slice(0, maxDisplayFiles);
  const hasMoreFiles = files.length > maxDisplayFiles;
  const imageFiles = displayFiles.filter(isImage);
  const nonImageFiles = displayFiles.filter(file => !isImage(file));

  if (files.length === 0) return null;

  return (
    <div className={`space-y-3 ${className}`}>
      {/* File count header */}
      {showFileCount && (
        <div className="flex items-center space-x-2 text-sm font-medium text-gray-700">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L9 7.414V15a1 1 0 11-2 0V7.414L5.707 8.707a1 1 0 01-1.414-1.414z" clipRule="evenodd" />
          </svg>
          <span>{files.length} tệp đính kèm</span>
        </div>
      )}

      {/* Images section */}
      {imageFiles.length > 0 && (
        <div>
          {!compact && (
            <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <span className="text-lg">🖼️</span>
              <span>Hình ảnh ({imageFiles.length})</span>
            </div>
          )}
          
          <div 
            className={`grid gap-3 ${
              imageFiles.length === 1 
                ? 'grid-cols-1 max-w-2xl' 
                : imageFiles.length === 2
                ? 'grid-cols-2'
                : imageFiles.length === 3
                ? 'grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
            }`}
          >
            {imageFiles.map((file) => (
              <div 
                key={file.id} 
                className="relative group rounded-2xl cursor-pointer overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 shadow-md hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] border-2 border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600"
                style={{
                  aspectRatio: imageFiles.length === 1 ? '16/9' : '1/1',
                  minHeight: imageFiles.length === 1 ? '300px' : '200px'
                }}
                onClick={() => {
                  const fileIndex = displayFiles.findIndex(f => f.id === file.id);
                  setPreviewFileIndex(fileIndex);
                  setPreviewModalOpen(true);
                }}
              >
                <img
                  src={file.url}
                  alt={file.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  loading="lazy"
                  onError={(e) => {
                    console.error('Image load error:', file.url, file);
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.innerHTML = `
                      <div class="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800">
                        <svg class="w-16 h-16 text-gray-400 dark:text-gray-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                        </svg>
                        <span class="text-sm font-medium text-gray-500 dark:text-gray-400">Không thể tải hình ảnh</span>
                      </div>
                    `;
                  }}
                />
                
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* File name */}
                <div className="absolute bottom-0 left-0 right-0 p-3 text-white text-sm font-medium truncate opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {file.name}
                </div>
                
                {/* Zoom icon */}
                <div className="absolute top-3 right-3 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-xl p-2 opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg hover:scale-110">
                  <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Non-image files section */}
      {nonImageFiles.length > 0 && (
        <div className={imageFiles.length > 0 ? 'mt-4' : ''}>
          {!compact && (
            <div className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <span className="text-lg">📎</span>
              <span>Tệp đính kèm ({nonImageFiles.length})</span>
            </div>
          )}
          
          <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
            {nonImageFiles.map((file) => (
              <div
                key={file.id}
                className="flex items-center p-4 bg-gradient-to-r from-white to-gray-50 dark:from-gray-800 dark:to-gray-850 rounded-xl hover:from-purple-50 hover:to-blue-50 dark:hover:from-purple-900/20 dark:hover:to-blue-900/20 transition-all duration-300 cursor-pointer group border-2 border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-lg file-preview-item"
                onClick={() => {
                  const fileIndex = displayFiles.findIndex(f => f.id === file.id);
                  setPreviewFileIndex(fileIndex);
                  setPreviewModalOpen(true);
                }}
              >
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <div className={`flex-shrink-0 ${compact ? 'w-10 h-10' : 'w-12 h-12'} bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-xl shadow-sm flex items-center justify-center ${compact ? 'text-lg' : 'text-2xl'} group-hover:shadow-md transition-all duration-300 group-hover:scale-110 border border-purple-200 dark:border-purple-700 file-icon`}>
                    {getFileIcon(file)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`font-bold text-gray-900 dark:text-white truncate group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors ${compact ? 'text-sm' : 'text-base'}`}>
                      {file.name}
                    </p>
                    <p className={`text-gray-600 dark:text-gray-400 font-medium ${compact ? 'text-xs' : 'text-sm'} mt-0.5`}>
                      {formatFileSize(file.size || 0)}
                    </p>
                  </div>
                </div>
                
                <div className="flex-shrink-0 ml-3">
                  <div className="bg-purple-100 dark:bg-purple-900/30 group-hover:bg-purple-200 dark:group-hover:bg-purple-900/50 rounded-lg p-2 transition-all duration-300 group-hover:scale-110">
                    <svg className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} text-purple-600 dark:text-purple-400`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Show more/less buttons */}
      {hasMoreFiles && (
        <div className="text-center pt-2">
          {!showAllFiles ? (
            <button
              onClick={() => setShowAllFiles(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 hover:from-purple-200 hover:to-blue-200 dark:hover:from-purple-900/40 dark:hover:to-blue-900/40 text-purple-700 dark:text-purple-300 text-sm font-bold rounded-xl transition-all duration-300 hover:shadow-lg border-2 border-purple-200 dark:border-purple-700 hover:border-purple-300 dark:hover:border-purple-600 hover:scale-105 active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
              <span>Xem thêm {files.length - maxDisplayFiles} tệp</span>
            </button>
          ) : (
            <button
              onClick={() => setShowAllFiles(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-600 dark:hover:to-gray-700 text-gray-700 dark:text-gray-300 text-sm font-bold rounded-xl transition-all duration-300 hover:shadow-lg border-2 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:scale-105 active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
              </svg>
              <span>Thu gọn</span>
            </button>
          )}
        </div>
      )}

      {/* File Preview Modal */}
      <FilePreviewModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        files={displayFiles}
        initialIndex={previewFileIndex}
      />
    </div>
  );
}; 