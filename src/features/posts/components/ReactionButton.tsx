import React, { useEffect, useRef, useState } from 'react';
import { useReactionStore } from '../stores';
import { REACTION_EMOJIS, REACTION_LABELS } from '../../../shared/types/reaction';
import type { ReactionType } from '../../../shared/types/enums';
import { ThumbsUp } from 'lucide-react';

interface ReactionButtonProps {
  targetId: string;
  targetType: 'POST' | 'COMMENT';
  className?: string;
  showEmoji?: boolean;
  compact?: boolean;
}

export const ReactionButton: React.FC<ReactionButtonProps> = ({
  targetId,
  targetType,
  className = '',
  showEmoji = true,
  compact = false
}) => {
  const { 
    addOrUpdateReaction, 
    removePostReaction, 
    removeCommentReaction,
    getUserPostReaction, 
    getUserCommentReaction,
    getPostSummary,
    getCommentSummary,
    fetchUserPostReaction,
    fetchUserCommentReaction
  } = useReactionStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [isPopping, setIsPopping] = useState(false);
  const [countPop, setCountPop] = useState(false);
  const prevTotalRef = useRef<number>(0);
  const hoverTimer = useRef<number | null>(null);

  // Get user's current reaction and summary
  const userReaction = targetType === 'POST' 
    ? getUserPostReaction(targetId)
    : getUserCommentReaction(targetId);
  
  const summary = targetType === 'POST'
    ? getPostSummary(targetId)
    : getCommentSummary(targetId);

  const totalReactions = summary?.totalReactions || 0;
  const userReactionType = userReaction?.reactionType;

  useEffect(() => {
    if (prevTotalRef.current !== totalReactions) {
      if (prevTotalRef.current !== 0) {
        setCountPop(true);
        window.setTimeout(() => setCountPop(false), 250);
      }
      prevTotalRef.current = totalReactions;
    }
  }, [totalReactions]);

  React.useEffect(() => {
    // Fetch user reaction and summary on mount
    if (targetType === 'POST') {
      fetchUserPostReaction(targetId);
    } else {
      fetchUserCommentReaction(targetId);
    }
  }, [targetId, targetType]);

  const handleReaction = async (reactionType: ReactionType) => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      if (userReactionType === reactionType) {
        // Remove reaction if clicking the same type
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
      // micro interaction burst after action
      setIsPopping(true);
      window.setTimeout(() => setIsPopping(false), 350);
    } catch (error) {
      console.error('Failed to handle reaction:', error);
    } finally {
      setIsLoading(false);
      setShowPicker(false);
    }
  };

  // Quick toggle like/unreaction on click
  const handleQuickToggle = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      // If user has any reaction, remove it
      if (userReactionType) {
        if (targetType === 'POST') {
          await removePostReaction(targetId);
        } else {
          await removeCommentReaction(targetId);
        }
      } else {
        // If no reaction, default to LIKE
        const request = {
          [targetType === 'POST' ? 'postId' : 'commentId']: targetId,
          reactionType: 'LIKE' as ReactionType
        };
        await addOrUpdateReaction(request);
      }
      setIsPopping(true);
      window.setTimeout(() => setIsPopping(false), 300);
    } catch (error) {
      console.error('Failed to toggle like:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMouseEnter = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setShowPicker(true), 180);
  };

  const handleMouseLeave = () => {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    setShowPicker(false);
  };

  const reactionTypes: ReactionType[] = ['LIKE', 'LOVE', 'HAHA', 'WOW', 'SAD', 'ANGRY'];

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        onClick={handleQuickToggle}
        disabled={isLoading}
        className={`
          flex items-center justify-center gap-2 w-full h-full
          transition-all duration-200 active:scale-95 hover:scale-[1.02]
          ${userReactionType 
            ? 'text-purple-600 dark:text-purple-400' 
            : 'text-gray-700 dark:text-gray-300'
          }
          ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${compact ? 'text-xs' : 'text-sm font-bold'}
          ${isPopping ? 'animate-pulse' : ''}
        `}
        aria-pressed={!!userReactionType}
        aria-label={userReactionType ? `You reacted ${userReactionType}` : 'Click to like'}
        title={userReactionType ? `You reacted ${REACTION_LABELS[userReactionType]}. Click to remove.` : 'Click to like, or hover to choose reaction'}
      >
        {userReactionType && showEmoji ? (
          <span className={`${compact ? 'text-base' : 'text-xl'} ${isPopping ? 'animate-bounce' : ''}`}>
            {REACTION_EMOJIS[userReactionType]}
          </span>
        ) : (
          <ThumbsUp className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} ${isPopping ? 'animate-bounce' : ''}`} />
        )}
        
        <span className={`${countPop ? 'scale-125 transition-transform duration-200' : ''}`}>
          {userReactionType ? REACTION_LABELS[userReactionType] : 'Like'}
        </span>
        
        {isLoading && (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        )}
      </button>

      {/* Emoji burst */}
      {isPopping && (
        <span
          className="absolute -top-2 left-1/2 -translate-x-1/2 select-none pointer-events-none"
          aria-hidden
        >
          <span className="inline-block text-xl animate-ping opacity-70">
            {userReactionType ? REACTION_EMOJIS[userReactionType] : '👍'}
          </span>
        </span>
      )}

      {/* Reaction Picker */}
      {showPicker && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 bg-white dark:bg-gray-800 border-2 border-purple-200 dark:border-purple-700 rounded-2xl shadow-2xl p-3 z-50 animate-in zoom-in-95 duration-200">
          <div className="flex items-center gap-2">
            {reactionTypes.map((type) => (
              <button
                key={type}
                onClick={() => handleReaction(type)}
                className={`
                  relative group p-2.5 rounded-xl transition-all duration-200
                  hover:bg-gradient-to-br hover:from-purple-50 hover:to-blue-50 
                  dark:hover:from-purple-900/30 dark:hover:to-blue-900/30
                  hover:scale-125 active:scale-110
                  ${userReactionType === type 
                    ? 'bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/40 dark:to-blue-900/40 scale-110 ring-2 ring-purple-400 dark:ring-purple-600' 
                    : 'hover:shadow-lg'
                  }
                `}
                title={REACTION_LABELS[type]}
              >
                <span className="text-2xl block">{REACTION_EMOJIS[type]}</span>
                
                {/* Tooltip */}
                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-700 text-white text-xs font-semibold px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
                  {REACTION_LABELS[type]}
                </span>
              </button>
            ))}
          </div>
          
          {/* Arrow pointer */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white dark:bg-gray-800 border-r-2 border-b-2 border-purple-200 dark:border-purple-700 rotate-45" />
        </div>
      )}

      {/* Click outside to close picker */}
      {showPicker && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowPicker(false)}
        />
      )}
    </div>
  );
};

