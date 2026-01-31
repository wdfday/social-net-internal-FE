import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserAvatar } from './UserAvatar';
import type { UserResponse } from '../../features/users';
import { 
  MapPin, 
  Calendar, 
  Briefcase, 
  Mail, 
  Phone,
  Award,
  Users,
  UserPlus,
  ExternalLink
} from 'lucide-react';

interface UserProfileCardProps {
  user: UserResponse;
  currentUserId?: string;
  showStats?: boolean;
  showActions?: boolean;
  className?: string;
}

export const UserProfileCard: React.FC<UserProfileCardProps> = ({
  user,
  currentUserId,
  showStats = true,
  showActions = true,
  className = ''
}) => {
  const navigate = useNavigate();
  const isOwnProfile = user.id === currentUserId;

  const handleViewProfile = () => {
    navigate(`/profile/${user.id}`);
  };

  const handleMessage = () => {
    // TODO: Implement messaging
    console.log('Message user:', user.id);
  };

  const handleFollow = () => {
    // TODO: Implement following
    console.log('Follow user:', user.id);
  };

  return (
    <div className={`theme-card-hover overflow-hidden rounded-2xl ${className}`}>
      {/* Cover Image */}
      <div className="h-24 relative overflow-hidden">
        {user.background ? (
          <img
            src={user.background}
            alt=""
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 dark:from-purple-600 dark:via-purple-700 dark:to-purple-800"></div>
        )}
        <div className="absolute inset-0 bg-black/20 dark:bg-black/40"></div>
      </div>

      <div className="px-6 pb-6">
        {/* Profile Section */}
        <div className="flex items-start -mt-12 mb-4">
          <UserAvatar
            user={user}
            size="xl"
            clickable={false}
            showOnlineStatus={true}
            className="border-4 border-white dark:border-gray-800 shadow-lg"
          />
          <div className="ml-4 flex-1 pt-8">
            <div className="flex items-start justify-between">
              <div>
                <h3
                  className="text-xl font-bold theme-text-primary cursor-pointer theme-text-purple-hover transition-colors"
                  onClick={handleViewProfile}
                >
                  {user.fullName}
                </h3>
                <p className="theme-text-tertiary text-sm">
                  {user.position || 'Team Member'}
                </p>
              </div>
              {showActions && !isOwnProfile && (
                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={handleFollow}
                    className="p-2 theme-btn-primary rounded-lg"
                    title="Follow"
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
          <p className="theme-text-secondary text-sm mb-4 leading-relaxed line-clamp-3">
            {user.bio}
          </p>
        )}

        {/* Contact Information */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm theme-text-secondary">
            <Mail className="w-4 h-4 mr-2 theme-icon-purple" />
            <span className="truncate">{user.email}</span>
          </div>
          {user.phoneNumber && (
            <div className="flex items-center text-sm theme-text-secondary">
              <Phone className="w-4 h-4 mr-2 theme-icon-purple" />
              <span>{user.phoneNumber}</span>
            </div>
          )}
          {user.address && (
            <div className="flex items-center text-sm theme-text-secondary">
              <MapPin className="w-4 h-4 mr-2 theme-icon-purple" />
              <span className="truncate">{user.address}</span>
            </div>
          )}
          <div className="flex items-center text-sm theme-text-secondary">
            <Calendar className="w-4 h-4 mr-2 theme-icon-purple" />
            <span>Joined {new Date(user.createdAt).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric'
            })}</span>
          </div>
        </div>

        {/* Stats */}
        {showStats && (
          <div className="grid grid-cols-3 gap-4 py-3 theme-divider mb-4">
            <div className="text-center">
              <div className="text-lg font-semibold theme-text-primary">24</div>
              <div className="text-xs theme-text-muted">Posts</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold theme-text-primary">89</div>
              <div className="text-xs theme-text-muted">Followers</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold theme-text-primary">156</div>
              <div className="text-xs theme-text-muted">Following</div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={handleViewProfile}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 theme-btn-primary"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Profile</span>
          </button>

          {!isOwnProfile && (
            <button
              onClick={handleFollow}
              className="w-full flex items-center justify-center space-x-1 py-2 px-3 theme-btn-purple text-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>Follow</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
