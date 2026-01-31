import React, { useState, useEffect } from 'react';
import { Pin, X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MessageResponse } from '../types';

interface PinnedMessagesBannerProps {
  conversationId: string;
  onGetPinnedMessages: (conversationId: string) => Promise<MessageResponse[]>;
  onMessageClick: (messageId: string) => void;
  onUnpin?: (messageId: string) => void;
  currentUserId?: string;
}

export const PinnedMessagesBanner: React.FC<PinnedMessagesBannerProps> = ({
  conversationId,
  onGetPinnedMessages,
  onMessageClick,
  onUnpin,
  currentUserId
}) => {
  const [pinnedMessages, setPinnedMessages] = useState<MessageResponse[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  // Load pinned messages
  useEffect(() => {
    const loadPinnedMessages = async () => {
      setIsLoading(true);
      try {
        const messages = await onGetPinnedMessages(conversationId);
        setPinnedMessages(messages);
        setCurrentIndex(0);
      } catch (error) {
        console.error('Failed to load pinned messages:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPinnedMessages();
  }, [conversationId, onGetPinnedMessages]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % pinnedMessages.length);
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + pinnedMessages.length) % pinnedMessages.length);
  };

  const handleUnpin = async (messageId: string) => {
    if (onUnpin) {
      try {
        await onUnpin(messageId);
        // Remove from local state
        setPinnedMessages(prev => prev.filter(m => m.id !== messageId));
        // Adjust index if needed
        if (currentIndex >= pinnedMessages.length - 1) {
          setCurrentIndex(Math.max(0, pinnedMessages.length - 2));
        }
      } catch (error) {
        console.error('Failed to unpin message:', error);
      }
    }
  };

  if (isLoading || pinnedMessages.length === 0 || !isVisible) {
    return null;
  }

  const currentMessage = pinnedMessages[currentIndex];

  return (
    <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border-b border-amber-200 dark:border-amber-700 px-4 py-2">
      <div className="flex items-center gap-3">
        {/* Pin Icon */}
        <div className="flex-shrink-0">
          <Pin className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        </div>

        {/* Message Content */}
        <div 
          className="flex-1 min-w-0 cursor-pointer"
          onClick={() => onMessageClick(currentMessage.id)}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
              Pinned Message
            </span>
            {pinnedMessages.length > 1 && (
              <span className="text-xs text-amber-600 dark:text-amber-400">
                {currentIndex + 1} of {pinnedMessages.length}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-900 dark:text-gray-100 line-clamp-1">
            {currentMessage.content}
          </p>
        </div>

        {/* Navigation & Actions */}
        <div className="flex items-center gap-1">
          {pinnedMessages.length > 1 && (
            <>
              <button
                onClick={handlePrevious}
                className="p-1 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-800/30 rounded transition-colors"
                title="Previous pinned message"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                className="p-1 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-800/30 rounded transition-colors"
                title="Next pinned message"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
          
          {onUnpin && (
            <button
              onClick={() => handleUnpin(currentMessage.id)}
              className="p-1 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-800/30 rounded transition-colors"
              title="Unpin message"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => setIsVisible(false)}
            className="p-1 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors ml-1"
            title="Hide pinned messages"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
