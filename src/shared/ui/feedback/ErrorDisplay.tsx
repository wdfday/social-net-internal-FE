import React from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';

export interface ErrorDisplayProps {
  error: string | Error | null;
  title?: string;
  variant?: 'inline' | 'card' | 'banner' | 'toast';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  showRetry?: boolean;
  showClose?: boolean;
  onRetry?: () => void;
  onClose?: () => void;
  className?: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  title = 'An error occurred',
  variant = 'card',
  size = 'md',
  showIcon = true,
  showRetry = false,
  showClose = false,
  onRetry,
  onClose,
  className = ''
}) => {
  if (!error) return null;

  const errorMessage = typeof error === 'string' ? error : error.message || 'An unknown error occurred';

  const sizeClasses = {
    sm: {
      text: 'text-sm',
      icon: 'w-4 h-4',
      padding: 'p-2',
      space: 'space-y-1'
    },
    md: {
      text: 'text-base',
      icon: 'w-5 h-5',
      padding: 'p-3',
      space: 'space-y-2'
    },
    lg: {
      text: 'text-lg',
      icon: 'w-6 h-6',
      padding: 'p-4',
      space: 'space-y-3'
    }
  };

  const currentSize = sizeClasses[size];

  const renderContent = () => (
    <div className={`flex items-start ${currentSize.space} ${className}`}>
      {showIcon && (
        <AlertCircle className={`${currentSize.icon} text-red-500 flex-shrink-0 mt-0.5`} />
      )}
      
      <div className="flex-1 min-w-0">
        {title && (
          <h3 className={`font-semibold text-red-800 ${currentSize.text}`}>
            {title}
          </h3>
        )}
        <p className={`text-red-700 ${size === 'sm' ? 'text-xs' : currentSize.text}`}>
          {errorMessage}
        </p>
        
        {showRetry && onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center space-x-1 mt-2 text-sm text-red-600 hover:text-red-800 font-medium"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Thử lại</span>
          </button>
        )}
      </div>

      {showClose && onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 ml-2 text-red-400 hover:text-red-600 transition-colors"
        >
          <X className={currentSize.icon} />
        </button>
      )}
    </div>
  );

  switch (variant) {
    case 'inline':
      return (
        <div className={currentSize.padding}>
          {renderContent()}
        </div>
      );

    case 'card':
      return (
        <div className={`bg-red-50 border border-red-200 rounded-md ${currentSize.padding}`}>
          {renderContent()}
        </div>
      );

    case 'banner':
      return (
        <div className={`bg-red-50 border-l-4 border-red-400 ${currentSize.padding}`}>
          {renderContent()}
        </div>
      );

    case 'toast':
      return (
        <div className={`bg-white border border-red-200 rounded-lg shadow-lg ${currentSize.padding} max-w-sm`}>
          {renderContent()}
        </div>
      );

    default:
      return (
        <div className={`bg-red-50 border border-red-200 rounded-md ${currentSize.padding}`}>
          {renderContent()}
        </div>
      );
  }
};

