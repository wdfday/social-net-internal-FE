import React, { useMemo } from 'react';

interface TypingIndicatorProps {
  typingUserIds: string[];
  memberUsers: Map<string, any>;
  currentUserId?: string | null;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({
  typingUserIds,
  memberUsers,
  currentUserId
}) => {
  // Filter out current user and get names
  const typingUsers = useMemo(() => {
    console.log('[TypingIndicator] Processing typing users:', {
      typingUserIds,
      currentUserId,
      memberUsersSize: memberUsers.size
    });
    
    const filtered = typingUserIds
      .filter(userId => userId !== currentUserId)
      .map(userId => {
        const user = memberUsers.get(userId);
        console.log('[TypingIndicator] User lookup:', { userId, user: user?.fullName });
        return user?.fullName || 'Someone';
      })
      .slice(0, 3); // Show max 3 names
    
    console.log('[TypingIndicator] Filtered typing users:', filtered);
    return filtered;
  }, [typingUserIds, memberUsers, currentUserId]);

  console.log('[TypingIndicator] Render - typingUsers.length:', typingUsers.length);

  if (typingUsers.length === 0) {
    return null;
  }

  const getTypingText = () => {
    if (typingUsers.length === 1) {
      return `${typingUsers[0]} is typing`;
    } else if (typingUsers.length === 2) {
      return `${typingUsers[0]} and ${typingUsers[1]} are typing`;
    } else if (typingUsers.length === 3) {
      return `${typingUsers[0]}, ${typingUsers[1]} and ${typingUsers[2]} are typing`;
    } else {
      return `${typingUsers[0]}, ${typingUsers[1]} and ${typingUsers.length - 2} others are typing`;
    }
  };

  return (
    <div className="px-4 py-2 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
      <div className="flex gap-1">
        <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
        <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
        <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
      </div>
      <span className="text-xs font-medium">{getTypingText()}</span>
    </div>
  );
};
