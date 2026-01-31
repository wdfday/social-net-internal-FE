import React, { useState } from 'react';
import type { MessageResponse } from '../types';
import type { FileResponse } from '../../../shared';
import { formatTimeAgo } from '../../../shared';
import { getInitials, getAvatarGradient } from '../../../shared/utils/avatar';
import { MessageReplyBadge } from './MessageReplyBadge';
import { MessageReadReceipts } from './MessageReadReceipts';
import { Reply, Edit2, Trash2, Check, CheckCheck, Pin, PinOff, FileText, Download } from 'lucide-react';

// Component to display files in message bubble
const MessageFileDisplay: React.FC<{ files: FileResponse[]; isOwn: boolean }> = ({ files, isOwn }) => {
  const images = files.filter(f => f.type?.startsWith('image/'));
  const nonImages = files.filter(f => !f.type?.startsWith('image/'));

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-2 max-w-sm">
      {/* Image Grid */}
      {images.length > 0 && (
        <div className={`grid gap-1 ${
          images.length === 1 ? 'grid-cols-1 max-w-[200px]' :
          images.length === 2 ? 'grid-cols-2 max-w-[280px]' :
          images.length === 3 ? 'grid-cols-3 max-w-[300px]' :
          'grid-cols-2 max-w-[280px]'
        }`}>
          {images.slice(0, 4).map((file, index) => (
            <a
              key={file.id}
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700 w-full"
            >
              <img
                src={file.url}
                alt={file.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                <Download className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              </div>
              {/* Show count if more than 4 images */}
              {index === 3 && images.length > 4 && (
                <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                  <span className="text-white text-lg font-bold">+{images.length - 4}</span>
                </div>
              )}
            </a>
          ))}
        </div>
      )}

      {/* Non-image Files */}
      {nonImages.length > 0 && (
        <div className="space-y-1.5">
          {nonImages.map((file) => (
            <a
              key={file.id}
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2.5 p-2.5 rounded-lg transition-all duration-200 group ${
                isOwn
                  ? 'bg-blue-600/30 hover:bg-blue-600/40 border border-blue-400/30'
                  : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600'
              }`}
            >
              <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                isOwn ? 'bg-blue-500/40' : 'bg-gray-200 dark:bg-gray-600'
              }`}>
                <FileText className={`w-5 h-5 ${isOwn ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${
                  isOwn ? 'text-white' : 'text-gray-900 dark:text-gray-100'
                }`}>
                  {file.name}
                </p>
                <p className={`text-xs ${
                  isOwn ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {file.type?.split('/').pop()?.toUpperCase()} • {formatFileSize(file.actualSize || file.size)}
                </p>
              </div>
              <Download className={`w-4 h-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                isOwn ? 'text-white' : 'text-gray-600 dark:text-gray-300'
              }`} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

interface MessageBubbleProps {
  message: MessageResponse;
  isOwn: boolean;
  showAvatar?: boolean;
  onEdit?: (message: MessageResponse) => void;
  onDelete?: (messageId: string) => void;
  onReply?: (message: MessageResponse) => void;
  onScrollToMessage?: (messageId: string) => void;
  onPin?: (messageId: string) => void;
  onUnpin?: (messageId: string) => void;
  members?: any[];
  memberUsers?: Map<string, any>;
  currentUserId?: string | null;
  allMessages?: any[];
  messageIndex?: number;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  showAvatar = false,
  onEdit,
  onDelete,
  onReply,
  onScrollToMessage,
  onPin,
  onUnpin,
  members = [],
  memberUsers = new Map(),
  currentUserId = null,
  allMessages = [],
  messageIndex = 0
}) => {
  const [showActions, setShowActions] = useState(false);

  const isOwnMessage = isOwn;
  const isRead = message.status === 'READ';
  const isDelivered = message.status === 'DELIVERED';
  const isSending = message.status === 'SENDING' || message.id.startsWith('temp-');
  const isSent = message.status === 'SENT';
  const isPinned = message.isPinned;

  const senderDisplayName = memberUsers.get(message.senderId)?.fullName ?? 'User';
  const senderInitials = getInitials(senderDisplayName);
  const senderGradient = getAvatarGradient(message.senderId);

  return (
    <div
      className={`flex items-end gap-1.5 sm:gap-2 mb-3 sm:mb-4 md:mb-6 group ${isOwnMessage ? 'justify-end' : 'justify-start'
        }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar for other users - đồng bộ chuẩn navbar (getInitials + getAvatarGradient) */}
      {!isOwnMessage && showAvatar && (
        <div className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-full overflow-hidden bg-gradient-to-br ${senderGradient} flex-shrink-0 shadow-md ring-2 ring-white flex items-center justify-center text-white text-[10px] sm:text-xs font-bold`}>
          {senderInitials}
        </div>
      )}

      {/* Message Actions (shown on hover) */}
      {showActions && !isOwnMessage && (
        <div className="hidden sm:flex gap-0.5 sm:gap-1 mb-3 sm:mb-4 md:mb-6 order-3 opacity-0 group-hover:opacity-100 transition-all duration-200 ease-out">
          {onReply && (
            <button
              onClick={() => onReply(message)}
              className="p-2 text-gray-600 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-all duration-200 active:scale-95"
              title="Reply"
              aria-label="Reply to message"
            >
              <Reply className="w-[18px] h-[18px]" />
            </button>
          )}
          {isPinned && onUnpin && (
            <button
              onClick={() => onUnpin(message.id)}
              className="p-2 text-amber-600 hover:text-amber-700 rounded-full hover:bg-amber-50 transition-all duration-200 active:scale-95"
              title="Unpin message"
              aria-label="Unpin message"
            >
              <PinOff className="w-[18px] h-[18px]" />
            </button>
          )}
          {!isPinned && onPin && (
            <button
              onClick={() => onPin(message.id)}
              className="p-2 text-gray-600 hover:text-amber-600 rounded-full hover:bg-amber-50 transition-all duration-200 active:scale-95"
              title="Pin message"
              aria-label="Pin message"
            >
              <Pin className="w-[18px] h-[18px]" />
            </button>
          )}
        </div>
      )}

      {/* Message Content */}
      <div
        className={`relative max-w-[75%] ${isOwnMessage ? 'order-1' : 'order-2'
          }`}
      >
        <div
          className={`rounded-xl sm:rounded-2xl shadow-sm transition-all duration-300 ease-in-out ${isOwnMessage
            ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-sm sm:rounded-br-md hover:shadow-lg hover:from-blue-600 hover:to-blue-700'
            : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-sm sm:rounded-bl-md hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50/50 dark:hover:bg-gray-700/50'
            } ${isSending ? 'opacity-60 scale-95 animate-pulse' : 'scale-100'}`}
        >
          {/* Reply Badge */}
          {message.replyTo && (
            <div className="px-3 sm:px-4 md:px-5 pt-2.5 sm:pt-3 md:pt-4">
              <MessageReplyBadge
                replyTo={message.replyTo}
                onClick={() => onScrollToMessage?.(message.replyToId!)}
                className={isOwnMessage ? 'bg-blue-600/40 border-blue-300/40 text-white' : 'bg-gray-100 dark:bg-gray-700/50 border-gray-300 dark:border-gray-600'}
              />
            </div>
          )}

          {/* Message Text */}
          <p className="text-xs sm:text-sm md:text-[15px] whitespace-pre-wrap break-words leading-[1.4] sm:leading-[1.5] font-normal px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 md:py-3">
            {message.content}
          </p>

          {/* Files */}
          {message.hasFile && message.files && message.files.length > 0 && (
            <div className="px-3 pb-3">
              <MessageFileDisplay files={message.files} isOwn={isOwnMessage} />
            </div>
          )}

          {/* Message Time */}
          <div
            className={`text-[10px] sm:text-xs px-3 sm:px-4 md:px-5 pb-2 sm:pb-2.5 md:pb-3 pt-0.5 sm:pt-1 flex items-center gap-1 ${isOwnMessage ? 'text-blue-100/90' : 'text-gray-600 dark:text-gray-400'
              }`}
          >
            {isPinned && (
              <Pin className="w-3 h-3 text-amber-500" />
            )}
            <span>{formatTimeAgo(message.createdAt)}</span>
          </div>
        </div>

        {/* Message Status (for own messages) */}
        {isOwnMessage && (
          <div className="flex items-center justify-end mt-1 sm:mt-1.5 md:mt-2 space-x-0.5 sm:space-x-1">
            {isSending ? (
              <div className="flex items-center space-x-1 sm:space-x-1.5 md:space-x-2">
                <div className="animate-spin rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 border-2 border-blue-400 border-t-transparent"></div>
                <span className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-400 font-medium hidden sm:inline">Sending...</span>
              </div>
            ) : isRead ? (
              <div className="flex items-center space-x-0.5 sm:space-x-1 transition-all duration-200" title="Read">
                <CheckCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-blue-600" />
                <span className="text-[10px] sm:text-xs text-blue-600 font-medium hidden sm:inline">Read</span>
              </div>
            ) : isDelivered ? (
              <div className="flex items-center space-x-0.5 sm:space-x-1 transition-all duration-200" title="Delivered">
                <CheckCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-gray-500 dark:text-gray-400" />
                <span className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-400 hidden sm:inline">Delivered</span>
              </div>
            ) : isSent ? (
              <div className="flex items-center space-x-0.5 sm:space-x-1 transition-all duration-200" title="Sent">
                <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-gray-500 dark:text-gray-400" />
                <span className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-400 hidden sm:inline">Sent</span>
              </div>
            ) : null}
          </div>
        )}

        {/* Read Receipts - Show who has read this message */}
        {members.length > 0 && (
          <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mt-1 px-3`}>
            <MessageReadReceipts
              messageCreatedAt={message.createdAt}
              messageSenderId={message.senderId}
              members={members}
              currentUserId={currentUserId}
              memberUsers={memberUsers}
              allMessages={allMessages}
              currentMessageIndex={messageIndex}
            />
          </div>
        )}
      </div>

      {/* Message Actions for own messages (shown on hover) */}
      {showActions && isOwnMessage && (
        <div className="hidden sm:flex gap-0.5 sm:gap-1 mb-3 sm:mb-4 md:mb-6 order-0 opacity-0 group-hover:opacity-100 transition-all duration-200 ease-out">
          {onReply && (
            <button
              onClick={() => onReply(message)}
              className="p-2 text-gray-600 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-all duration-200 active:scale-95"
              title="Reply"
              aria-label="Reply to message"
            >
              <Reply className="w-[18px] h-[18px]" />
            </button>
          )}
          {isPinned && onUnpin && (
            <button
              onClick={() => onUnpin(message.id)}
              className="p-2 text-amber-600 hover:text-amber-700 rounded-full hover:bg-amber-50 transition-all duration-200 active:scale-95"
              title="Unpin message"
              aria-label="Unpin message"
            >
              <PinOff className="w-[18px] h-[18px]" />
            </button>
          )}
          {!isPinned && onPin && (
            <button
              onClick={() => onPin(message.id)}
              className="p-2 text-gray-600 hover:text-amber-600 rounded-full hover:bg-amber-50 transition-all duration-200 active:scale-95"
              title="Pin message"
              aria-label="Pin message"
            >
              <Pin className="w-[18px] h-[18px]" />
            </button>
          )}
          {onEdit && (
            <button
              onClick={() => onEdit(message)}
              className="p-2 text-gray-600 hover:text-blue-600 rounded-full hover:bg-blue-50 transition-all duration-200 active:scale-95"
              title="Edit"
              aria-label="Edit message"
            >
              <Edit2 className="w-[18px] h-[18px]" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(message.id)}
              className="p-2 text-gray-600 hover:text-red-600 rounded-full hover:bg-red-50 transition-all duration-200 active:scale-95"
              title="Delete"
              aria-label="Delete message"
            >
              <Trash2 className="w-[18px] h-[18px]" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}; 