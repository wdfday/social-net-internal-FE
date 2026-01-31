import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { createLogger } from '../../utils/logger';

export interface ToastProps {
  id?: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  showIcon?: boolean;
  showClose?: boolean;
  onClose?: () => void;
  className?: string;
}

export interface ToastContainerProps {
  toasts: ToastProps[];
  onRemoveToast: (id: string) => void;
  position?: ToastProps['position'];
}

export const Toast: React.FC<ToastProps & { onRemove?: () => void }> = ({
  message,
  type = 'info',
  duration = 5000,
  showIcon = true,
  showClose = true,
  onClose,
  onRemove,
  className = ''
}) => {
  const logger = createLogger({ namespace: 'Toast' });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    logger.debug('mount', { type, duration, hasClose: showClose });
    setIsVisible(true);
    
    if (duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);
      
      return () => clearTimeout(timer);
    }
    return () => {
      logger.debug('unmount');
    };
  }, [duration]);

  const handleClose = () => {
    logger.info('close clicked');
    setIsVisible(false);
    setTimeout(() => {
      try { onClose?.(); } catch (e) { logger.warn('onClose error', e); }
      try { onRemove?.(); logger.debug('removed'); } catch (e) { logger.error('onRemove error', e); }
    }, 300);
  };

  const typeConfig = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      iconColor: 'text-green-500',
      textColor: 'text-green-800'
    },
    error: {
      icon: AlertCircle,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      iconColor: 'text-red-500',
      textColor: 'text-red-800'
    },
    warning: {
      icon: AlertTriangle,
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      iconColor: 'text-yellow-500',
      textColor: 'text-yellow-800'
    },
    info: {
      icon: Info,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      iconColor: 'text-blue-500',
      textColor: 'text-blue-800'
    }
  };

  const config = typeConfig[type];
  const IconComponent = config.icon;

  return (
    <div
      className={`
        transform transition-all duration-300 ease-in-out pointer-events-auto
        ${isVisible ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-full opacity-0 scale-95'}
        ${config.bgColor} ${config.borderColor} border rounded-lg shadow-lg p-4 max-w-sm w-full
        ${className}
      `}
    >
      <div className="flex items-start space-x-3">
        {showIcon && (
          <div className="flex-shrink-0">
            <IconComponent className={`w-5 h-5 ${config.iconColor}`} />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${config.textColor}`}>
            {message}
          </p>
        </div>

        {showClose && (
          <button
            onClick={handleClose}
            className="flex-shrink-0 ml-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Progress bar */}
      {duration > 0 && (
        <div className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className={`h-full ${type === 'success' ? 'bg-green-500' : 
                              type === 'error' ? 'bg-red-500' : 
                              type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'} 
                      rounded-full transition-all ease-linear`}
            style={{ 
              width: '100%',
              animation: `toast-progress ${duration}ms linear forwards`,
            }}
          />
        </div>
      )}
    </div>
  );
};

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onRemoveToast,
  position = 'top-right'
}) => {
  const logger = createLogger({ namespace: 'ToastContainer' });
  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2'
  };

  useEffect(() => {
    logger.debug('render', { count: toasts.length, ids: toasts.map(t => t.id) });
  }, [toasts]);

  if (toasts.length === 0) return null;

  return (
    <>
      <style dangerouslySetInnerHTML={{ 
        __html: `
          @keyframes toast-progress {
            from { width: 100%; }
            to { width: 0%; }
          }
        `
      }} />
      <div className={`fixed ${positionClasses[position]} z-[99999] space-y-2 pointer-events-none`}>
        {toasts.map((toast, index) => (
          <Toast
            key={toast.id || index}
            {...toast}
            onRemove={() => {
              logger.debug('request remove', { id: toast.id || index.toString() });
              onRemoveToast(toast.id || index.toString());
            }}
          />
        ))}
      </div>
    </>
  );
};

