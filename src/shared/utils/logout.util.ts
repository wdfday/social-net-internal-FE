/**
 * Centralized logout utility to clear all application data
 * This ensures consistent cleanup across the application
 */

export const clearAllApplicationData = async () => {
  try {
    // Dynamically import stores to avoid circular dependencies
    const { useAuthStore } = await import('../../features/auth');
    const { useProfileStore } = await import('../../features/profile');
    const { useProjectStore } = await import('../../features/projects');
    const { usePostStore } = await import('../../features/posts/stores/post-store');
    const { useCommentStore } = await import('../../features/posts/stores/comment-store');
    const { useReactionStore } = await import('../../features/posts/stores/reaction-store');
    const { useTaskStore } = await import('../../features/tasks/stores/task-store');
    const { useConversationStore } = await import('../../features/chat/stores/conversation-store');
    const { useMessageStore } = await import('../../features/chat/stores/message-store');
    const { useMemberStore } = await import('../../features/chat/stores/member-store');
    const { useNotificationStore } = await import('../../features/notifications/stores/notification-store');
    const { userCacheService } = await import('../../features/users/services/user-cache.service');

    // Clear all stores
    try { useAuthStore.getState().clearAuth(); } catch (e) { console.error('Failed to clear auth:', e); }
    try { useProfileStore.getState().clearProfile(); } catch (e) { console.error('Failed to clear profile:', e); }
    try { useProfileStore.getState().clearAllOtherProfiles(); } catch (e) { console.error('Failed to clear other profiles:', e); }
    try { useProjectStore.getState().clearProjects(); } catch (e) { console.error('Failed to clear projects:', e); }
    try { usePostStore.getState().clearPosts(); } catch (e) { console.error('Failed to clear posts:', e); }
    try { useCommentStore.getState().clearComments(); } catch (e) { console.error('Failed to clear comments:', e); }
    try { useReactionStore.getState().clearAllReactions(); } catch (e) { console.error('Failed to clear reactions:', e); }
    try { useTaskStore.getState().clearTasks(); } catch (e) { console.error('Failed to clear tasks:', e); }
    try { useMessageStore.getState().clearCurrentConversationMessages(); } catch (e) { console.error('Failed to clear messages:', e); }
    try { useConversationStore.getState().reset(); } catch (e) { console.error('Failed to reset conversations:', e); }
    try { useMemberStore.getState().reset(); } catch (e) { console.error('Failed to reset members:', e); }
    try { useNotificationStore.getState().reset(); } catch (e) { console.error('Failed to reset notifications:', e); }
    try { userCacheService.clearCache(); } catch (e) { console.error('Failed to clear user cache:', e); }

    // Clear all localStorage except theme preference
    try {
      const theme = localStorage.getItem('theme');
      localStorage.clear();
      if (theme) {
        localStorage.setItem('theme', theme);
      }
    } catch (e) {
      console.error('Failed to clear localStorage:', e);
    }

    // Clear sessionStorage
    try {
      sessionStorage.clear();
    } catch (e) {
      console.error('Failed to clear sessionStorage:', e);
    }

    console.log('All application data cleared successfully');
  } catch (error) {
    console.error('Error clearing application data:', error);
  }
};
