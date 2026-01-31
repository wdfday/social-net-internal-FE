import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserPresence } from '../hooks';
import { useProfileStore } from '../../features/profile/stores';
import { getInitials, getAvatarGradient, avatarFontSizes } from '../utils/avatar';

interface UserAvatarProps {
  user: {
    id: string | number;
    fullName: string;
    avatar?: string;
  };
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  clickable?: boolean;
  className?: string;
  showOnlineStatus?: boolean;
}

const sizeConfig = {
  xs: 'w-5 h-5',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
  xl: 'w-16 h-16',
  '2xl': 'w-20 h-20'
};

const onlineStatusConfig = {
  xs: 'w-1.5 h-1.5 -bottom-0 -right-0 border',
  sm: 'w-2.5 h-2.5 -bottom-0.5 -right-0.5 border',
  md: 'w-3 h-3 -bottom-0.5 -right-0.5 border',
  lg: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5 border-2',
  xl: 'w-4 h-4 -bottom-1 -right-1 border-2',
  '2xl': 'w-5 h-5 -bottom-1 -right-1 border-2'
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  size = 'md',
  clickable = true,
  className = '',
  showOnlineStatus = true
}) => {
  const navigate = useNavigate();
  const { isUserOnline } = useUserPresence();
  const { user: currentUser } = useProfileStore();

  const handleClick = () => {
    if (clickable && user.id) {
      navigate(`/profile/${user.id}`);
    }
  };

  const avatarSizeClass = sizeConfig[size];
  const statusSizeClass = onlineStatusConfig[size];
  const isOnline = isUserOnline(user.id);

  // Check if this is the current user
  const isSelf = String(user.id) === String(currentUser?.id ?? '');
  
  // NEVER show online status for current user, only show for others when requested
  const shouldShowOnlineStatus = showOnlineStatus && !isSelf;



  const containerClasses = clickable
    ? `relative flex-shrink-0 cursor-pointer group transition-transform hover:scale-105 ${className}`
    : `relative flex-shrink-0 ${className}`;



  return (
    <div className={containerClasses} onClick={handleClick}>
      <div className={`rounded-full overflow-hidden ${avatarSizeClass} ${clickable ? 'group-hover:ring-2 group-hover:ring-purple-500 dark:group-hover:ring-purple-400 group-hover:ring-offset-2 dark:group-hover:ring-offset-gray-900' : ''} transition-all duration-200 shadow-md`}>
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.fullName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${getAvatarGradient(user.id)}`}>
            <span className={`text-white font-bold ${avatarFontSizes[size]} select-none`}>
              {getInitials(user.fullName)}
            </span>
          </div>
        )}
      </div>

      {/* Online/Offline status indicator */}
      {shouldShowOnlineStatus && (
        <div className={`absolute ${statusSizeClass} ${
          isOnline
            ? 'theme-status-online shadow-lg shadow-green-500/30 dark:shadow-green-400/30'
            : 'theme-status-offline shadow-md shadow-gray-400/20 dark:shadow-gray-500/20'
        } border-white dark:border-gray-900 rounded-full transition-all duration-300 ease-in-out transform`}>
          {/* Pulse effect for online status */}
          {isOnline && (
            <div className={`absolute inset-0 ${statusSizeClass} bg-green-500 dark:bg-green-400 rounded-full animate-ping opacity-20`}></div>
          )}
        </div>
      )}
    </div>
  );
};

