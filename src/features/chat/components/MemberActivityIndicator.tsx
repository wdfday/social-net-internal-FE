import React from 'react';
import { UserAvatar } from '../../../shared';

interface MemberUser {
  id: string;
  fullName: string;
  avatar?: string;
}

interface MemberActivityIndicatorProps {
  typingUsers: string[]; // Array of user IDs who are typing
  memberUsers: Map<string, MemberUser>;
  currentUserId: string | null;
}

export const MemberActivityIndicator: React.FC<MemberActivityIndicatorProps> = ({
  typingUsers,
  memberUsers,
  currentUserId
}) => {
  // Filter out current user
  const otherTypingUsers = typingUsers.filter(userId => userId !== currentUserId);

  if (otherTypingUsers.length === 0) return null;

  const typingUserNames = otherTypingUsers
    .map(userId => memberUsers.get(userId)?.fullName || 'Someone')
    .slice(0, 3);

  const getTypingText = () => {
    if (typingUserNames.length === 1) {
      return `${typingUserNames[0]} is typing`;
    } else if (typingUserNames.length === 2) {
      return `${typingUserNames[0]} and ${typingUserNames[1]} are typing`;
    } else if (typingUserNames.length === 3) {
      return `${typingUserNames[0]}, ${typingUserNames[1]} and ${typingUserNames[2]} are typing`;
    } else {
      return `${typingUserNames[0]}, ${typingUserNames[1]} and ${otherTypingUsers.length - 2} others are typing`;
    }
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
      {/* Show avatars of typing users (max 3) */}
      <div className="flex -space-x-2">
        {otherTypingUsers.slice(0, 3).map(userId => {
          const user = memberUsers.get(userId);
          return (
            <div key={userId} className="relative">
              <UserAvatar
                user={{
                  id: userId,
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

      {/* Typing text with animated dots */}
      <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
        <span>{getTypingText()}</span>
        <div className="flex gap-1">
          <span className="animate-bounce" style={{ animationDelay: '0ms' }}>.</span>
          <span className="animate-bounce" style={{ animationDelay: '150ms' }}>.</span>
          <span className="animate-bounce" style={{ animationDelay: '300ms' }}>.</span>
        </div>
      </div>
    </div>
  );
};
