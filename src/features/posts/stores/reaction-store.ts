import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReactionResponse, ReactionCreateRequest, ReactionSummary } from '../../../shared/types/reaction';
import { useAuthStore } from '../../auth';
import { reactionService } from '../services';

interface ReactionState {
  // State
  postReactions: Record<string, ReactionResponse[]>; // postId -> reactions[]
  commentReactions: Record<string, ReactionResponse[]>; // commentId -> reactions[]
  postSummaries: Record<string, ReactionSummary>; // postId -> summary
  commentSummaries: Record<string, ReactionSummary>; // commentId -> summary
  userPostReactions: Record<string, ReactionResponse | null>; // postId -> user reaction
  userCommentReactions: Record<string, ReactionResponse | null>; // commentId -> user reaction
  isLoading: boolean;
  error: string | null;

  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Reaction operations
  addOrUpdateReaction: (data: ReactionCreateRequest) => Promise<ReactionResponse>;
  removePostReaction: (postId: string) => Promise<void>;
  removeCommentReaction: (commentId: string) => Promise<void>;

  // Data fetching
  fetchPostReactions: (postId: string) => Promise<void>;
  fetchCommentReactions: (commentId: string) => Promise<void>;
  fetchPostReactionSummary: (postId: string) => Promise<void>;
  fetchCommentReactionSummary: (commentId: string) => Promise<void>;
  fetchUserPostReaction: (postId: string) => Promise<void>;
  fetchUserCommentReaction: (commentId: string) => Promise<void>;

  // Utility methods
  getPostReactions: (postId: string) => ReactionResponse[];
  getCommentReactions: (commentId: string) => ReactionResponse[];
  getPostSummary: (postId: string) => ReactionSummary | null;
  getCommentSummary: (commentId: string) => ReactionSummary | null;
  getUserPostReaction: (postId: string) => ReactionResponse | null;
  getUserCommentReaction: (commentId: string) => ReactionResponse | null;
  clearPostReactions: (postId: string) => void;
  clearCommentReactions: (commentId: string) => void;
  clearAllReactions: () => void;
}

export const useReactionStore = create<ReactionState>()(
  persist(
    (set, get) => ({
      // Initial state
      postReactions: {},
      commentReactions: {},
      postSummaries: {},
      commentSummaries: {},
      userPostReactions: {},
      userCommentReactions: {},
      isLoading: false,
      error: null,

      // Actions
      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setError: (error) => {
        set({ error });
      },

      // Reaction operations
      addOrUpdateReaction: async (data: ReactionCreateRequest) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          throw new Error('No access token');
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await reactionService.addOrUpdateReaction(data);
          
          if (response.code === 200 && response.data) {
            const reaction = response.data;
            
            // Update local state
            if (data.postId) {
              const currentReactions = get().postReactions[data.postId] || [];
              const existingIndex = currentReactions.findIndex(r => r.userId === reaction.userId);
              
              let updatedReactions;
              if (existingIndex >= 0) {
                updatedReactions = [...currentReactions];
                updatedReactions[existingIndex] = reaction;
              } else {
                updatedReactions = [...currentReactions, reaction];
              }
              
              set(state => ({
                postReactions: {
                  ...state.postReactions,
                  [data.postId!]: updatedReactions
                },
                userPostReactions: {
                  ...state.userPostReactions,
                  [data.postId!]: reaction
                },
                isLoading: false
              }));
              
              // Refresh summary
              get().fetchPostReactionSummary(data.postId);
            }
            
            if (data.commentId) {
              const currentReactions = get().commentReactions[data.commentId] || [];
              const existingIndex = currentReactions.findIndex(r => r.userId === reaction.userId);
              
              let updatedReactions;
              if (existingIndex >= 0) {
                updatedReactions = [...currentReactions];
                updatedReactions[existingIndex] = reaction;
              } else {
                updatedReactions = [...currentReactions, reaction];
              }
              
              set(state => ({
                commentReactions: {
                  ...state.commentReactions,
                  [data.commentId!]: updatedReactions
                },
                userCommentReactions: {
                  ...state.userCommentReactions,
                  [data.commentId!]: reaction
                },
                isLoading: false
              }));
              
              // Refresh summary
              get().fetchCommentReactionSummary(data.commentId);
            }
            
            return reaction;
          }
          throw new Error(response.message || 'Failed to add reaction');
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to add reaction';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      removePostReaction: async (postId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          throw new Error('No access token');
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await reactionService.removePostReaction(postId);
          
          if (response.code === 200) {
            set(state => ({
              postReactions: {
                ...state.postReactions,
                [postId]: (state.postReactions[postId] || []).filter(r => r.userId !== useAuthStore.getState().user?.id)
              },
              userPostReactions: {
                ...state.userPostReactions,
                [postId]: null
              },
              isLoading: false
            }));
            
            // Refresh summary
            get().fetchPostReactionSummary(postId);
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to remove reaction';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      removeCommentReaction: async (commentId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          throw new Error('No access token');
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await reactionService.removeCommentReaction(commentId);
          
          if (response.code === 200) {
            set(state => ({
              commentReactions: {
                ...state.commentReactions,
                [commentId]: (state.commentReactions[commentId] || []).filter(r => r.userId !== useAuthStore.getState().user?.id)
              },
              userCommentReactions: {
                ...state.userCommentReactions,
                [commentId]: null
              },
              isLoading: false
            }));
            
            // Refresh summary
            get().fetchCommentReactionSummary(commentId);
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to remove reaction';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      // Data fetching
      fetchPostReactions: async (postId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await reactionService.getReactionsByPost(postId);
          
          if (response.code === 200 && response.data) {
            set(state => ({
              postReactions: {
                ...state.postReactions,
                [postId]: response.data!
              },
              isLoading: false
            }));
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch post reactions';
          set({ error: errorMessage, isLoading: false });
        }
      },

      fetchCommentReactions: async (commentId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await reactionService.getReactionsByComment(commentId);
          
          if (response.code === 200 && response.data) {
            set(state => ({
              commentReactions: {
                ...state.commentReactions,
                [commentId]: response.data!
              },
              isLoading: false
            }));
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch comment reactions';
          set({ error: errorMessage, isLoading: false });
        }
      },

      fetchPostReactionSummary: async (postId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          const response = await reactionService.getPostReactionSummary(postId);
          
          if (response.code === 200 && response.data) {
            set(state => ({
              postSummaries: {
                ...state.postSummaries,
                [postId]: response.data!
              }
            }));
          }
        } catch (error: any) {
          console.warn('Failed to fetch post reaction summary:', error);
        }
      },

      fetchCommentReactionSummary: async (commentId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          const response = await reactionService.getCommentReactionSummary(commentId);
          
          if (response.code === 200 && response.data) {
            set(state => ({
              commentSummaries: {
                ...state.commentSummaries,
                [commentId]: response.data!
              }
            }));
          }
        } catch (error: any) {
          console.warn('Failed to fetch comment reaction summary:', error);
        }
      },

      fetchUserPostReaction: async (postId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          const response = await reactionService.getUserPostReaction(postId);
          
          if (response.code === 200) {
            set(state => ({
              userPostReactions: {
                ...state.userPostReactions,
                [postId]: response.data
              }
            }));
          }
        } catch (error: any) {
          console.warn('Failed to fetch user post reaction:', error);
        }
      },

      fetchUserCommentReaction: async (commentId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          const response = await reactionService.getUserCommentReaction(commentId);
          
          if (response.code === 200) {
            set(state => ({
              userCommentReactions: {
                ...state.userCommentReactions,
                [commentId]: response.data
              }
            }));
          }
        } catch (error: any) {
          console.warn('Failed to fetch user comment reaction:', error);
        }
      },

      // Utility methods
      getPostReactions: (postId: string) => {
        return get().postReactions[postId] || [];
      },

      getCommentReactions: (commentId: string) => {
        return get().commentReactions[commentId] || [];
      },

      getPostSummary: (postId: string) => {
        return get().postSummaries[postId] || null;
      },

      getCommentSummary: (commentId: string) => {
        return get().commentSummaries[commentId] || null;
      },

      getUserPostReaction: (postId: string) => {
        return get().userPostReactions[postId] || null;
      },

      getUserCommentReaction: (commentId: string) => {
        return get().userCommentReactions[commentId] || null;
      },

      clearPostReactions: (postId: string) => {
        set(state => {
          const newState = { ...state };
          delete newState.postReactions[postId];
          delete newState.postSummaries[postId];
          delete newState.userPostReactions[postId];
          return newState;
        });
      },

      clearCommentReactions: (commentId: string) => {
        set(state => {
          const newState = { ...state };
          delete newState.commentReactions[commentId];
          delete newState.commentSummaries[commentId];
          delete newState.userCommentReactions[commentId];
          return newState;
        });
      },

      clearAllReactions: () => {
        set({
          postReactions: {},
          commentReactions: {},
          postSummaries: {},
          commentSummaries: {},
          userPostReactions: {},
          userCommentReactions: {},
          error: null,
          isLoading: false
        });
      }
    }),
    {
      name: 'posts-reaction-storage',
      partialize: (state) => ({
        postSummaries: state.postSummaries,
        commentSummaries: state.commentSummaries,
        userPostReactions: state.userPostReactions,
        userCommentReactions: state.userCommentReactions
      }),
    }
  )
);

