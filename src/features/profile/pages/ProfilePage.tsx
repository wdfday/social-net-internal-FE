import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useProfileStore } from '../stores';
import { useAuthStore } from '../../auth';
import type { UserResponse } from '../../users';
import { userService } from '../../users';
import { ToastContainer, Loading, ErrorDisplay, EmptyState, useUserPresence } from '../../../shared';
import type { ToastProps } from '../../../shared';
import { getInitials, getAvatarGradient } from '../../../shared/utils/avatar';
import { useConversationStore } from '../../chat/stores';
import type { ConversationCreateRequest } from '../../chat/types';
import type { ConversationType } from '../../../shared/types';
import { ChangePasswordModal, AvatarModal, BackgroundModal, AboutSection, UserPosts, UserPhotos } from '../components';
import { User, Camera, Calendar, Briefcase, Activity, Award, MessageCircle, Key } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user: currentUser, isLoading, error, fetchProfile } = useProfileStore();
  const { userRoles } = useAuthStore();
  const { conversations, createConversation, selectConversation, fetchMyConversations } = useConversationStore();
  const { isUserOnline } = useUserPresence();

  // Determine if viewing own profile or someone else's  
  const isOwnProfile = Boolean(!userId || (currentUser && userId === currentUser.id));

  // Helper function to validate UUID format
  const isValidUUID = (str: string) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(str);
  };

  // States
  const [targetUser, setTargetUser] = useState<UserResponse | null>(null);
  const [isLoadingTarget, setIsLoadingTarget] = useState(!isOwnProfile);
  const [targetError, setTargetError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'posts' | 'about' | 'photos' | 'activity'>('posts');

  // Modal states
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showBackgroundModal, setShowBackgroundModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  // Toast states
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const addToast = (message: string, type: ToastProps['type'] = 'info') => {
    const id = Math.random().toString(36).substring(2, 11);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // Get the user to display (own profile or target user)
  const displayUser = isOwnProfile ? currentUser : targetUser;
  const displayLoading = isOwnProfile ? isLoading : isLoadingTarget;
  const displayError = isOwnProfile ? error : targetError;

  // Fetch target user if viewing someone else's profile
  useEffect(() => {
    console.log('ProfilePage useEffect - userId:', userId, 'isOwnProfile:', isOwnProfile, 'currentUser:', currentUser);

    if (isOwnProfile) {
      // Fetch own profile if not loaded
      if (!currentUser) {
        console.log('Fetching own profile...');
        fetchProfile();
      }
    } else if (userId && isValidUUID(userId)) {
      // Fetch target user
      const fetchTargetUser = async () => {
        console.log('Fetching target user with ID:', userId);

        try {
          setIsLoadingTarget(true);
          setTargetError(null);

          const response = await userService.getUserById(userId);
          console.log('User service response:', response);

          if (response.code === 200 && response.data) {
            setTargetUser(response.data);
            console.log('Target user set:', response.data);
          } else {
            const errorMsg = response.message || 'Unable to load user information';
            console.error('API error:', errorMsg);
            setTargetError(errorMsg);
          }
        } catch (error: unknown) {
          console.error('Failed to fetch user profile:', error);
          const errorMessage = error instanceof Error ? error.message : 'Unable to load user information';
          setTargetError(errorMessage);
        } finally {
          setIsLoadingTarget(false);
        }
      };

      fetchTargetUser();
    } else if (userId && !isValidUUID(userId)) {
      console.error('Invalid UUID format for user ID:', userId);
      setTargetError('Invalid user ID format');
      setIsLoadingTarget(false);
    }
  }, [userId, isOwnProfile, currentUser, fetchProfile]);

  const handleModalSuccess = (message: string) => {
    addToast(message, 'success');
  };

  const handleModalError = (message: string) => {
    addToast(message, 'error');
  };

  const handlePasswordChangeSuccess = () => {
    // Optional: additional logic after password change
  };

  // Handle message button click - find or create direct conversation
  const handleMessageClick = async () => {
    if (!currentUser || !displayUser) return;

    try {
      // Ensure conversations are loaded
      if (conversations.length === 0) {
        await fetchMyConversations();
      }

      // Check if a direct conversation already exists with this user
      // Conversation name could be "User A & User B" or "User B & User A"
      const conversationName1 = `${currentUser.fullName} & ${displayUser.fullName}`;
      const conversationName2 = `${displayUser.fullName} & ${currentUser.fullName}`;

      const existingConversation = conversations.find(conv =>
        conv.conversationType === 'DIRECT' &&
        (conv.name === conversationName1 || conv.name === conversationName2)
      );

      if (existingConversation) {
        // Direct conversation already exists - navigate to it
        console.log('Found existing direct conversation:', existingConversation);
        selectConversation(existingConversation);
        navigate('/messages');
        addToast('Moved to conversation', 'success');
      } else {
        // Create new direct conversation
        const request: ConversationCreateRequest = {
          name: conversationName1,
          conversationType: 'DIRECT' as ConversationType,
          members: [{
            userId: displayUser.id,
            role: 'Member'
          }]
          // Backend will automatically add current user as creator
        };

        console.log('Creating new direct conversation:', request);
        const created = await createConversation(request);
        if (created) {
          selectConversation(created);
          navigate('/messages');
          addToast('Created a new conversation', 'success');
        }
      }
    } catch (error: unknown) {
      console.error('Failed to handle message click:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unable to create conversation';
      addToast(errorMessage, 'error');
    }
  };

  // Background update callback for BackgroundModal
  const handleBackgroundUpdate = async () => {
    if (isOwnProfile) {
      await fetchProfile();
    } else if (userId && isValidUUID(userId)) {
      // Re-fetch target user
      const response = await userService.getUserById(userId);
      if (response.code === 200 && response.data) {
        setTargetUser(response.data);
      }
    }
  };

  // Loading states
  if (displayLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Loading
          size="lg"
          text="Loading user information..."
          className="py-16"
        />
      </div>
    );
  }

  if (displayError) {
    return (
      <div className="max-w-7xl mx-auto p-4">
        <ErrorDisplay
          error={displayError}
          title="Error loading information"
          variant="card"
          size="lg"
          showRetry={false}
          className="max-w-md mx-auto"
        />
      </div>
    );
  }

  if (!displayUser) {
    return (
      <div className="max-w-7xl mx-auto p-4">
        <EmptyState
          icon="users"
          title="User not found"
          description="This user may have been deleted or does not exist."
          size="lg"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Cover Photo Section */}
      <div className="relative w-full h-72 sm:h-96 overflow-hidden bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600">
        {displayUser.background ? (
          <img
            src={displayUser.background}
            alt="Cover photo"
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500"></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30"></div>

        {isOwnProfile && (
          <button
            onClick={() => setShowBackgroundModal(true)}
            className="absolute bottom-6 right-6 z-10 flex items-center gap-2 px-4 py-2.5 bg-white/95 dark:bg-gray-800/95 text-gray-900 dark:text-gray-100 rounded-xl hover:bg-white dark:hover:bg-gray-800 transition-all shadow-xl backdrop-blur-md text-sm font-semibold border border-white/20 hover:scale-105 active:scale-95"
          >
            <Camera className="w-4 h-4" />
            <span>Edit Cover</span>
          </button>
        )}
      </div>

      {/* Profile Header Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 -mt-12 relative">
          {/* Avatar */}
          <div className="flex justify-center sm:justify-start px-8">
            <div className="relative -mt-16">
              {displayUser.avatar ? (
                <img
                  src={displayUser.avatar}
                  alt={displayUser.fullName}
                  className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 shadow-xl object-cover"
                />
              ) : (
                <div className={`w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 shadow-xl bg-gradient-to-br ${getAvatarGradient(displayUser.id)} flex items-center justify-center text-white text-4xl font-bold`}>
                  {getInitials(displayUser.fullName)}
                </div>
              )}

              {/* Online Status */}
              {!isOwnProfile && isUserOnline(displayUser.id) && (
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 border-4 border-white dark:border-gray-800 rounded-full"></div>
              )}
            </div>
          </div>

          {/* Profile Info */}
          <div className="px-8 pb-6 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              {/* Name and Bio */}
              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{displayUser.fullName}</h1>
                  {(displayUser as any).role === 'ADMIN' && (
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-full uppercase tracking-wider">
                      Admin
                    </span>
                  )}
                </div>

                <p className="text-gray-500 dark:text-gray-400 mb-3">@{(displayUser as any).username || displayUser.email.split('@')[0]}</p>

                {displayUser.bio && (
                  <p className="text-gray-700 dark:text-gray-300 mb-4 max-w-2xl">{displayUser.bio}</p>
                )}

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-sm text-gray-600 dark:text-gray-400">
                  {displayUser.position && (
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      <span>{displayUser.position}</span>
                    </div>
                  )}
                  {(displayUser as any).department && (
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      <span>{(displayUser as any).department}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {new Date(displayUser.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center sm:justify-end gap-2">
                {isOwnProfile ? (
                  <>
                    <button
                      onClick={() => setShowAvatarModal(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Change Avatar</span>
                    </button>
                    <button
                      onClick={() => setShowChangePasswordModal(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                    >
                      <Key className="w-3.5 h-3.5" />
                      <span>Password</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleMessageClick}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors text-sm font-medium shadow-sm hover:shadow-md"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Message</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pb-12">
        {/* Navigation Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
          <div className="flex items-center border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('posts')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors relative ${activeTab === 'posts'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
            >
              <Activity className="w-4 h-4" />
              <span>{t('profile.posts')}</span>
              {activeTab === 'posts' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors relative ${activeTab === 'about'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
            >
              <User className="w-4 h-4" />
              <span>{t('profile.about')}</span>
              {activeTab === 'about' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('photos')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors relative ${activeTab === 'photos'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
            >
              <Camera className="w-4 h-4" />
              <span>{t('profile.photos')}</span>
              {activeTab === 'photos' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors relative ${activeTab === 'activity'
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
            >
              <Award className="w-4 h-4" />
              <span>{t('profile.activity')}</span>
              {activeTab === 'activity' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
              )}
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'posts' && (
            <UserPosts
              userId={displayUser.id}
              userName={displayUser.fullName}
              isOwnProfile={isOwnProfile}
            />
          )}

          {activeTab === 'about' && (
            <AboutSection
              user={displayUser}
              isOwnProfile={isOwnProfile}
              userRoles={userRoles}
              onUpdate={async (formData) => {
                if (isOwnProfile && currentUser) {
                  try {
                    if (formData) {
                      // Call update API first
                      await userService.updateMyProfile(formData);
                      // Then refresh profile to get updated data
                      await fetchProfile();
                      addToast('Profile updated successfully!', 'success');
                    }
                  } catch (error: any) {
                    addToast(error.message || 'Failed to update profile', 'error');
                    throw error; // Re-throw so AboutSection can handle it
                  }
                }
              }}
              onError={(message) => addToast(message, 'error')}
            />
          )}

          {activeTab === 'photos' && (
            <UserPhotos
              userId={displayUser.id}
              userName={displayUser.fullName}
            />
          )}

          {activeTab === 'activity' && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-8 text-center text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
              <Activity className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
              <p>{t('common.comingSoon')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {isOwnProfile && (
        <>
          <AvatarModal
            showAvatarModal={showAvatarModal}
            onCloseAvatarModal={() => setShowAvatarModal(false)}
            onSuccess={handleModalSuccess}
            onError={handleModalError}
          />

          <BackgroundModal
            isOpen={showBackgroundModal}
            onClose={() => setShowBackgroundModal(false)}
            onSuccess={handleModalSuccess}
            onError={handleModalError}
            targetType="GLOBAL"
            targetId={displayUser.id}
            targetName={displayUser.fullName}
            onBackgroundUpdate={handleBackgroundUpdate}
          />

          <ChangePasswordModal
            isOpen={showChangePasswordModal}
            onClose={() => setShowChangePasswordModal(false)}
            onSuccess={handlePasswordChangeSuccess}
          />
        </>
      )}

      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </div>
  );
};
