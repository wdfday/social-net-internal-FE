import React, { useState, useEffect } from 'react';
import { BaseModal } from '../ui';
import type { FileResponse } from '../types';
import { 
  X, 
  Download, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight,
  FileText,
  Image as ImageIcon,
  File,
  ExternalLink
} from 'lucide-react';

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: FileResponse[];
  initialIndex?: number;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  isOpen,
  onClose,
  files,
  initialIndex = 0
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [pdfError, setPdfError] = useState(false);

  const currentFile = files[currentIndex];

  // Reset states when file changes
  useEffect(() => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  }, [currentIndex]);

  // Reset when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
    }
  }, [isOpen, initialIndex]);

  const isImage = (file: FileResponse) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension || '');
  };

  const isPdf = (file: FileResponse) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    return extension === 'pdf';
  };

  const isVideo = (file: FileResponse) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    return ['mp4', 'webm', 'ogg', 'mov'].includes(extension || '');
  };

  const getFileIcon = (file: FileResponse) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (isImage(file)) return <ImageIcon className="w-16 h-16" />;
    if (isPdf(file)) return <FileText className="w-16 h-16" />;
    if (isVideo(file)) return <File className="w-16 h-16" />;
    
    switch (extension) {
      case 'doc':
      case 'docx':
        return <FileText className="w-16 h-16 text-blue-600" />;
      case 'xls':
      case 'xlsx':
        return <FileText className="w-16 h-16 text-green-600" />;
      case 'zip':
      case 'rar':
        return <File className="w-16 h-16 text-orange-600" />;
      default:
        return <File className="w-16 h-16 text-gray-600" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handlePrevious = () => {
    setCurrentIndex(prev => prev > 0 ? prev - 1 : files.length - 1);
    setPdfError(false);
  };

  const handleNext = () => {
    setCurrentIndex(prev => prev < files.length - 1 ? prev + 1 : 0);
    setPdfError(false);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.5, 5));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev / 1.5, 0.1));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  };

  const handleDownload = () => {
    if (currentFile?.url) {
      const link = document.createElement('a');
      link.href = currentFile.url;
      link.download = currentFile.name;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isImage(currentFile) && zoom > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isOpen) return;
    
    switch (e.key) {
      case 'ArrowLeft':
        handlePrevious();
        break;
      case 'ArrowRight':
        handleNext();
        break;
      case 'Escape':
        onClose();
        break;
      case '+':
      case '=':
        handleZoomIn();
        break;
      case '-':
        handleZoomOut();
        break;
      case 'r':
      case 'R':
        handleRotate();
        break;
      case '0':
        handleReset();
        break;
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, currentIndex]);

  if (!isOpen || !currentFile) return null;

  const renderFileContent = () => {
    if (isImage(currentFile)) {
      return (
        <div 
          className="flex-1 flex items-center justify-center overflow-hidden bg-gray-900 relative cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <img
            src={currentFile.url}
            alt={currentFile.name}
            className="transition-transform duration-200"
            style={{
              width: zoom === 1 ? 'auto' : 'auto',
              height: zoom === 1 ? 'auto' : 'auto',
              maxWidth: zoom === 1 ? '800px' : 'none',
              maxHeight: zoom === 1 ? '650px' : 'none',
              objectFit: 'contain',
              transform: `scale(${zoom}) rotate(${rotation}deg) translate(${pan.x}px, ${pan.y}px)`,
              cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
            }}
            draggable={false}
          />
        </div>
      );
    }

    if (isPdf(currentFile)) {
      if (pdfError) {
        return (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center p-8">
              <div className="mb-4 text-gray-400">
                <FileText className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Không thể hiển thị PDF
              </h3>
              <p className="text-gray-600 mb-4">
                {currentFile.name}
              </p>
              <p className="text-sm text-gray-500 mb-6">
                File PDF không thể preview trực tiếp
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button
                  onClick={() => window.open(currentFile.url, '_blank')}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Mở trong tab mới
                </button>
              </div>
            </div>
          </div>
        );
      }

      return (
        <div className="absolute inset-0 bg-white">
          <iframe
            src={`${currentFile.url}#toolbar=1&navpanes=1&scrollbar=1&view=FitH`}
            className="w-full h-full border-0"
            title={currentFile.name}
            style={{ 
              width: '100%',
              height: '100%'
            }}
            onLoad={(e) => {
              // Check if iframe loaded successfully
              const iframe = e.target as HTMLIFrameElement;
              try {
                // If we can't access iframe content, it might be CORS blocked
                if (!iframe.contentDocument && !iframe.contentWindow) {
                  console.warn('PDF iframe may be blocked by CORS');
                }
              } catch (error) {
                console.warn('PDF iframe access restricted:', error);
              }
            }}
            onError={() => {
              console.error('PDF load error:', currentFile.url);
              setPdfError(true);
            }}
          />
        </div>
      );
    }

    if (isVideo(currentFile)) {
      return (
        <div className="flex-1 flex items-center justify-center bg-gray-900">
          <video
            src={currentFile.url}
            controls
            className="max-w-full max-h-full"
          >
            Trình duyệt không hỗ trợ video.
          </video>
        </div>
      );
    }

    // Default file preview
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <div className="mb-4 text-gray-400">
            {getFileIcon(currentFile)}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {currentFile.name}
          </h3>
          <p className="text-gray-600 mb-4">
            {formatFileSize(currentFile.size || 0)}
          </p>
          <p className="text-sm text-gray-500 mb-6">
            File này không thể preview trực tiếp
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
            <button
              onClick={() => window.open(currentFile.url, '_blank')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Mở trong tab mới
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Determine modal size based on file type
  const getModalSize = () => {
    if (currentFile && isVideo(currentFile)) {
      return "xl"; // Wider for videos
    }
    return "full"; // 80% screen for images, PDFs, and other files
  };

  return (
    <BaseModal isOpen={isOpen} onClose={onClose} size={getModalSize()}>
      <div className="flex flex-col h-[80vh] bg-black rounded-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-3 bg-black text-white border-b border-gray-700">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold truncate max-w-md">
              {currentFile.name}
            </h2>
            <span className="text-sm text-gray-400">
              {currentIndex + 1} / {files.length}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Image controls */}
            {isImage(currentFile) && (
              <>
                <button
                  onClick={handleZoomOut}
                  className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
                  title="Zoom out (-)"
                >
                  <ZoomOut className="w-5 h-5" />
                </button>
                <span className="text-sm text-gray-400 min-w-16 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={handleZoomIn}
                  className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
                  title="Zoom in (+)"
                >
                  <ZoomIn className="w-5 h-5" />
                </button>
                <button
                  onClick={handleRotate}
                  className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
                  title="Rotate (R)"
                >
                  <RotateCw className="w-5 h-5" />
                </button>
                <button
                  onClick={handleReset}
                  className="px-3 py-1 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
                  title="Reset (0)"
                >
                  Reset
                </button>
              </>
            )}
            
            <button
              onClick={handleDownload}
              className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </button>
            
            <button
              onClick={onClose}
              className="p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 relative overflow-hidden">
          {renderFileContent()}
          
          {/* Navigation arrows */}
          {files.length > 1 && (
            <>
              <button
                onClick={handlePrevious}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 transition-all"
                title="Previous (←)"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 transition-all"
                title="Next (→)"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>

        {/* Bottom info */}
        <div className="p-3 bg-gray-900 border-t border-gray-700">
          {/* File info */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-4 text-sm text-gray-300">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="font-medium">{currentFile.name.split('.').pop()?.toUpperCase()}</span>
              </div>
              <span className="text-gray-400">{formatFileSize(currentFile.size || 0)}</span>
              {currentFile.createdAt && (
                <span className="text-gray-400">
                  {new Date(currentFile.createdAt).toLocaleDateString('vi-VN')}
                </span>
              )}
            </div>
            
            <div className="text-xs text-gray-500">
              {currentIndex + 1} / {files.length}
            </div>
          </div>
          
          {/* Shortcuts */}
          <div className="flex items-center justify-center">
            <div className="text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-full">
              ← → (điều hướng) • +/- (zoom) • R (xoay) • Esc (đóng)
            </div>
          </div>
        </div>
      </div>
    </BaseModal>
  );
}; 