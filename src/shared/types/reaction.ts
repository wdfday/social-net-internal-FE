import type { ReactionType } from './enums';

export interface ReactionResponse {
  id: string;
  postId?: string;
  commentId?: string;
  userId: string;
  reactionType: ReactionType;
  createdAt: string;
  updatedAt: string;
}

export interface ReactionCreateRequest {
  postId?: string;
  commentId?: string;
  reactionType: ReactionType;
}

export interface ReactionSummary {
  contentId: string;
  totalReactions: number;
  reactionCounts: Record<ReactionType, number>;
  userReactionType?: ReactionType;
}

// Utility types for UI
export const REACTION_EMOJIS: Record<ReactionType, string> = {
  LIKE: '👍',
  LOVE: '❤️',
  HAHA: '😄',
  WOW: '😲',
  SAD: '😢',
  ANGRY: '😠'
};

export const REACTION_LABELS: Record<ReactionType, string> = {
  LIKE: 'Like',
  LOVE: 'Love',
  HAHA: 'Haha',
  WOW: 'Wow',
  SAD: 'Sad',
  ANGRY: 'Angry'
}; 