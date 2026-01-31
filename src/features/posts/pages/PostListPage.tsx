import React, { useState } from 'react';
import { BaseModal, Button } from '../../../shared';
import { PostList, PostCreateForm } from '../components';
import { usePostStore } from '../stores';
import { useProfileStore } from '../../profile';
import { ToastContainer } from '../../../shared';
import type { ToastProps } from '../../../shared';
import type { PostResponse } from '../types';
import { MessageSquare, Trash2, AlertTriangle } from 'lucide-react';

export const PostListPage: React.FC = () => {
  const { user } = useProfileStore();
  const { posts, deletePost } = usePostStore();

  // Toast states
  const [toasts, setToasts] = useState<ToastProps[]>([]);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    isOpen: boolean;
    post: PostResponse | null;
  }>({ isOpen: false, post: null });

  const addToast = (message: string, type: ToastProps['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const handleCreateSuccess = (message: string) => {
    addToast(message, 'success');
  };

  const handleCreateError = (message: string) => {
    addToast(message, 'error');
  };

  const handlePostEdit = (_post: PostResponse) => {
    // TODO: Implement post editing modal
    addToast('Post editing feature coming soon!', 'info');
  };

  const handlePostDelete = (post: PostResponse) => {
    setDeleteConfirmModal({ isOpen: true, post });
  };

  const confirmDelete = async () => {
    if (!deleteConfirmModal.post) return;

    try {
      await deletePost(deleteConfirmModal.post.id);
      addToast('Post deleted successfully!', 'success');
      setDeleteConfirmModal({ isOpen: false, post: null });
    } catch (error: any) {
      addToast(error.message || 'Failed to delete post', 'error');
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmModal({ isOpen: false, post: null });
  };

  const handlePostViewDetail = (post: PostResponse) => {
    // Navigate to post detail page
    window.location.href = `/posts/${post.id}`;
  };

  return (
    <>
      <div className="px-4 py-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-lg gradient-primary">
                  <MessageSquare className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                    Newsfeed
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Share what's happening</p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Container */}
          <div className="bg-white dark:bg-gray-800/50 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden backdrop-blur-sm">
            {/* Stats Bar */}
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
              <div className="flex gap-3">
                <div className="flex items-center gap-2 bg-white dark:bg-gray-800 text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-purple-900/50 rounded-xl px-4 py-2.5 shadow-sm">
                  <span className="text-sm font-bold">{posts.length}</span>
                  <span className="text-xs font-medium text-purple-600/80 dark:text-purple-400/80">posts</span>
                </div>
                <div className="flex items-center gap-2 bg-white dark:bg-gray-800 text-green-700 dark:text-green-400 border border-green-100 dark:border-green-900/50 rounded-xl px-4 py-2.5 shadow-sm">
                  <span className="text-sm font-bold">{user?.fullName ? user.fullName.split(' ').slice(-1)[0] : 'You'}</span>
                  <span className="text-xs font-medium text-green-600/80 dark:text-green-400/80">online</span>
                </div>
              </div>
            </div>

            {/* Quick Post Creator */}
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
              <PostCreateForm
                visibility="GLOBAL"
                onSuccess={handleCreateSuccess}
                onError={handleCreateError}
              />
            </div>

            {/* Posts List */}
            <div className="p-6 bg-gray-50/50 dark:bg-gray-900/50">
              <PostList
                visibility="GLOBAL"
                showCreateForm={false}
                onPostEdit={handlePostEdit}
                onPostDelete={handlePostDelete}
                onPostViewDetail={handlePostViewDetail}
              />
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <BaseModal
          isOpen={deleteConfirmModal.isOpen}
          onClose={cancelDelete}
          size="sm"
        >
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold theme-text">Delete Post</h3>
                <p className="text-sm theme-text-secondary">This action cannot be undone</p>
              </div>
            </div>

            {deleteConfirmModal.post && (
              <div className="mb-6">
                <p className="theme-text">
                  Are you sure you want to delete this post?
                </p>
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <p className="text-sm theme-text-secondary line-clamp-2">
                    {deleteConfirmModal.post.body}
                  </p>
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={cancelDelete}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 text-white flex items-center justify-center space-x-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </Button>
            </div>
          </div>
        </BaseModal>

        {/* Toast Notifications */}
        <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
      </div>
    </>
  );
};
