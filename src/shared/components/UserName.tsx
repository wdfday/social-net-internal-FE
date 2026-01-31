import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserResponse } from '../../features/users';
import { UserAvatar } from './UserAvatar';

interface UserNameProps {
  user: UserResponse | {
    id: string | number;
    fullName: string;
    position?: string;
    email?: string;
    avatar?: string;
    phoneNumber?: string;
    bio?: string;
  };
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showPosition?: boolean;
  showEmail?: boolean;
  showTime?: boolean;
  time?: string;
  clickable?: boolean;
  className?: string;
  layout?: 'horizontal' | 'vertical';
  variant?: 'default' | 'card' | 'minimal';
  showHoverProfile?: boolean;
}

const textSizeConfig = {
  sm: {
    name: 'text-sm',
    detail: 'text-xs'
  },
  md: {
    name: 'text-base',
    detail: 'text-sm'
  },
  lg: {
    name: 'text-lg',
    detail: 'text-sm'
  },
  xl: {
    name: 'text-xl',
    detail: 'text-base'
  }
};

// Profile Card Component
const ProfileCard: React.FC<{ user: any; onClose: () => void }> = ({ user, onClose }) => {
  return (
    <div className="absolute z-50 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 min-w-[280px] max-w-[320px] transform -translate-x-1/2 left-1/2 top-full mt-2">
      {/* Arrow */}
      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
        <div className="w-4 h-4 bg-white dark:bg-gray-800 border-l border-t border-gray-200 dark:border-gray-700 transform rotate-45"></div>
      </div>

      {/* Close Button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Profile Content */}
      <div className="flex flex-col items-center text-center space-y-3">
        {/* Avatar */}
        <UserAvatar
          user={user}
          size="lg"
          className="ring-2 ring-blue-100"
        />

        {/* Basic Info */}
        <div className="space-y-1">
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
            {user.fullName}
          </h3>
          {user.position && (
            <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">
              {user.position}
            </p>
          )}
        </div>

        {/* Contact Info */}
        <div className="w-full space-y-2 text-left">
          {user.email && (
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
              <span className="w-4 h-4 flex-shrink-0">📧</span>
              <span className="truncate">{user.email}</span>
            </div>
          )}
          {user.phoneNumber && (
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
              <span className="w-4 h-4 flex-shrink-0">📱</span>
              <span>{user.phoneNumber}</span>
            </div>
          )}
        </div>

        {/* Bio */}
        {user.bio && (
          <div className="w-full">
            <p className="text-sm text-gray-600 dark:text-gray-300 text-left line-clamp-3">
              {user.bio}
            </p>
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={() => window.open(`/profile/${user.id}`, '_blank')}
          className="w-full bg-blue-600 text-white text-sm font-medium py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
        >
          Xem profile
        </button>
      </div>
    </div>
  );
};

export const UserName: React.FC<UserNameProps> = ({
  user,
  size = 'md',
  showPosition = false,
  showEmail = false,
  showTime = false,
  time,
  clickable = true,
  className = '',
  layout = 'horizontal',
  variant = 'default',
  showHoverProfile = false
}) => {
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [hoverTimer, setHoverTimer] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Early return if user is null/undefined
  if (!user) {
    return (
      <span className="text-sm text-gray-500 dark:text-gray-400">Không có thông tin</span>
    );
  }

  const userName = user.fullName || 'Unknown User';
  const config = textSizeConfig[size];
  const isVertical = layout === 'vertical';

  const handleClick = () => {
    if (clickable && user.id) {
      navigate(`/profile/${user.id}`);
    }
  };

  const handleMouseEnter = () => {
    if (showHoverProfile) {
      const timer = setTimeout(() => {
        setShowProfile(true);
      }, 500); // Delay 500ms before showing
      setHoverTimer(timer);
    }
  };

  const handleMouseLeave = () => {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      setHoverTimer(null);
    }
    setShowProfile(false);
  };

  // Click outside to close profile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowProfile(false);
      }
    };

    if (showProfile) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showProfile]);

  // Different styling based on variant
  const getVariantClasses = () => {
    switch (variant) {
      case 'card':
        return 'bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4 hover:shadow-md transition-all';
      case 'minimal':
        return 'bg-transparent';
      default:
        return showHoverProfile ? 'rounded p-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors' : '';
    }
  };

  const textAlignClasses = isVertical ? 'text-center' : 'text-left';

  const baseClasses = isVertical
    ? `flex flex-col items-center ${textAlignClasses} space-y-1 ${className}`
    : `flex flex-col ${textAlignClasses} space-y-1 ${className}`;

  const containerClasses = clickable
    ? `${baseClasses} ${getVariantClasses()} cursor-pointer group relative`
    : `${baseClasses} ${getVariantClasses()} relative`;

  return (
    <div
      ref={containerRef}
      className={containerClasses}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* User Name with Position inline (for card variant) */}
      {variant === 'card' ? (
        <div className="flex items-center space-x-2 max-w-full">
          <h3 className={`font-semibold text-gray-900 dark:text-white ${config.name} ${clickable ? 'group-hover:text-blue-600 dark:group-hover:text-blue-400' : ''} transition-colors truncate flex-shrink-0`}>
            {userName}
          </h3>
          {showPosition && user.position && (
            <span className={`text-gray-600 dark:text-gray-400 ${config.detail} truncate flex-shrink font-medium`}>
              • {user.position}
            </span>
          )}
        </div>
      ) : (
        // Default name display
        <p className={`font-medium text-gray-900 dark:text-white ${config.name} ${clickable ? 'group-hover:text-blue-600 dark:group-hover:text-blue-400' : ''} transition-colors truncate leading-tight`}>
          {userName}
        </p>
      )}

      {/* Time - right under name */}
      {showTime && time && (
        <p className={`text-gray-500 dark:text-gray-400 ${config.detail} truncate max-w-full`}>
          {time}
        </p>
      )}

      {/* Position (for non-card variants) */}
      {showPosition && user.position && variant !== 'card' && (
        <p className={`text-gray-500 dark:text-gray-400 ${config.detail} truncate mt-0.5`}>
          {user.position}
        </p>
      )}

      {/* Email */}
      {showEmail && user.email && (
        <p className={`text-gray-500 dark:text-gray-400 ${config.detail} truncate mt-0.5`}>
          {user.email}
        </p>
      )}

      {/* Additional info badges (for card variant) */}
      {variant === 'card' && (showPosition || showEmail) && (
        <div className="flex flex-wrap gap-1 mt-2">
          {showPosition && user.position && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium">
              {user.position}
            </span>
          )}
        </div>
      )}

      {/* Hover Profile Card */}
      {showProfile && showHoverProfile && (
        <ProfileCard
          user={user}
          onClose={() => setShowProfile(false)}
        />
      )}
    </div>
  );
};

