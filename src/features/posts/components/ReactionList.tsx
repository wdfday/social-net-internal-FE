import React, { useEffect } from 'react';
import { useReactionStore } from '../stores';
import type { ReactionType } from '../../../shared/types/reaction';
import { REACTION_EMOJIS, REACTION_LABELS } from '../../../shared/types/reaction';

interface ReactionListProps {
  targetId: string;
  targetType: 'POST' | 'COMMENT';
  className?: string;
  maxDisplay?: number;
}

export const ReactionList: React.FC<ReactionListProps> = ({
  targetId,
  targetType,
  className = '',
  maxDisplay = 3
}) => {
  const { 
    getPostReactions, 
    getCommentReactions, 
    getPostSummary,
    getCommentSummary,
    fetchPostReactions,
    fetchCommentReactions
  } = useReactionStore();

  // Get reactions and summary
  const reactions = targetType === 'POST' 
    ? getPostReactions(targetId)
    : getCommentReactions(targetId);
  
  const summary = targetType === 'POST'
    ? getPostSummary(targetId)
    : getCommentSummary(targetId);

  useEffect(() => {
    // Fetch reactions on mount
    if (targetType === 'POST') {
      fetchPostReactions(targetId);
    } else {
      fetchCommentReactions(targetId);
    }
  }, [targetId, targetType]);

  if (!summary || summary.totalReactions === 0) {
    return null;
  }

  // Group reactions by type
  const reactionsByType: Record<ReactionType, string[]> = {
    LIKE: [],
    LOVE: [],
    HAHA: [],
    WOW: [],
    SAD: [],
    ANGRY: []
  };

  reactions.forEach(reaction => {
    if (reactionsByType[reaction.reactionType]) {
      reactionsByType[reaction.reactionType].push(reaction.userId);
    }
  });

  // Filter out empty reaction types and sort by count
  const activeReactionTypes = Object.entries(reactionsByType)
    .filter(([_, users]) => users.length > 0)
    .sort((a, b) => b[1].length - a[1].length);

  if (activeReactionTypes.length === 0) {
    return null;
  }

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* Reaction emojis with counts */}
      <div className="flex items-center space-x-1">
        {activeReactionTypes.slice(0, maxDisplay).map(([type, users]) => (
          <div
            key={type}
            className="flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded-full text-sm"
            title={`${REACTION_LABELS[type as ReactionType]}: ${users.join(', ')}`}
          >
            <span className="text-base">{REACTION_EMOJIS[type as ReactionType]}</span>
            <span className="text-gray-600 font-medium">{users.length}</span>
          </div>
        ))}
      </div>

      {/* Show more indicator */}
      {activeReactionTypes.length > maxDisplay && (
        <div className="text-xs text-gray-500">
          +{activeReactionTypes.length - maxDisplay} more
        </div>
      )}

      {/* Total reactions count */}
      {summary.totalReactions > 0 && (
        <div className="text-xs text-gray-500">
          {summary.totalReactions} reaction{summary.totalReactions !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
};

