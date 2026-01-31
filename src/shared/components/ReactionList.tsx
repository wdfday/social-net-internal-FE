import React, { useState, useEffect, useMemo } from 'react';
import { useReactionStore } from '../../features/posts/stores/reaction-store';
import { REACTION_EMOJIS, REACTION_LABELS, type ReactionType } from '../types';
import { useUsers } from '../../features/users/hooks/useUserCache';
import { UserAvatar } from './UserAvatar';
import { useUserPresence } from '../hooks/useUserPresence';

interface ReactionListProps {
  postId?: string;
  commentId?: string;
  className?: string;
}

export const ReactionList: React.FC<ReactionListProps> = ({
  postId,
  commentId,
  className = ''
}) => {
  const [selectedType, setSelectedType] = useState<ReactionType | 'all'>('all');

  const {
    fetchPostReactions,
    fetchCommentReactions,
    fetchPostReactionSummary,
    fetchCommentReactionSummary,
    postReactions,
    commentReactions,
    postSummaries,
    commentSummaries
  } = useReactionStore();

  const reactions = postId ? postReactions[postId] || [] : commentReactions[commentId!] || [];
  const summary = postId ? postSummaries[postId] : commentSummaries[commentId!];

  // Fetch user info for reaction users using cache
  const reactionUserIds = useMemo(
    () => reactions.map(r => r.userId),
    [reactions]
  );
  const { users: reactionUsers } = useUsers(reactionUserIds, {
    immediate: true,
    showLoading: false
  });
  const { isUserOnline } = useUserPresence();

  // Load reactions on mount
  useEffect(() => {
    if (postId) {
      fetchPostReactions(postId);
      fetchPostReactionSummary(postId);
    } else if (commentId) {
      fetchCommentReactions(commentId);
      fetchCommentReactionSummary(commentId);
    }
  }, [postId, commentId, fetchPostReactions, fetchCommentReactions, fetchPostReactionSummary, fetchCommentReactionSummary]);

  const filteredReactions = selectedType === 'all' 
    ? reactions 
    : reactions.filter(r => r.reactionType === selectedType);

  const reactionCounts = summary?.reactionCounts || {};
  const totalReactions = summary?.totalReactions || 0;

  if (totalReactions === 0) {
    return (
      <div className={`text-center text-gray-500 py-8 ${className}`}>
        <div className="text-4xl mb-2">😊</div>
        <p>No reactions yet</p>
        <p className="text-sm">Be the first to react!</p>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <h3 className="text-base font-semibold mb-3">Reactions ({totalReactions})</h3>
      
      {/* Filter tabs */}
      <div className="flex items-center gap-2 mb-4 border-b border-gray-200">
        <button
          onClick={() => setSelectedType('all')}
          className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            selectedType === 'all'
              ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
          }`}
        >
          <span>All</span>
          <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
            {totalReactions}
          </span>
        </button>

        {Object.entries(reactionCounts)
          .filter(([, count]) => count > 0)
          .map(([type, count]) => (
            <button
              key={type}
              onClick={() => setSelectedType(type as ReactionType)}
              className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                selectedType === type
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span className="text-lg">{REACTION_EMOJIS[type as ReactionType]}</span>
              <span>{REACTION_LABELS[type as ReactionType]}</span>
              <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                {count}
              </span>
            </button>
          ))}
      </div>

      {/* Reactions list */}
      <div className="space-y-2 max-h-96 overflow-auto pr-1">
        {filteredReactions.map((reaction) => {
          const user = reactionUsers.get(reaction.userId);
          const isOnline = isUserOnline(reaction.userId);
          
          return (
            <div
              key={reaction.id}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {/* User Avatar */}
              <div className="flex-shrink-0">
                <UserAvatar
                  user={{
                    id: reaction.userId,
                    fullName: user?.fullName || 'Unknown User',
                    avatar: user?.avatar
                  }}
                  size="sm"
                  showOnlineStatus={true}
                  clickable={true}
                />
              </div>

              {/* User Info and Reaction */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 truncate">
                    {user?.fullName || 'Unknown User'}
                  </span>
                  {isOnline && (
                    <span className="inline-flex items-center">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    </span>
                  )}
                </div>
                {user?.position && (
                  <div className="text-xs text-gray-500 truncate">
                    {user.position}
                  </div>
                )}
              </div>

              {/* Reaction Type */}
              <div className="flex-shrink-0 flex items-center gap-2">
                <span className="text-2xl">{REACTION_EMOJIS[reaction.reactionType]}</span>
              </div>
            </div>
          );
        })}

        {filteredReactions.length === 0 && selectedType !== 'all' && (
          <div className="text-center text-gray-500 py-8">
            <div className="text-3xl mb-2">{REACTION_EMOJIS[selectedType as ReactionType]}</div>
            <p>No {REACTION_LABELS[selectedType as ReactionType].toLowerCase()} reactions yet</p>
          </div>
        )}
      </div>
    </div>
  );
};
