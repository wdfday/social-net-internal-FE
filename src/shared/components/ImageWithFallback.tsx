import React, { useState, useRef } from 'react';

interface ImageWithFallbackProps {
  src?: string | null;
  alt: string;
  filename?: string;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLImageElement>) => void;
  fallbackSrc?: string;
  showDebugInfo?: boolean;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  filename,
  className = "",
  onClick,
  fallbackSrc = '/placeholder-image.jpg',
  showDebugInfo = false
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState<string>('');
  const imgRef = useRef<HTMLImageElement>(null);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    console.error('Image load error:', {
      src,
      alt,
      filename,
      error: e
    });
    
    setHasError(true);
    setIsLoading(false);
    setDebugInfo(`Failed to load: ${src || 'No URL'}`);
  };

  const handleLoad = () => {
    setIsLoading(false);
    setHasError(false);
    setDebugInfo('Loaded successfully');
  };

  // If no src provided, show placeholder immediately
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 ${className}`}>
        <div className="text-center p-4">
          <svg className="w-8 h-8 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-xs text-gray-500">Không có photo</p>
          {filename && (
            <p className="text-xs text-gray-400 mt-1 truncate">{filename}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Loading state */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-xs text-gray-500">Loading...</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {hasError && !isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
          <div className="text-center p-4">
            <svg className="w-8 h-8 mx-auto text-red-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.732 15.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p className="text-xs text-red-500 mb-1">Lỗi tải photo</p>
            {filename && (
              <p className="text-xs text-gray-400 truncate max-w-24">{filename}</p>
            )}
            {showDebugInfo && (
              <p className="text-xs text-gray-400 mt-1 break-all max-w-32">{debugInfo}</p>
            )}
          </div>
        </div>
      )}

      {/* Actual image */}
      <img
        ref={imgRef}
        src={hasError ? fallbackSrc : src}
        alt={alt}
        className={`${className} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
        onError={handleError}
        onLoad={handleLoad}
        onClick={onClick}
        style={{
          display: hasError && !fallbackSrc ? 'none' : 'block'
        }}
      />

      {/* Debug overlay (only in development) */}
      {showDebugInfo && import.meta.env.DEV && (
        <div className="absolute top-0 left-0 bg-black bg-opacity-75 text-white text-xs p-1 max-w-32 break-all">
          <div>URL: {src}</div>
          <div>Status: {isLoading ? 'Loading' : hasError ? 'Error' : 'OK'}</div>
          {filename && <div>File: {filename}</div>}
        </div>
      )}
    </div>
  );
}; 