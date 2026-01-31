import React from 'react';
import type { MessageStatus } from '../types';

interface MessageStatusIndicatorProps {
  status: MessageStatus;
  className?: string;
  showLabel?: boolean;
}

export const MessageStatusIndicator: React.FC<MessageStatusIndicatorProps> = ({
  status,
  className = '',
  showLabel = false
}) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'SENT':
        return (
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'DELIVERED':
        return (
          <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'READ':
        return (
          <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        );
      case 'DELETED':
        return (
          <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'SENT':
        return 'Sent';
      case 'DELIVERED':
        return 'Delivered';
      case 'READ':
        return 'Read';
      case 'DELETED':
        return 'Deleted';
      default:
        return '';
    }
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {getStatusIcon()}
      {showLabel && (
        <span className="text-xs text-gray-500">
          {getStatusLabel()}
        </span>
      )}
    </div>
  );
}; 