import React, { useEffect } from 'react';
import { usePostStore } from '../../posts/stores';
import { useAuthStore } from '../../auth';
import { PostCard } from '../../posts/components';
import { Loading } from '../../../shared';

interface UserPostsProps {
  userId: string;
  userName: string;
  isOwnProfile?: boolean;
}

export const UserPosts: React.FC<UserPostsProps> = ({
  userId,
  userName,
  isOwnProfile = false
}) => {
  const { posts, isLoading, error, fetchGlobalPostsByUser } = usePostStore();
  const { isAuthenticated, accessToken } = useAuthStore();

  useEffect(() => {
    // Wait for authentication to be fully ready
    if (userId && isAuthenticated && accessToken) {
      fetchGlobalPostsByUser(userId);
    }
  }, [userId, isAuthenticated, accessToken, fetchGlobalPostsByUser]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Loading
          size="md"
          text="Loading posts..."
          className="py-8"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Error loading posts</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => fetchGlobalPostsByUser(userId)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            {isOwnProfile ? "No posts yet" : `${userName} has no posts yet`}
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            {isOwnProfile
              ? "Share something to get started!"
              : `${userName} hasn't shared any posts on FlowX yet.`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Posts header */}

      {/* Posts list */}
      <div className="space-y-6">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            maxComments={3}
          />
        ))}
      </div>
    </div>
  );
};
