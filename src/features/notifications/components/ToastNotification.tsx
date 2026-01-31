import React, { useEffect, useState, useRef } from 'react';
import { useNotificationStore } from '../stores';
import type { NotificationResponse } from '../types';
import { Bell, X } from 'lucide-react';

interface ToastNotificationProps {
  className?: string;
}

interface ToastItem {
  id: string;
  notification: NotificationResponse;
  timestamp: number;
  timeoutId?: number; // Track timeout for cleanup
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({ className = '' }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const { newNotifications, clearNewNotifications } = useNotificationStore();
  const timeoutsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    // Process new notifications from store
    if (newNotifications.length > 0) {
      newNotifications.forEach(notification => {
        if (!notification.isRead) {
          const toastId = `toast-${notification.id}-${Date.now()}`;

          // Create toast first
          const newToast: ToastItem = {
            id: toastId,
            notification,
            timestamp: Date.now()
          };

          setToasts(prev => {
            // Avoid duplicate toasts for the same notification
            const exists = prev.some(toast =>
              toast.notification.id === notification.id
            );
            if (exists) return prev;
            return [...prev, newToast];
          });

          // Auto remove toast after 5 seconds with proper cleanup
          const timeoutId = window.setTimeout(() => {
            setToasts(prev => prev.filter(toast => toast.id !== toastId));
            timeoutsRef.current.delete(timeoutId);
          }, 5000);

          timeoutsRef.current.add(timeoutId);
        }
      });

      // Clear the new notifications from store after processing
      clearNewNotifications();
    }
  }, [newNotifications, clearNewNotifications]);

  // Cleanup all timeouts on unmount
  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(timeoutId => {
        clearTimeout(timeoutId);
      });
      timeoutsRef.current.clear();
    };
  }, []);

  const removeToast = (toastId: string) => {
    setToasts(prev => {
      const toastToRemove = prev.find(toast => toast.id === toastId);
      if (toastToRemove?.timeoutId) {
        clearTimeout(toastToRemove.timeoutId);
        timeoutsRef.current.delete(toastToRemove.timeoutId);
      }
      return prev.filter(toast => toast.id !== toastId);
    });
  };

  const handleToastClick = (notification: NotificationResponse) => {
    // Handle navigation using redirectUrl from target
    if (notification.target?.redirectUrl) {
      window.location.href = notification.target.redirectUrl;
    } else if (notification.target?.type && notification.target?.id) {
      // Fallback to manual routing if redirectUrl not provided
      const fallbackUrls: Record<string, string> = {
        'TASK': `/tasks/${notification.target.id}`,
        'PROJECT': `/project/${notification.target.id}`,
        'POST': '/newsfeed',
        'COMMENT': '/newsfeed'
      };
      const url = fallbackUrls[notification.target.type];
      if (url) {
        window.location.href = url;
      }
    }
  };

  if (toasts.length === 0) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 space-y-2 ${className}`}>
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onRemove={() => removeToast(toast.id)}
          onClick={() => handleToastClick(toast.notification)}
        />
      ))}
    </div>
  );
};

interface ToastItemProps {
  toast: ToastItem;
  onRemove: () => void;
  onClick: () => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onRemove, onClick }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleRemove = () => {
    setIsVisible(false);
    setTimeout(onRemove, 300); // Wait for exit animation
  };

  const handleClick = () => {
    onClick();
    handleRemove();
  };

  return (
    <div
      className={`
        transform transition-all duration-300 ease-in-out
        ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 max-w-sm cursor-pointer
        hover:shadow-xl hover:scale-105
      `}
      onClick={handleClick}
    >
      <div className="flex items-start space-x-3">
        {/* Icon */}
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
            <Bell className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-base font-bold text-gray-900 dark:text-white line-clamp-1">
            {toast.notification.title}
          </p>
          {toast.notification.content && (
            <p className="text-base text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
              {toast.notification.content}
            </p>
          )}
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Click to view details
          </p>
        </div>

        {/* Close button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleRemove();
          }}
          className="flex-shrink-0 ml-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full gradient-primary rounded-full transition-all ease-linear"
          style={{
            width: '100%',
            animation: 'toast-progress 5s linear forwards',
          }}
        />
      </div>
    </div>
  );
};

