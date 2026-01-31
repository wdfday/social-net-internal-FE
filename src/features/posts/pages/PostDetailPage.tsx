import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePostStore, useCommentStore } from '../stores';
import { PostCard, CommentForm, ReactionButton, ReactionList } from '../components';
import { useAuthorization, ToastContainer, Loading, ErrorDisplay, UserAvatar, UserName, formatDateLong } from '../../../shared';
import { useUser } from '../../users/hooks/useUserCache';
import type { ToastProps } from '../../../shared';
import type { PostResponse, CommentResponse } from '../types';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';

// Separate component for comment item to use hooks properly
const CommentItem: React.FC<{
  comment: CommentResponse;
  currentUserId?: string;
  onEdit: (commentId: string) => void;
  onDelete: (commentId: string) => void;
}> = ({ comment, currentUserId, onEdit, onDelete }) => {
  const commentAuthor = useUser(comment.authorId);
  const isCommentOwner = currentUserId === comment.authorId;

  return (
    <div className="flex items-start space-x-3">
      <UserAvatar
        user={{
          id: commentAuthor.user?.id || comment.authorId,
          fullName: commentAuthor.user?.fullName || 'User',
          avatar: commentAuthor.user?.avatar
        }}
        size="md"
      />
      <div className="flex-1">
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <UserName
                user={{
                  id: commentAuthor.user?.id || comment.authorId,
                  fullName: commentAuthor.user?.fullName || 'User'
                }}
                className="font-medium theme-text"
              />
              <span className="text-sm theme-text-secondary">
                {formatDateLong(comment.createdAt)}
              </span>
            </div>

            {isCommentOwner && (
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => onEdit(comment.id)}
                  className="theme-text-secondary hover:text-purple-600 dark:hover:text-purple-400 p-1"
                >
                  <Edit className="w-3 h-3" />
                </button>
                <button
                  onClick={() => onDelete(comment.id)}
                  className="theme-text-secondary hover:text-red-600 dark:hover:text-red-400 p-1"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          <div className="theme-text whitespace-pre-wrap">
            {comment.body}
          </div>

          {/* Comment Reactions */}
          <div className="mt-3 space-y-2">
            <ReactionList targetId={comment.id} targetType="COMMENT" />
            <ReactionButton
              targetId={comment.id}
              targetType="COMMENT"
              compact={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const PostDetailPage: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const { user } = useAuthorization();
  const { currentPost, fetchPostById, updatePost, deletePost, isLoading: postLoading, error: postError } = usePostStore();
  const { comments, fetchCommentsByPost, createComment, updateComment, deleteComment, isLoading: commentLoading } = useCommentStore();

  // Toast states
  const [toasts, setToasts] = useState<ToastProps[]>([]);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);

  const addToast = (message: string, type: ToastProps['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  useEffect(() => {
    if (postId) {
      fetchPostById(postId);
      fetchCommentsByPost(postId);
    }
  }, [postId]);

  const isOwner = user?.id === currentPost?.authorId;

  const handleEditPost = () => {
    setShowEditForm(true);
  };

  const handleDeletePost = async () => {
    if (!currentPost) return;

    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await deletePost(currentPost.id);
        addToast('Post deleted successfully!', 'success');
        // TODO: Navigate back to posts list
      } catch (error: any) {
        addToast(error.message || 'Failed to delete post', 'error');
      }
    }
  };

  const handleCommentSuccess = (message: string) => {
    addToast(message, 'success');
  };

  const handleCommentError = (message: string) => {
    addToast(message, 'error');
  };

  const handleEditComment = (commentId: string) => {
    setEditingCommentId(commentId);
  };

  const handleDeleteComment = async (commentId: string) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await deleteComment(commentId);
        addToast('Comment deleted successfully!', 'success');
      } catch (error: any) {
        addToast(error.message || 'Failed to delete comment', 'error');
      }
    }
  };

  if (postLoading) {
    return (
      <div className="min-h-screen theme-bg flex items-center justify-center">
        <Loading className="text-2xl" />
      </div>
    );
  }

  if (postError || !currentPost) {
    return (
      <div className="min-h-screen theme-bg flex items-center justify-center">
        <ErrorDisplay
          message={postError || 'Post not found'}
          onRetry={() => postId && fetchPostById(postId)}
        />
      </div>
    );
  }

  const postComments = comments.filter(comment => comment.postId === currentPost.id);

  return (
    <div className="min-h-screen theme-bg">
      <div className="max-w-[1400px] mx-auto p-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link
            to="/posts"
            className="flex items-center space-x-2 text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Posts</span>
          </Link>

          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold theme-text">Post Details</h1>

            {isOwner && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleEditPost}
                  className="flex items-center space-x-1 theme-text-secondary hover:text-purple-600 dark:hover:text-purple-400 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={handleDeletePost}
                  className="flex items-center space-x-1 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Post */}
        <div className="mb-6">
          <PostCard
            post={currentPost}
            showComments={false}
          />
        </div>

        {/* Comments Section */}
        <div className="theme-card rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold theme-text mb-4">
            Comments ({postComments.length})
          </h2>

          {/* Comment Form */}
          <div className="mb-6">
            <CommentForm
              postId={currentPost.id}
              onSuccess={handleCommentSuccess}
              onError={handleCommentError}
            />
          </div>

          {/* Comments List */}
          {commentLoading && postComments.length === 0 ? (
            <Loading className="py-8" />
          ) : postComments.length > 0 ? (
            <div className="space-y-4">
              {postComments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  currentUserId={user?.id}
                  onEdit={handleEditComment}
                  onDelete={handleDeleteComment}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 theme-text-secondary">
              No comments yet. Be the first to comment!
            </div>
          )}
        </div>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </div>
  );
};
