import React, { useEffect, useState, useCallback } from 'react';
import { usePostStore } from '../stores';
import { useAuthStore } from '../../auth';
import { PostCard } from './PostCard';
import { ErrorDisplay } from '../../../shared';
import type { PostResponse } from '../types';

interface PostListProps {
  visibility?: 'GLOBAL' | 'PROJECT';
  projectId?: string;
  showCreateForm?: boolean;
  onPostEdit?: (post: PostResponse) => void;
  onPostDelete?: (post: PostResponse) => void;
  onPostViewDetail?: (post: PostResponse) => void;
  className?: string;
}

export const PostList: React.FC<PostListProps> = ({
  visibility = 'GLOBAL',
  projectId,
  showCreateForm = true,
  onPostEdit,
  onPostDelete,
  onPostViewDetail,
  className = ""
}) => {
  const { 
    posts, 
    isLoading, 
    error, 
    fetchMyFeed, 
    fetchPostsByProject,
    clearPosts 
  } = usePostStore();
  
  const { isAuthenticated, accessToken } = useAuthStore();
  
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const loadPosts = useCallback(async () => {
    // Wait for authentication to be fully ready
    if (!isAuthenticated || !accessToken) {
      console.log('[PostList] loadPosts - skipping, not authenticated yet');
      return;
    }
    
    try {
      console.log('[PostList] loadPosts - visibility:', visibility, 'projectId:', projectId);
      if (visibility === 'PROJECT' && projectId) {
        await fetchPostsByProject(projectId);
      } else {
        // For GLOBAL visibility, fetch news feed (GLOBAL + PROJECT posts from user's projects)
        console.log('[PostList] loadPosts - calling fetchMyFeed...');
        await fetchMyFeed();
      }
    } catch (error) {
      console.error('[PostList] Failed to load posts:', error);
    }
  }, [visibility, projectId, isAuthenticated, accessToken, fetchPostsByProject, fetchMyFeed]);

  useEffect(() => {
    console.log('[PostList] useEffect - mounting, isAuthenticated:', isAuthenticated, 'accessToken:', accessToken ? 'exists' : 'missing');
    loadPosts();
  }, [loadPosts]);

  const loadMore = async () => {
    if (!hasMore || isLoading) return;
    
    const nextPage = page + 1;
    setPage(nextPage);
    
    try {
      if (visibility === 'PROJECT' && projectId) {
        await fetchPostsByProject(projectId);
      } else {
        await fetchMyFeed();
      }
    } catch (error) {
      console.error('Failed to load more posts:', error);
      setPage(page); // Revert page on error
    }
  };

  if (error) {
    return (
      <div className={className}>
        <ErrorDisplay 
          error={error} 
          onRetry={loadPosts}
          className="my-4"
        />
      </div>
    );
  }

  if (isLoading && posts.length === 0) {
    return (
      <div className={className}>
        <div className="my-6 space-y-3">
          <div className="h-6 bg-gray-200 rounded w-40 animate-pulse" />
          <div className="bg-white border rounded-2xl p-6 shadow">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-3 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-3 animate-pulse" />
            <div className="h-48 bg-gray-200 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      {/* Post Cards */}
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onEdit={onPostEdit}
          onDelete={onPostDelete}
          onViewDetail={onPostViewDetail}
          showComments={true}
        />
      ))}

      {/* Load More Button */}
      {hasMore && (
        <div className="flex justify-center py-4">
          <button
            onClick={loadMore}
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 shadow-sm"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Loading...</span>
              </>
            ) : (
              <span>Load More</span>
            )}
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && posts.length === 0 && (
        <div className="text-center py-10">
          <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
            <span className="text-blue-600 text-xl">💬</span>
          </div>
          <div className="text-gray-700 text-lg mb-1">Chưa có bài viết nào</div>
          <div className="text-gray-500 text-sm">
            {visibility === 'GLOBAL' 
              ? "Be the first to share something!"
              : "This project has no posts yet. Start the conversation!"
            }
          </div>
        </div>
      )}
    </div>
  );
};

