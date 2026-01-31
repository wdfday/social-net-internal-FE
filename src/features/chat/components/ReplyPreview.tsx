import React from 'react';
import { X } from 'lucide-react';
import type { MessageResponse } from '../types';

interface ReplyPreviewProps {
  message: MessageResponse;
  onCancel: () => void;
  className?: string;
}

export const ReplyPreview: React.FC<ReplyPreviewProps> = ({
  message,
  onCancel,
  className = ''
}) => {
  return (
    <div className={`flex items-start gap-2 bg-gray-50 border-l-4 border-blue-500 p-3 rounded-r ${className}`}>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold text-blue-600 mb-1">
          Replying to message
        </div>
        <div className="text-sm text-gray-700 truncate">
          {message.content}
        </div>
      </div>
      <button
        onClick={onCancel}
        className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
        title="Cancel reply"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

