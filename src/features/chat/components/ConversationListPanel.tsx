import React, { useMemo, useCallback } from 'react';
import { MessageCircle, Search, Users } from 'lucide-react';
import { UserAvatar } from '../../../shared';
import { useUserPresence } from '../../../shared';
import type { ConversationResponse } from '../types';

interface ConversationListPanelProps {
    conversations: ConversationResponse[];
    selectedConversationId: string | null;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    onConversationSelect: (id: string) => void;
    onCreateGroupChat: () => void;
    isLoading: boolean;
    error: string | null;
    showSidebar: boolean;
    currentUserId?: string;
    currentUserFullName?: string;
}

export const ConversationListPanel: React.FC<ConversationListPanelProps> = ({
    conversations,
    selectedConversationId,
    searchQuery,
    onSearchChange,
    onConversationSelect,
    onCreateGroupChat,
    isLoading,
    error,
    showSidebar,
    currentUserId,
    currentUserFullName
}) => {
    const { isUserOnline } = useUserPresence();

    // Get display name for conversation (show other user's name for direct conversations)
    const getConversationDisplayName = (conversation: ConversationResponse) => {
        if (conversation.conversationType === 'DIRECT' && currentUserFullName) {
            const names = conversation.name.split(' & ');
            if (names.length === 2) {
                return names[0] === currentUserFullName ? names[1] : names[0];
            }
        }
        return conversation.name;
    };

    // Format time for display
    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            return date.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });
        } else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });
        }
    };

    // Get last message content - memoized to prevent unnecessary re-renders
    const getLastMessage = useCallback((conversation: ConversationResponse) => {
        // Check if there's a last message at all
        if (!conversation.lastMessageAt) {
            return 'No messages yet';
        }
        
        // If content is null, undefined, empty or whitespace only, it's likely a file-only message
        if (!conversation.lastMessageContent || conversation.lastMessageContent.trim() === '') {
            return '📎 Sent a file';
        }
        
        return conversation.lastMessageContent;
    }, []);

    // Filter and sort conversations - optimized with proper dependencies
    const filteredConversations = useMemo(() => {
        const filtered = conversations.filter(conversation =>
            conversation.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

        return filtered.sort((a, b) => {
            // Sort by last message time (most recent first)
            const timeA = a.lastMessageAt
                ? new Date(a.lastMessageAt).getTime()
                : new Date(a.updatedAt || a.createdAt).getTime();
            const timeB = b.lastMessageAt
                ? new Date(b.lastMessageAt).getTime()
                : new Date(b.updatedAt || b.createdAt).getTime();
            return timeB - timeA;
        });
    }, [conversations, searchQuery]);

    return (
        <div className={`${showSidebar ? 'flex' : 'hidden'
            } xl:flex w-full xl:w-80 flex-shrink-0 h-full bg-white dark:bg-gray-800 rounded-none sm:rounded-xl shadow-none sm:shadow-lg border border-gray-200 dark:border-gray-700 flex-col overflow-hidden transition-all duration-300`}>

            {/* Header */}
            <div className="rounded-none sm:rounded-t-xl border-0 sm:border-b border-gray-200 dark:border-gray-700 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-800 dark:to-gray-900 p-4 transition-all duration-200">
                <div className="flex items-center justify-between mb-4">
                    <div className="min-w-0 flex-1">
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Messages</h1>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 hidden sm:block">Chat with your team</p>
                    </div>
                    <button
                        onClick={onCreateGroupChat}
                        className="p-2.5 text-white rounded-full bg-gradient-to-r from-purple-500 to-purple-600 dark:from-purple-700 dark:to-purple-800 shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 active:scale-95 flex-shrink-0"
                        title="Create group chat"
                    >
                        <Users className="w-5 h-5" />
                    </button>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-gray-400 pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search conversations..."
                        className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                    />
                </div>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto px-2 py-2 bg-gray-50 dark:bg-gray-900 theme-scrollbar">
                {isLoading ? (
                    <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed theme-border theme-bg-secondary p-6 animate-pulse">
                        <div className="flex flex-col items-center space-y-4">
                            <div className="theme-spinner h-12 w-12"></div>
                            <p className="text-sm font-medium theme-text-secondary">Loading conversations...</p>
                        </div>
                    </div>
                ) : error ? (
                    <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-red-200 dark:border-red-800 theme-badge-error p-6">
                        <div className="text-center space-y-2">
                            <p className="text-sm font-semibold">{error}</p>
                            <button className="theme-btn-primary text-xs">
                                Try again
                            </button>
                        </div>
                    </div>
                ) : filteredConversations.length === 0 ? (
                    <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed theme-border theme-gradient-bg p-6">
                        <div className="text-center space-y-3">
                            <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full theme-bg-primary theme-shadow">
                                <MessageCircle className="h-10 w-10 theme-text-purple" />
                            </div>
                            <p className="text-base font-semibold theme-text-primary">
                                {searchQuery ? 'No conversations found' : 'No conversations yet'}
                            </p>
                            <p className="text-sm theme-text-muted">
                                {searchQuery ? 'Try a different search term' : 'Start a new conversation to begin chatting'}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {filteredConversations.map((conversation) => {
                            const otherMember = conversation.conversationType === 'DIRECT'
                                ? conversation.members?.find((m: any) => m.userId !== currentUserId)
                                : null;
                            const isOtherUserOnline = otherMember ? isUserOnline(otherMember.userId) : false;

                            return (
                                <div
                                    key={conversation.id}
                                    onClick={() => onConversationSelect(conversation.id)}
                                    className={`
                                        group flex items-center gap-3 rounded-xl p-3 transition-all duration-200 cursor-pointer mb-2
                                        ${conversation.id === selectedConversationId
                                            ? 'bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/40 dark:to-blue-900/40 border-2 border-purple-300 dark:border-purple-600 shadow-md'
                                            : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600 hover:shadow-md hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 dark:hover:from-purple-900/20 dark:hover:to-blue-900/20'
                                        }
                                    `}
                                >
                                    {/* Avatar with Online Status */}
                                    <div className="relative flex-shrink-0">
                                        <UserAvatar
                                            user={{
                                                id: otherMember?.userId || conversation.id,
                                                fullName: getConversationDisplayName(conversation),
                                                avatar: conversation.avatar
                                            }}
                                            size="md"
                                            showOnlineStatus={conversation.conversationType === 'DIRECT'}
                                            clickable={false}
                                        />
                                    </div>

                                    {/* Conversation Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <h3 className={`text-sm font-semibold truncate transition-colors ${conversation.id === selectedConversationId
                                                ? 'text-purple-900 dark:text-purple-100'
                                                : 'text-gray-900 dark:text-gray-100 group-hover:text-purple-700 dark:group-hover:text-purple-300'
                                                }`}>
                                                {getConversationDisplayName(conversation)}
                                            </h3>
                                            <span className={`text-xs flex-shrink-0 ml-2 transition-colors ${conversation.id === selectedConversationId
                                                ? 'text-purple-700 dark:text-purple-300 font-medium'
                                                : 'text-gray-500 dark:text-gray-400 group-hover:text-purple-600 dark:group-hover:text-purple-400'
                                                }`}>
                                                {formatTime(conversation.lastMessageAt || conversation.updatedAt || conversation.createdAt)}
                                            </span>
                                        </div>

                                        <p className={`text-xs truncate transition-colors ${conversation.id === selectedConversationId
                                            ? 'text-purple-800 dark:text-purple-200'
                                            : 'text-gray-600 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300'
                                            }`}>
                                            {getLastMessage(conversation)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
