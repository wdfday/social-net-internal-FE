import React, { useRef, useCallback, useState, useEffect } from 'react';
import { MessageCircle, ChevronDown } from 'lucide-react';
import { MessageBubble } from './MessageBubble';
import type { MessageResponse } from '../types';

interface MessagesDisplayAreaProps {
    messages: MessageResponse[];
    currentUserId: string | null;
    conversationName?: string;
    onReply: (message: MessageResponse) => void;
    onEdit?: (message: MessageResponse) => void;
    onDelete?: (messageId: string) => void;
    onScrollToMessage: (messageId: string) => void;
    onLoadMore: () => Promise<void>;
    hasMoreMessages?: boolean;
    isLoadingMore?: boolean;
    onPin?: (messageId: string) => void;
    onUnpin?: (messageId: string) => void;
    members?: any[];
    memberUsers?: Map<string, any>;
}

export const MessagesDisplayArea: React.FC<MessagesDisplayAreaProps> = ({
    messages,
    currentUserId,
    conversationName,
    onReply,
    onEdit,
    onDelete,
    onScrollToMessage,
    onLoadMore,
    hasMoreMessages = true,
    isLoadingMore = false,
    onPin,
    onUnpin,
    members = [],
    memberUsers = new Map()
}) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [userScrolledUp, setUserScrolledUp] = useState(false);
    const previousMessagesLength = useRef(messages.length);
    const isLoadingRef = useRef(false);
    const previousScrollHeight = useRef(0);

    // Check if user is near bottom of scroll
    const isNearBottom = () => {
        const container = scrollContainerRef.current;
        if (!container) return true;

        const threshold = 100; // pixels from bottom
        const position = container.scrollHeight - container.scrollTop - container.clientHeight;
        return position < threshold;
    };

    // Handle scroll events to detect if user scrolled up and to load more messages
    const handleScroll = useCallback(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        // Load more messages when scrolled to top
        const scrollThreshold = 50; // pixels from top
        if (container.scrollTop <= scrollThreshold && hasMoreMessages && !isLoadingRef.current && !isLoadingMore) {
            isLoadingRef.current = true;
            previousScrollHeight.current = container.scrollHeight;
            
            onLoadMore().finally(() => {
                isLoadingRef.current = false;
            });
        }

        // Detect if user scrolled up
        if (isNearBottom()) {
            setUserScrolledUp(false);
        } else {
            setUserScrolledUp(true);
        }
    }, [onLoadMore, hasMoreMessages, isLoadingMore]);


    // Maintain scroll position after loading older messages
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const currentLength = messages.length;
        const previousLength = previousMessagesLength.current;

        // If messages were added at the beginning (older messages loaded)
        if (currentLength > previousLength && previousScrollHeight.current > 0) {
            const newScrollHeight = container.scrollHeight;
            const scrollDiff = newScrollHeight - previousScrollHeight.current;
            
            // Maintain scroll position
            container.scrollTop = scrollDiff;
            previousScrollHeight.current = 0;
        }
        // If new messages were added at the end (new messages)
        else if (currentLength > previousLength && !userScrolledUp) {
            // Smooth scroll to bottom
            setTimeout(() => {
                container.scrollTo({
                    top: container.scrollHeight,
                    behavior: 'smooth'
                });
            }, 100);
        }

        previousMessagesLength.current = currentLength;
    }, [messages, userScrolledUp]);

    // Initial scroll to bottom on first load
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (container && messages.length > 0 && previousMessagesLength.current === 0) {
            // Instant scroll to bottom on first load
            setTimeout(() => {
                container.scrollTop = container.scrollHeight;
            }, 50);
        }
    }, [messages.length]);

    // Function to scroll to bottom
    const scrollToBottom = () => {
        const container = scrollContainerRef.current;
        if (container) {
            container.scrollTo({
                top: container.scrollHeight,
                behavior: 'smooth'
            });
            setUserScrolledUp(false);
        }
    };

    return (
        <div className="relative flex-1 flex flex-col overflow-hidden">
            <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto px-4 py-4 bg-gradient-to-b from-slate-50/30 to-white dark:from-slate-900/30 dark:to-slate-800"
            >
                {/* Loading indicator at top */}
                {isLoadingMore && (
                    <div className="flex justify-center py-4">
                        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 rounded-full border border-blue-200 dark:border-blue-700">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent"></div>
                            <span className="text-sm text-blue-600 dark:text-blue-400">Loading older messages...</span>
                        </div>
                    </div>
                )}

                {/* No more messages indicator */}
                {!hasMoreMessages && messages.length > 0 && (
                    <div className="flex justify-center py-4">
                        <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-full border border-gray-200 dark:border-gray-700">
                            <span className="text-xs text-gray-500 dark:text-gray-400">No more messages</span>
                        </div>
                    </div>
                )}

                {!Array.isArray(messages) || messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center p-8">
                        <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 text-blue-600 dark:text-blue-400 shadow-md">
                            <MessageCircle className="h-12 w-12" />
                        </div>
                        <h3 className="mb-2 text-lg font-semibold text-slate-800 dark:text-slate-200">No messages yet</h3>
                        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400 text-center">
                            Start the conversation with <span className="font-semibold text-blue-600 dark:text-blue-400">{conversationName}</span>
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {messages.map((message, index) => {
                            const isCurrentUser = currentUserId != null && currentUserId === String(message.senderId);

                            return (
                                <div
                                    key={message.id}
                                    id={`message-${message.id}`}
                                    className="animate-slide-up"
                                >
                                    <MessageBubble
                                        message={message}
                                        isOwn={isCurrentUser}
                                        showAvatar={true}
                                        onReply={onReply}
                                        onEdit={isCurrentUser ? onEdit : undefined}
                                        onDelete={isCurrentUser ? onDelete : undefined}
                                        onScrollToMessage={onScrollToMessage}
                                        onPin={onPin}
                                        onUnpin={onUnpin}
                                        members={members}
                                        memberUsers={memberUsers}
                                        currentUserId={currentUserId}
                                        allMessages={messages}
                                        messageIndex={index}
                                    />
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Scroll to bottom button */}
            {userScrolledUp && (
                <button
                    onClick={scrollToBottom}
                    className="absolute bottom-4 right-4 p-3 rounded-full bg-purple-600 hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-600 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 active:scale-95 z-10"
                    title="Scroll to bottom"
                >
                    <ChevronDown className="w-5 h-5" />
                </button>
            )}
        </div>
    );
};
