import { useCallback } from 'react';
import { useReactionStore } from '../stores';
import type { ReactionType } from '../../../shared/types/reaction';

interface UseReactionOptions {
  targetId: string;
  targetType: 'POST' | 'COMMENT';
}

export const useReaction = ({ targetId, targetType }: UseReactionOptions) => {
  const {
    addOrUpdateReaction,
    removePostReaction,
    removeCommentReaction,
    getUserPostReaction,
    getUserCommentReaction,
    getPostSummary,
    getCommentSummary,
    fetchUserPostReaction,
    fetchUserCommentReaction,
    isLoading,
    error
  } = useReactionStore();

  // Get current user reaction
  const userReaction = targetType === 'POST' 
    ? getUserPostReaction(targetId)
    : getUserCommentReaction(targetId);

  // Get reaction summary
  const summary = targetType === 'POST'
    ? getPostSummary(targetId)
    : getCommentSummary(targetId);

  // Handle reaction toggle
  const toggleReaction = useCallback(async (reactionType: ReactionType) => {
    try {
      if (userReaction?.reactionType === reactionType) {
        // Remove reaction
        if (targetType === 'POST') {
          await removePostReaction(targetId);
        } else {
          await removeCommentReaction(targetId);
        }
      } else {
        // Add or update reaction
        const request = {
          [targetType === 'POST' ? 'postId' : 'commentId']: targetId,
          reactionType
        };
        await addOrUpdateReaction(request);
      }
    } catch (error) {
      console.error('Failed to toggle reaction:', error);
      throw error;
    }
  }, [targetId, targetType, userReaction, addOrUpdateReaction, removePostReaction, removeCommentReaction]);

  // Handle reaction add/update
  const addReaction = useCallback(async (reactionType: ReactionType) => {
    try {
      const request = {
        [targetType === 'POST' ? 'postId' : 'commentId']: targetId,
        reactionType
      };
      await addOrUpdateReaction(request);
    } catch (error) {
      console.error('Failed to add reaction:', error);
      throw error;
    }
  }, [targetId, targetType, addOrUpdateReaction]);

  // Handle reaction remove
  const removeReaction = useCallback(async () => {
    try {
      if (targetType === 'POST') {
        await removePostReaction(targetId);
      } else {
        await removeCommentReaction(targetId);
      }
    } catch (error) {
      console.error('Failed to remove reaction:', error);
      throw error;
    }
  }, [targetId, targetType, removePostReaction, removeCommentReaction]);

  // Refresh user reaction
  const refreshUserReaction = useCallback(() => {
    if (targetType === 'POST') {
      fetchUserPostReaction(targetId);
    } else {
      fetchUserCommentReaction(targetId);
    }
  }, [targetId, targetType, fetchUserPostReaction, fetchUserCommentReaction]);

  return {
    // State
    userReaction,
    summary,
    isLoading,
    error,
    
    // Actions
    toggleReaction,
    addReaction,
    removeReaction,
    refreshUserReaction,
    
    // Computed values
    totalReactions: summary?.totalReactions || 0,
    userReactionType: userReaction?.reactionType,
    hasReaction: !!userReaction,
    reactionCounts: summary?.reactionCounts || {}
  };
};

