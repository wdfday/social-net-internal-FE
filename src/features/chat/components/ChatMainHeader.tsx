import React from 'react';
import { ArrowLeft, Phone, Video, Info } from 'lucide-react';
import { UserAvatar } from '../../../shared';
import { useUserPresence } from '../../../shared';
import type { ConversationResponse } from '../types';

interface ChatMainHeaderProps {
    conversation: ConversationResponse | null;
    onBack: () => void;
    onToggleDetails: () => void;
    currentUserId?: string;
    currentUserFullName?: string;
    wsConnected: boolean;
}

export const ChatMainHeader: React.FC<ChatMainHeaderProps> = ({
    conversation,
    onBack,
    onToggleDetails,
    currentUserId,
    currentUserFullName,
    wsConnected
}) => {
    const { isUserOnline } = useUserPresence();

    if (!conversation) return null;

    // Get display name for conversation
    const getConversationDisplayName = (conv: ConversationResponse) => {
        if (conv.conversationType === 'DIRECT' && currentUserFullName) {
            const names = conv.name.split(' & ');
            if (names.length === 2) {
                return names[0] === currentUserFullName ? names[1] : names[0];
            }
        }
        return conv.name;
    };

    // For DIRECT conversations, find the other member
    const otherMember = conversation.conversationType === 'DIRECT' && conversation.members
        ? conversation.members.find((m: any) => m.userId !== currentUserId)
        : null;
    const isOtherUserOnline = otherMember ? isUserOnline(otherMember.userId) : false;

    // For GROUP: Check if any member (except current user) is online
    const hasOnlineMember = conversation.conversationType === 'GROUP'
        ? conversation.members?.some((m: any) => m.userId !== currentUserId && isUserOnline(m.userId))
        : false;

    return (
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-800 dark:to-gray-900 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
                {/* Back button for mobile */}
                <button
                    onClick={onBack}
                    className="xl:hidden p-2 rounded-lg theme-text-secondary hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 active:scale-95 flex-shrink-0"
                    title="Back to conversations"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>

                <UserAvatar
                    user={{
                        id: otherMember?.userId || conversation.id,
                        fullName: getConversationDisplayName(conversation),
                        avatar: conversation.avatar
                    }}
                    size="md"
                    showOnlineStatus={conversation.conversationType === 'DIRECT' && !!otherMember}
                    clickable={false}
                />

                <div className="min-w-0">
                    <h3 className="truncate font-semibold text-gray-900 dark:text-white text-base">
                        {getConversationDisplayName(conversation)}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                        {conversation.conversationType === 'DIRECT' && (
                            <>
                                <span className={`inline-block h-2 w-2 rounded-full ${isOtherUserOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400 dark:bg-gray-500'}`} />
                                <p>{isOtherUserOnline ? 'Active now' : 'Offline'}</p>
                            </>
                        )}
                        {conversation.conversationType === 'GROUP' && (
                            <>
                                <span className={`inline-block h-2 w-2 rounded-full ${hasOnlineMember ? 'bg-green-500 animate-pulse' : 'bg-gray-400 dark:bg-gray-500'}`} />
                                <p>{conversation.members?.length || 0} members</p>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-1 flex-shrink-0">
                <button
                    className="p-2 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
                    title="Voice Call"
                >
                    <Phone className="w-5 h-5" />
                </button>
                <button
                    className="p-2 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
                    title="Video Call"
                >
                    <Video className="w-5 h-5" />
                </button>
                <button
                    onClick={onToggleDetails}
                    className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100 transition-all"
                    title="Conversation Info"
                >
                    <Info className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};
