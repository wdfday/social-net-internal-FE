import React, { useMemo } from 'react';
import { UserAvatar } from '../../../shared';
import type { MemberResponse } from '../types';

interface MessageReadReceiptsProps {
  messageCreatedAt: string;
  messageSenderId: string;
  members: MemberResponse[];
  currentUserId: string | null;
  memberUsers: Map<string, any>;
  allMessages: any[]; // All messages in conversation to find next message
  currentMessageIndex: number; // Index of current message
}

export const MessageReadReceipts: React.FC<MessageReadReceiptsProps> = ({
  messageCreatedAt,
  messageSenderId,
  members,
  currentUserId,
  memberUsers,
  allMessages,
  currentMessageIndex
}) => {
  // Get members who should show avatar at THIS message (last message they read)
  const readByMembers = useMemo(() => {
    const messageTime = new Date(messageCreatedAt).getTime();
    
    // Get next message (newer message)
    const nextMessage = currentMessageIndex < allMessages.length - 1 
      ? allMessages[currentMessageIndex + 1] 
      : null;
    const nextMessageTime = nextMessage ? new Date(nextMessage.createdAt).getTime() : null;
    
    console.log('[MessageReadReceipts] Checking message:', {
      messageCreatedAt,
      messageTime,
      nextMessageTime,
      membersCount: members.length,
      membersWithReadAt: members.filter(m => m.readAt).length
    });
    
    const filtered = members.filter(member => {
      // Don't show for message sender
      if (member.userId === messageSenderId) return false;
      
      // Don't show for current user
      if (member.userId === currentUserId) return false;
      
      // Check if member has read this message
      if (!member.readAt) {
        console.log('[MessageReadReceipts] Member has no readAt:', member.userId);
        return false;
      }
      
      const readTime = new Date(member.readAt).getTime();
      
      console.log('[MessageReadReceipts] Checking member:', {
        userId: member.userId,
        readAt: member.readAt,
        readTime,
        messageTime,
        hasReadThisMessage: readTime >= messageTime,
        hasReadNextMessage: nextMessageTime ? readTime >= nextMessageTime : false
      });
      
      // Member must have read this message (readAt >= messageCreatedAt)
      if (readTime < messageTime) return false;
      
      // If there's a next message, member must NOT have read it yet
      // This ensures we only show avatar at the LAST message they read
      if (nextMessageTime && readTime >= nextMessageTime) {
        return false;
      }
      
      // This is the last message this member has read
      return true;
    });
    
    console.log('[MessageReadReceipts] Filtered members:', filtered.length);
    return filtered;
  }, [messageCreatedAt, messageSenderId, members, currentUserId, allMessages, currentMessageIndex]);

  // Don't render if no one has read
  if (readByMembers.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 mt-0.5">
      {/* Show up to 5 avatars */}
      <div className="flex -space-x-1.5">
        {readByMembers.slice(0, 5).map(member => {
          const user = memberUsers.get(member.userId);
          if (!user) return null;
          
          return (
            <div
              key={member.id}
              className="relative transition-transform hover:scale-110 hover:z-10"
              title={`Seen by ${user.fullName}`}
            >
              <UserAvatar
                user={{
                  id: user.id,
                  fullName: user.fullName,
                  avatar: user.avatar
                }}
                size="xs"
                clickable={false}
                showOnlineStatus={false}
                className="ring-2 ring-white dark:ring-gray-800 shadow-sm"
              />
            </div>
          );
        })}
      </div>
      
      {/* Show count if more than 5 */}
      {readByMembers.length > 5 && (
        <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
          +{readByMembers.length - 5}
        </span>
      )}
    </div>
  );
};
