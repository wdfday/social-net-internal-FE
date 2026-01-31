import React, { useState, useRef, useEffect } from 'react';
import { useReactionStore } from '../../features/posts/stores/reaction-store';
import { REACTION_EMOJIS, REACTION_LABELS, type ReactionType } from '../types';

interface ReactionButtonProps {
  postId?: string;
  commentId?: string;
  className?: string;
  showLabels?: boolean;
}

export const ReactionButton: React.FC<ReactionButtonProps> = ({
  postId,
  commentId,
  className = '',
  showLabels = false
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [pop, setPop] = useState(false);
  const [countPop, setCountPop] = useState(false);
  const prevTotalRef = useRef<number>(0);

  const {
    addOrUpdateReaction,
    removePostReaction,
    removeCommentReaction,
    fetchUserPostReaction,
    fetchUserCommentReaction,
    fetchPostReactionSummary,
    fetchCommentReactionSummary,
    userPostReactions,
    userCommentReactions,
    postSummaries,
    commentSummaries,
    loading
  } = useReactionStore();

  const contentId = postId || commentId;
  const userReaction = postId ? userPostReactions[postId] : userCommentReactions[commentId!];
  const summary = postId ? postSummaries[postId] : commentSummaries[commentId!];

  // Load user reaction and summary on mount
  useEffect(() => {
    if (postId) {
      fetchUserPostReaction(postId);
      fetchPostReactionSummary(postId);
    } else if (commentId) {
      fetchUserCommentReaction(commentId);
      fetchCommentReactionSummary(commentId);
    }
  }, [postId, commentId, fetchUserPostReaction, fetchUserCommentReaction, fetchPostReactionSummary, fetchCommentReactionSummary]);

  // Close picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node) &&
          buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setShowPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Animate counter when total changes
  useEffect(() => {
    const total = summary?.totalReactions || 0;
    if (prevTotalRef.current !== total) {
      if (prevTotalRef.current !== 0) {
        setCountPop(true);
        window.setTimeout(() => setCountPop(false), 250);
      }
      prevTotalRef.current = total;
    }
  }, [summary?.totalReactions]);

  const handleQuickReaction = async () => {
    if (userReaction) {
      // Remove existing reaction
      if (postId) {
        await removePostReaction(postId);
      } else if (commentId) {
        await removeCommentReaction(commentId);
      }
    } else {
      // Add LIKE reaction
      await addOrUpdateReaction({
        postId,
        commentId,
        reactionType: 'LIKE'
      });
    }
    setPop(true);
    window.setTimeout(() => setPop(false), 300);
  };

  const handleReactionSelect = async (reactionType: ReactionType) => {
    setShowPicker(false);
    
    if (userReaction?.reactionType === reactionType) {
      // Remove if same reaction is selected
      if (postId) {
        await removePostReaction(postId);
      } else if (commentId) {
        await removeCommentReaction(commentId);
      }
    } else {
      // Add or update reaction
      await addOrUpdateReaction({
        postId,
        commentId,
        reactionType
      });
    }
  };

  const togglePicker = () => {
    setShowPicker(!showPicker);
  };

  const totalReactions = summary?.totalReactions || 0;

  return (
    <div className={`relative inline-flex items-center gap-2 ${className}`}>
      {/* Quick reaction button */}
      <button
        ref={buttonRef}
        onClick={handleQuickReaction}
        disabled={loading}
        className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors transition-transform active:scale-95 hover:scale-[1.03] ${
          userReaction
            ? 'bg-blue-50 text-blue-600 hover:bg-blue-100'
            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
        } ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-sm'}`}
      >
        <span className="text-lg">
          {userReaction ? REACTION_EMOJIS[userReaction.reactionType] : '👍'}
        </span>
        {showLabels && (
          <span>
            {userReaction ? REACTION_LABELS[userReaction.reactionType] : 'Like'}
          </span>
        )}
        {totalReactions > 0 && (
          <span className={`ml-1 text-xs ${countPop ? 'scale-110 transition-transform' : ''}`}>
            {totalReactions}
          </span>
        )}
      </button>

      {/* Picker toggle button */}
      <button
        onClick={togglePicker}
        disabled={loading}
        className={`p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors ${
          loading ? 'opacity-50 cursor-not-allowed' : ''
        }`}
        title="More reactions"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Reaction picker */}
      {showPicker && (
        <div
          ref={pickerRef}
          className="absolute bottom-full left-0 mb-2 bg-white rounded-lg shadow-lg border border-gray-200 p-2 flex gap-1 z-50"
        >
          {Object.entries(REACTION_EMOJIS).map(([type, emoji]) => (
            <button
              key={type}
              onClick={() => handleReactionSelect(type as ReactionType)}
              className={`p-2 rounded-lg hover:bg-gray-50 transition-colors text-xl ${
                userReaction?.reactionType === type ? 'bg-blue-50' : ''
              }`}
              title={REACTION_LABELS[type as ReactionType]}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Emoji burst */}
      {pop && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 select-none pointer-events-none">
          <span className="inline-block text-xl animate-ping opacity-70">
            {userReaction ? REACTION_EMOJIS[userReaction.reactionType] : '👍'}
          </span>
        </span>
      )}

      {/* Reaction summary */}
      {summary && totalReactions > 0 && (
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <div className="flex -space-x-1">
            {Object.entries(summary.reactionCounts)
              .filter(([, count]) => count > 0)
              .slice(0, 3)
              .map(([type]) => (
                <span
                  key={type}
                  className="inline-flex items-center justify-center w-5 h-5 bg-white border border-gray-200 rounded-full text-xs"
                >
                  {REACTION_EMOJIS[type as ReactionType]}
                </span>
              ))}
          </div>
          <span>{totalReactions}</span>
        </div>
      )}
    </div>
  );
}; 