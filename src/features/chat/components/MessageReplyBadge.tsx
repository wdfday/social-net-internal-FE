import React from 'react';
import { Reply } from 'lucide-react';
import type { MessageResponse } from '../types';

interface MessageReplyBadgeProps {
  replyTo: MessageResponse;
  onClick?: () => void;
  className?: string;
}

export const MessageReplyBadge: React.FC<MessageReplyBadgeProps> = ({
  replyTo,
  onClick,
  className = ''
}) => {
  // Check if className contains text-white (for dark backgrounds)
  const isOnDarkBg = className.includes('text-white');

  return (
    <div
      onClick={onClick}
      className={`
        flex items-start gap-2 p-2 rounded-lg border-l-2
        ${onClick ? 'cursor-pointer hover:opacity-80' : ''}
        transition-all duration-200
        ${className}
      `}
    >
      <Reply className={`w-3 h-3 flex-shrink-0 mt-0.5 ${isOnDarkBg ? 'text-white/80' : 'text-gray-600 dark:text-gray-400'}`} />
      <div className="flex-1 min-w-0">
        <div className={`text-xs font-medium truncate ${isOnDarkBg ? 'text-white/90' : 'text-gray-900 dark:text-gray-100'}`}>
          {replyTo.senderId}
        </div>
        <div className={`text-xs truncate ${isOnDarkBg ? 'text-white/70' : 'text-gray-600 dark:text-gray-400'}`}>
          {replyTo.content}
        </div>
      </div>
    </div>
  );
};
