import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { UserAvatar } from '../../../shared';
import type { UserResponse } from '../types';
import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  MessageCircle,
  UserPlus,
  MoreVertical,
  ExternalLink
} from 'lucide-react';

interface UserCardProps {
  user: UserResponse;
  currentUserId?: string;
  showActions?: boolean;
  variant?: 'card' | 'compact' | 'detailed';
  onFollow?: (userId: string) => void;
  onMessage?: (userId: string) => void;
}

export const UserCard: React.FC<UserCardProps> = ({
  user,
  currentUserId,
  showActions = true,
  variant = 'card',
  onFollow,
  onMessage
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const isOwnProfile = user.id === currentUserId;

  const handleViewProfile = () => {
    navigate(`/profile/${user.id}`);
  };

  const handleFollow = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFollow?.(user.id);
  };

  const handleMessage = (e: React.MouseEvent) => {
    e.stopPropagation();
    onMessage?.(user.id);
  };

  if (variant === 'compact') {
    return (
      <div
        className="flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
        onClick={handleViewProfile}
      >
        <UserAvatar
          user={user}
          size="sm"
          clickable={false}
          showOnlineStatus={true}
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {user.fullName}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
            {user.position || user.email}
          </p>
        </div>
        <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
          <MoreVertical className="w-4 h-4 text-gray-400" />
        </button>
      </div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-lg transition-all duration-300">
        {/* Header with gradient background */}
        <div className="h-20 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 relative">
          {user.background && (
            <img
              src={user.background}
              alt=""
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        </div>

        {/* Profile content */}
        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="flex items-end -mt-10 mb-4">
            <div className="relative">
              <UserAvatar
                user={user}
                size="xl"
                clickable={false}
                showOnlineStatus={true}
                className="border-4 border-white dark:border-gray-900 shadow-lg"
              />
            </div>
            <div className="ml-4 flex-1 pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {user.fullName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {user.position || t('user.teamMember')}
                  </p>
                </div>
                {showActions && !isOwnProfile && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleMessage}
                      className="p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleFollow}
                      className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bio */}
          {user.bio && (
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
              {user.bio}
            </p>
          )}

          {/* Contact Info */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <Mail className="w-4 h-4 mr-2" />
              <span className="truncate">{user.email}</span>
            </div>
            {user.phoneNumber && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <Phone className="w-4 h-4 mr-2" />
                <span>{user.phoneNumber}</span>
              </div>
            )}
            {user.address && (
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <MapPin className="w-4 h-4 mr-2" />
                <span className="truncate">{user.address}</span>
              </div>
            )}
            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
              <Calendar className="w-4 h-4 mr-2" />
              <span>Joined {new Date(user.createdAt).toLocaleDateString('vi-VN')}</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 py-3 border-t border-gray-100 dark:border-gray-800 mb-4">
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-900 dark:text-white">12</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Posts</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-900 dark:text-white">48</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Projects</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-900 dark:text-white">156</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Followers</div>
            </div>
          </div>

          {/* View Profile Button */}
          <button
            onClick={handleViewProfile}
            className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg transition-colors font-medium"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Profile</span>
          </button>
        </div>
      </div>
    );
  }

  // Default card variant
  return (
    <div
      className={`bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 cursor-pointer transition-all duration-300 ${isHovered ? 'shadow-lg scale-[1.02] dark:shadow-gray-900/50' : 'shadow-sm hover:shadow-md'
        }`}
      onClick={handleViewProfile}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <UserAvatar
            user={user}
            size="lg"
            clickable={false}
            showOnlineStatus={true}
          />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {user.fullName}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-300">
              {user.position || t('user.teamMember')}
            </p>
          </div>
        </div>
        {showActions && !isOwnProfile && (
          <button
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </button>
        )}
      </div>

      {/* Bio */}
      {user.bio && (
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-3">
          {user.bio}
        </p>
      )}

      {/* Contact Info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <Mail className="w-4 h-4 mr-2 text-gray-400" />
          <span className="truncate">{user.email}</span>
        </div>
        {user.phoneNumber && (
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Phone className="w-4 h-4 mr-2 text-gray-400" />
            <span>{user.phoneNumber}</span>
          </div>
        )}
        {user.address && (
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
            <span className="truncate">{user.address}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {showActions && !isOwnProfile && (
        <div className="flex space-x-2 pt-4 border-t border-gray-100 dark:border-gray-800">
          <button
            onClick={handleMessage}
            className="flex-1 flex items-center justify-center space-x-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg transition-colors text-sm font-medium"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Message</span>
          </button>
          <button
            onClick={handleFollow}
            className="flex-1 flex items-center justify-center space-x-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            <UserPlus className="w-4 h-4" />
            <span>Follow</span>
          </button>
        </div>
      )}

      {/* Join Date */}
      <div className="flex items-center justify-center text-xs text-gray-400 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
        <Calendar className="w-3 h-3 mr-1" />
        <span>Joined {new Date(user.createdAt).toLocaleDateString('vi-VN')}</span>
      </div>
    </div>
  );
};
