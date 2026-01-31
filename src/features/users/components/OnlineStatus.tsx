import React from 'react';
import { useUserPresence } from '../../../shared';

interface OnlineStatusProps {
  userId: string | number;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dot' | 'badge' | 'text';
  className?: string;
}

export const OnlineStatus: React.FC<OnlineStatusProps> = ({
  userId,
  showText = false,
  size = 'md',
  variant = 'dot',
  className = ''
}) => {
  const { isUserOnline } = useUserPresence();
  const online = isUserOnline(userId);

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return variant === 'dot' ? 'w-2 h-2' : 'text-xs px-2 py-1';
      case 'lg':
        return variant === 'dot' ? 'w-4 h-4' : 'text-sm px-3 py-1.5';
      default:
        return variant === 'dot' ? 'w-3 h-3' : 'text-xs px-2 py-1';
    }
  };

  const getStatusClasses = () => {
    if (online) {
      return variant === 'dot' 
        ? 'bg-green-500 shadow-md shadow-green-500/30' 
        : 'bg-green-50 text-green-700 border-green-200 shadow-sm';
    } else {
      return variant === 'dot' 
        ? 'bg-gray-400 shadow-sm shadow-gray-400/20' 
        : 'bg-gray-50 text-gray-700 border-gray-200 shadow-sm';
    }
  };

  const getStatusText = () => {
    return online ? 'Online' : 'Offline';
  };

  if (variant === 'text') {
    return (
      <span className={`inline-flex items-center ${className}`}>
        <div className={`rounded-full mr-2 transition-all duration-300 ${getSizeClasses()} ${getStatusClasses()}`}>
          {/* Pulse effect for online status */}
          {online && (
            <div className={`absolute inset-0 rounded-full bg-green-500 animate-ping opacity-20 ${getSizeClasses()}`}></div>
          )}
        </div>
        {showText && <span className="text-sm text-gray-600 font-medium">{getStatusText()}</span>}
      </span>
    );
  }

  if (variant === 'badge') {
    return (
      <span className={`inline-flex items-center rounded-full border transition-all duration-200 ${getSizeClasses()} ${getStatusClasses()} ${className}`}>
        <div className={`rounded-full mr-1.5 relative ${size === 'sm' ? 'w-1.5 h-1.5' : size === 'lg' ? 'w-2.5 h-2.5' : 'w-2 h-2'} ${online ? 'bg-green-500' : 'bg-gray-400'}`}>
          {online && (
            <div className={`absolute inset-0 rounded-full bg-green-500 animate-ping opacity-20`}></div>
          )}
        </div>
        {showText && <span className="font-medium">{getStatusText()}</span>}
      </span>
    );
  }

  // Default dot variant
  return (
    <div className={`relative rounded-full transition-all duration-300 ${getSizeClasses()} ${getStatusClasses()} ${className}`}>
      {/* Pulse effect for online status */}
      {online && (
        <div className={`absolute inset-0 rounded-full bg-green-500 animate-ping opacity-20`}></div>
      )}
    </div>
  );
};

interface OnlineCountProps {
  className?: string;
  prefix?: string;
}

export const OnlineCount: React.FC<OnlineCountProps> = ({ 
  className = '',
  prefix = 'Online:' 
}) => {
  const { getOnlineCount } = useUserPresence();
  const count = getOnlineCount();

  return (
    <span className={`text-sm text-gray-600 ${className}`}>
      {prefix} <span className="font-medium text-green-600">{count}</span>
    </span>
  );
};

interface OnlineUsersListProps {
  userIds: (string | number)[];
  renderUser?: (userId: string | number, isOnline: boolean) => React.ReactNode;
  className?: string;
}

export const OnlineUsersList: React.FC<OnlineUsersListProps> = ({
  userIds,
  renderUser,
  className = ''
}) => {
  const { isUserOnline } = useUserPresence();

  if (renderUser) {
    return (
      <div className={className}>
        {userIds.map(userId => renderUser(userId, isUserOnline(userId)))}
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {userIds.map(userId => (
        <div key={userId} className="flex items-center space-x-2">
          <OnlineStatus userId={userId} />
          <span className="text-sm">{userId}</span>
        </div>
      ))}
    </div>
  );
}; 