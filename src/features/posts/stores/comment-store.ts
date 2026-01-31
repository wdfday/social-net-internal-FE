import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CommentResponse, CommentCreateRequest, CommentUpdateRequest } from '../types';
import { useAuthStore } from '../../auth';
import { commentService } from '../services';

interface CommentState {
  // State
  comments: CommentResponse[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setComments: (comments: CommentResponse[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Data fetching
  fetchCommentsByPost: (postId: string) => Promise<void>;
  
  // CRUD operations
  createComment: (request: CommentCreateRequest) => Promise<CommentResponse>;
  updateComment: (id: string, request: CommentUpdateRequest) => Promise<CommentResponse>;
  deleteComment: (id: string) => Promise<void>;
  
  // Utility
  addComment: (comment: CommentResponse) => void;
  updateCommentInList: (updatedComment: CommentResponse) => void;
  removeComment: (id: string) => void;
  clearComments: () => void;
}

export const useCommentStore = create<CommentState>()(
  persist(
    (set, get) => ({
      // Initial state
      comments: [],
      isLoading: false,
      error: null,

      // Actions
      setComments: (comments) => {
        set({ comments, error: null });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setError: (error) => {
        set({ error });
      },

      // Data fetching
      fetchCommentsByPost: async (postId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await commentService.getCommentsByPost(postId);
          
          if (response.code === 200 && response.data) {
            const newComments = response.data || [];
            // Replace comments for this post
            set((state) => ({
              comments: [
                ...state.comments.filter(c => c.postId !== postId),
                ...newComments
              ],
              isLoading: false
            }));

            // Prefetch comment authors into cache
            const { userCacheService } = await import('../../users/services/user-cache.service');
            const authorIds = new Set<string>();
            newComments.forEach(comment => {
              if (comment.authorId) authorIds.add(comment.authorId);
            });
            if (authorIds.size > 0) {
              void userCacheService.getUsersByIds(Array.from(authorIds));
            }
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch comments';
          set({ error: errorMessage, isLoading: false });
        }
      },

      // CRUD operations
      createComment: async (request: CommentCreateRequest) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          throw new Error('No access token');
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await commentService.createComment(request);
          
          if ((response.code === 200 || response.code === 201) && response.data) {
            const newComment = response.data;
            set((state) => ({
              comments: [newComment, ...state.comments],
              isLoading: false
            }));
            return newComment;
          }
          throw new Error(response.message || 'Failed to create comment');
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to create comment';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      updateComment: async (id: string, request: CommentUpdateRequest) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          throw new Error('No access token');
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await commentService.updateComment(id, request);
          
          if (response.code === 200 && response.data) {
            const updatedComment = response.data;
            get().updateCommentInList(updatedComment);
            set({ isLoading: false });
            return updatedComment;
          }
          throw new Error(response.message || 'Failed to update comment');
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to update comment';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      deleteComment: async (id: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          throw new Error('No access token');
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await commentService.deleteComment(id);
          
          if (response.code === 200) {
            get().removeComment(id);
            set({ isLoading: false });
          } else {
            throw new Error(response.message || 'Failed to delete comment');
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to delete comment';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      // Utility methods
      addComment: (comment) => {
        set((state) => ({
          comments: [comment, ...state.comments]
        }));
      },

      updateCommentInList: (updatedComment) => {
        set((state) => ({
          comments: state.comments.map(comment => 
            comment.id === updatedComment.id ? updatedComment : comment
          )
        }));
      },

      removeComment: (id) => {
        set((state) => ({
          comments: state.comments.filter(comment => comment.id !== id)
        }));
      },

      clearComments: () => {
        set({ 
          comments: [], 
          error: null, 
          isLoading: false 
        });
      }
    }),
    {
      name: 'comment-storage',
      partialize: (state) => ({ 
        comments: state.comments
      }),
    }
  )
);

