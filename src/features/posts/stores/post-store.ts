import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PostResponse, PostCreateRequest, PostUpdateRequest } from '../types';
import { useAuthStore } from '../../auth';
import { postService } from '../services';
import { userCacheService } from '../../users/services/user-cache.service';

function collectRelatedUserIds(posts: PostResponse[] = []): string[] {
  const ids = new Set<string>();
  posts.forEach((post) => {
    // Post author
    if (post.authorId) ids.add(post.authorId);

    // Note: Comments are no longer included in post response
    // Use CommentStore.fetchCommentsByPost() to load comments separately

    // Reaction users (using userId field)
    (post.reactions || []).forEach((r: any) => {
      if (r?.userId) ids.add(r.userId);
    });
  });
  return Array.from(ids);
}

interface PostState {
  // State
  posts: PostResponse[];
  currentPost: PostResponse | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setPosts: (posts: PostResponse[]) => void;
  setCurrentPost: (post: PostResponse | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Data fetching
  fetchAllPosts: () => Promise<void>;
  fetchPostsByProject: (projectId: string) => Promise<void>;
  fetchMyPosts: () => Promise<void>;
  fetchPostsByUser: (userId: string) => Promise<void>;
  fetchGlobalPostsByUser: (userId: string) => Promise<void>;
  fetchMyFeed: () => Promise<void>;
  fetchPostById: (id: string) => Promise<void>;
  
  // CRUD operations
  createPost: (request: PostCreateRequest) => Promise<PostResponse>;
  updatePost: (id: string, request: PostUpdateRequest) => Promise<PostResponse>;
  deletePost: (id: string) => Promise<void>;
  
  // Utility
  addPost: (post: PostResponse) => void;
  updatePostInList: (updatedPost: PostResponse) => void;
  removePost: (id: string) => void;
  clearPosts: () => void;
}

export const usePostStore = create<PostState>()(
  persist(
    (set, get) => ({
      // Initial state
      posts: [],
      currentPost: null,
      isLoading: false,
      error: null,

      // Actions
      setPosts: (posts) => {
        set({ posts, error: null });
      },

      setCurrentPost: (post) => {
        set({ currentPost: post, error: null });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setError: (error) => {
        set({ error });
      },

      // Data fetching
      fetchAllPosts: async () => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await postService.getAllPosts();
          
          if (response.code === 200 && response.data) {
            const newPosts = response.data || [];
            set({ posts: newPosts, isLoading: false });

            // Prefetch related users into cache
            const userIds = collectRelatedUserIds(newPosts);
            if (userIds.length > 0) {
              void userCacheService.getUsersByIds(userIds);
            }
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch posts';
          set({ error: errorMessage, isLoading: false });
        }
      },

      fetchPostsByProject: async (projectId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await postService.getPostsByProjectId(projectId);
          
          if (response.code === 200 && response.data) {
            const newPosts = response.data || [];
            set({ posts: newPosts, isLoading: false });

            // Prefetch related users into cache
            const userIds = collectRelatedUserIds(newPosts);
            if (userIds.length > 0) {
              void userCacheService.getUsersByIds(userIds);
            }
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch project posts';
          set({ error: errorMessage, isLoading: false });
        }
      },

      fetchMyPosts: async () => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const userId = (await import('../../auth')).useAuthStore.getState().userRoles?.[0]?.userId || null;
          if (!userId) {
            set({ error: 'No user id', isLoading: false });
            return;
          }
          const response = await postService.getPostsByUser(userId);
          
          if (response.code === 200 && response.data) {
            const newPosts = response.data || [];
            set({ posts: newPosts, isLoading: false });

            // Prefetch related users into cache
            const userIds = collectRelatedUserIds(newPosts);
            if (userIds.length > 0) {
              void userCacheService.getUsersByIds(userIds);
            }
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch my posts';
          set({ error: errorMessage, isLoading: false });
        }
      },

      fetchPostsByUser: async (userId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await postService.getPostsByUser(userId);
          
          if (response.code === 200 && response.data) {
            const newPosts = response.data || [];
            set({ posts: newPosts, isLoading: false });

            // Prefetch related users into cache
            const userIds = collectRelatedUserIds(newPosts);
            if (userIds.length > 0) {
              void userCacheService.getUsersByIds(userIds);
            }
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch user posts';
          set({ error: errorMessage, isLoading: false });
        }
      },

      fetchGlobalPostsByUser: async (userId: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await postService.getGlobalPostsByUser(userId);
          
          if (response.code === 200 && response.data) {
            const newPosts = response.data || [];
            set({ posts: newPosts, isLoading: false });

            // Prefetch related users into cache
            const userIds = collectRelatedUserIds(newPosts);
            if (userIds.length > 0) {
              void userCacheService.getUsersByIds(userIds);
            }
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch global user posts';
          set({ error: errorMessage, isLoading: false });
        }
      },

      fetchMyFeed: async () => {
        const { accessToken } = useAuthStore.getState();
        console.log('[PostStore] fetchMyFeed - accessToken:', accessToken ? 'exists' : 'missing');
        
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          console.log('[PostStore] fetchMyFeed - calling API...');
          
          const response = await postService.getMyFeed();
          console.log('[PostStore] fetchMyFeed - response:', response);
          
          if (response.code === 200 && response.data) {
            const newPosts = response.data || [];
            console.log('[PostStore] fetchMyFeed - posts count:', newPosts.length);
            set({ posts: newPosts, isLoading: false });

            // Prefetch related users into cache
            const userIds = collectRelatedUserIds(newPosts);
            if (userIds.length > 0) {
              void userCacheService.getUsersByIds(userIds);
            }
          }
        } catch (error: any) {
          console.error('[PostStore] fetchMyFeed - error:', error);
          console.error('[PostStore] fetchMyFeed - error response:', error.response);
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch news feed';
          set({ error: errorMessage, isLoading: false });
        }
      },

      fetchPostById: async (id: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          return;
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await postService.getPostById(id);
          
          if (response.code === 200 && response.data) {
            set({ currentPost: response.data, isLoading: false });

            // Prefetch related users for this post
            const userIds = collectRelatedUserIds([response.data]);
            if (userIds.length > 0) {
              void userCacheService.getUsersByIds(userIds);
            }
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch post';
          set({ error: errorMessage, isLoading: false });
        }
      },

      // CRUD operations
      createPost: async (request: PostCreateRequest) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          throw new Error('No access token');
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await postService.createPost(request);
          
          if ((response.code === 200 || response.code === 201) && response.data) {
            const newPost = response.data;
            set((state) => ({
              posts: [newPost, ...state.posts],
              isLoading: false
            }));
        // Prefetch related users for newly created post
        const userIds = collectRelatedUserIds([newPost]);
        if (userIds.length > 0) {
          void userCacheService.getUsersByIds(userIds);
        }
            return newPost;
          }
          throw new Error(response.message || 'Failed to create post');
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to create post';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      updatePost: async (id: string, request: PostUpdateRequest) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          throw new Error('No access token');
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await postService.updatePost(id, request);
          
          if (response.code === 200 && response.data) {
            const updatedPost = response.data;
            get().updatePostInList(updatedPost);
            set({ isLoading: false });
        // Prefetch related users for updated post
        const userIds = collectRelatedUserIds([updatedPost]);
        if (userIds.length > 0) {
          void userCacheService.getUsersByIds(userIds);
        }
            return updatedPost;
          }
          throw new Error(response.message || 'Failed to update post');
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to update post';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      deletePost: async (id: string) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
          set({ error: 'No access token' });
          throw new Error('No access token');
        }

        try {
          set({ isLoading: true, error: null });
          
          const response = await postService.deletePost(id);
          
          if (response.code === 200) {
            get().removePost(id);
            set({ isLoading: false });
          } else {
            throw new Error(response.message || 'Failed to delete post');
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || error.message || 'Failed to delete post';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      // Utility methods
      addPost: (post) => {
        set((state) => ({
          posts: [post, ...state.posts]
        }));
      },

      updatePostInList: (updatedPost) => {
        set((state) => ({
          posts: state.posts.map(post => 
            post.id === updatedPost.id ? updatedPost : post
          ),
          currentPost: state.currentPost?.id === updatedPost.id ? updatedPost : state.currentPost
        }));
      },

      removePost: (id) => {
        set((state) => ({
          posts: state.posts.filter(post => post.id !== id),
          currentPost: state.currentPost?.id === id ? null : state.currentPost
        }));
      },

      clearPosts: () => {
        set({ 
          posts: [], 
          currentPost: null,
          error: null, 
          isLoading: false 
        });
      }
    }),
    {
      name: 'post-storage',
      partialize: (state) => ({ 
        posts: state.posts,
        currentPost: state.currentPost
      }),
    }
  )
);

