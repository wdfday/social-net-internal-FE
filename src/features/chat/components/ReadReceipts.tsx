import React, { useMemo } from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { UserAvatar } from '../../../shared';

interface Member {
  id: string;
  userId: string;
  readAt?: string;
}

interface MemberUser {
  id: string;
  fullName: string;
  avatar?: string;
}

interface ReadReceiptsProps {
  message: {
    id: string;
    senderId: string;
    createdAt: string;
  };
  members: Member[];
  memberUsers: Map<string, MemberUser>;
  currentUserId: string | null;
  conversationType: 'DIRECT' | 'GROUP';
}

export const ReadReceipts: React.FC<ReadReceiptsProps> = ({
  message,
  members,
  memberUsers,
  currentUserId,
  conversationType
}) => {
  const readByMembers = useMemo(() => {
    const messageTime = new Date(message.createdAt).getTime();
    
    return members.filter(m => {
      // Exclude sender and current user
      if (m.userId === message.senderId || m.userId === currentUserId) {
        return false;
      }
      
      // Check if member has read the message
      if (!m.readAt) return false;
      
      const readTime = new Date(m.readAt).getTime();
      return readTime >= messageTime;
    });
  }, [members, message, currentUserId]);

  const isSentByCurrentUser = message.senderId === currentUserId;

  // For direct chat
  if (conversationType === 'DIRECT') {
    const otherMember = members.find(m => m.userId !== currentUserId);
    if (!otherMember || !isSentByCurrentUser) return null;

    const hasRead = otherMember.readAt && 
      new Date(otherMember.readAt).getTime() >= new Date(message.createdAt).getTime();

    return (
      <div className="flex items-center gap-1 text-xs">
        {hasRead ? (
          <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
        ) : (
          <Check className="w-3.5 h-3.5 text-gray-400" />
        )}
      </div>
    );
  }

  // For group chat
  if (!isSentByCurrentUser || readByMembers.length === 0) return null;

  return (
    <div className="flex items-center gap-1">
      {/* Show avatars of members who read (max 3) */}
      <div className="flex -space-x-2">
        {readByMembers.slice(0, 3).map(member => {
          const user = memberUsers.get(member.userId);
          return (
            <div
              key={member.id}
              className="relative"
              title={`Read by ${user?.fullName || 'Unknown'}`}
            >
              <UserAvatar
                user={{
                  id: member.userId,
                  fullName: user?.fullName || 'Unknown',
                  avatar: user?.avatar
                }}
                size="xs"
                showOnlineStatus={false}
              />
            </div>
          );
        })}
      </div>
      
      {/* Show count if more than 3 */}
      {readByMembers.length > 3 && (
        <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
          +{readByMembers.length - 3}
        </span>
      )}
    </div>
  );
};

// Simple read status icon for message bubble
export const ReadStatusIcon: React.FC<{
  isRead: boolean;
  isSent: boolean;
}> = ({ isRead, isSent }) => {
  if (!isSent) return null;

  return (
    <div className="flex items-center">
      {isRead ? (
        <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
      ) : (
        <Check className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
      )}
    </div>
  );
};
