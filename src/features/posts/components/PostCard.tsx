import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { UserAvatar, UserName, formatDateLong, FileGallery, REACTION_EMOJIS } from '../../../shared';
import type { ReactionType } from '../../../shared';
import { useUser } from '../../users/hooks/useUserCache';
import { usePostStore, useCommentStore } from '../stores';
import { useProjectStoreEnhanced } from '../../projects/stores/project-store-enhanced';
import { useProfileStore } from '../../profile/stores';
import { ReactionButton } from './ReactionButton';
import { BaseModal } from '../../../shared';
import { ReactionList } from '../../../shared';
import { useReactionStore } from '../stores';
import { CommentForm } from './CommentForm';
import type { PostResponse } from '../types';
import { MoreVertical, Edit, Trash2, Eye, MessageCircle, ChevronRight } from 'lucide-react';

// Separate component for comment item to avoid hooks in map
const CommentItem: React.FC<{ comment: any; postId: string; onReplySuccess?: () => void }> = ({ comment, postId, onReplySuccess }) => {
  const cu = useUser(comment.authorId);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showReplies, setShowReplies] = useState(false);

  const handleReplySuccess = () => {
    setShowReplyForm(false);
    onReplySuccess?.();
  };

  return (
    <div className="space-y-3 group/comment">
      <div className="flex items-start space-x-3">
        <div className="relative">
          <UserAvatar
            user={{ id: cu.user?.id || comment.authorId, fullName: cu.user?.fullName || 'User', avatar: cu.user?.avatar }}
            size="sm"
          />
          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full border-2 border-white dark:border-gray-800" />
        </div>
        <div className="flex-1">
          {/* Comment Bubble */}
          <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-850 rounded-2xl px-4 py-3 shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-700 hover:scale-[1.01] backdrop-blur-sm">
            <UserName
              user={{ id: cu.user?.id || comment.authorId, fullName: cu.user?.fullName || 'User' }}
              className="text-base font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent hover:from-purple-600 hover:to-blue-600 dark:hover:from-purple-400 dark:hover:to-blue-400 cursor-pointer transition-all duration-300"
            />

            {/* Comment body */}
            {comment.body && (
              <div className="text-base text-gray-800 dark:text-gray-100 leading-relaxed mt-2 font-medium">
                {comment.body}
              </div>
            )}

            {comment.files && comment.files.length > 0 && (
              <div className="mt-3 -mx-1">
                <FileGallery files={comment.files} />
              </div>
            )}
          </div>

          {/* Action buttons outside bubble */}
          <div className="flex items-center space-x-4 mt-2 px-3">
            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              {formatDateLong(comment.createdAt)}
            </span>
            <button
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 dark:hover:from-blue-900/30 dark:hover:to-cyan-900/30 px-3 py-1.5 rounded-lg transition-all duration-200 inline-flex items-center gap-1.5 hover:scale-105 active:scale-95"
            >
              <span className="text-base">↩️</span>
              <span>Reply</span>
            </button>

            {comment.replies && comment.replies.length > 0 && (
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 dark:hover:from-purple-900/30 dark:hover:to-pink-900/30 px-3 py-1.5 rounded-lg transition-all duration-200 inline-flex items-center gap-1.5 hover:scale-105 active:scale-95"
              >
                <span className="text-base">{showReplies ? '▲' : '▼'}</span>
                <span>{showReplies ? 'Hide replies' : `${comment.replies.length} ${comment.replies.length === 1 ? 'reply' : 'replies'}`}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reply form */}
      {showReplyForm && (
        <div className="ml-11 mt-3 pl-4 border-l-2 border-gray-300 dark:border-gray-600">
          <CommentForm
            postId={postId}
            parentId={comment.id}
            placeholder={`Reply to ${cu.user?.fullName || 'user'}...`}
            onSuccess={handleReplySuccess}
            onCancel={() => setShowReplyForm(false)}
          />
        </div>
      )}

      {/* Nested replies */}
      {showReplies && comment.replies && comment.replies.length > 0 && (
        <div className="ml-11 mt-3 space-y-3 pl-4 relative animate-in slide-in-from-top duration-300">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 via-purple-400 to-pink-400 dark:from-blue-600 dark:via-purple-600 dark:to-pink-600 rounded-full shadow-sm" />
          {comment.replies.map((reply: any) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              onReplySuccess={onReplySuccess}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface PostCardProps {
  post: PostResponse;
  onEdit?: (post: PostResponse) => void;
  onDelete?: (post: PostResponse) => void;
  onViewDetail?: (post: PostResponse) => void;
  showComments?: boolean;
  maxComments?: number;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onEdit,
  onDelete,
  onViewDetail,
  showComments = true,
  maxComments = 3
}) => {
  const { deletePost } = usePostStore();
  const { comments, fetchCommentsByPost } = useCommentStore();
  const { myProjects } = useProjectStoreEnhanced();

  const [showAllComments, setShowAllComments] = useState(false);
  // const [showCommentInput, setShowCommentInput] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [isReactionModalOpen, setIsReactionModalOpen] = useState(false);

  const { getPostSummary, fetchPostReactionSummary } = useReactionStore();
  const summary = getPostSummary(post.id);
  const totalReactions = summary?.totalReactions || 0;

  React.useEffect(() => {
    if (!summary) {
      fetchPostReactionSummary(post.id);
    }
  }, [post.id]);

  const { user: currentUser } = useProfileStore();
  const isOwner = currentUser?.id === post.authorId;
  const authorUser = useUser(post.authorId);
  
  // Comments are now fetched separately, not included in post response
  const postComments = comments.filter(comment => comment.postId === post.id);

  // Filter to show only top-level comments (depth = 1 or no parentId)
  const topLevelComments = postComments.filter(comment => comment.depth === 1 || !comment.parentId);
  const displayComments = showAllComments ? topLevelComments : topLevelComments.slice(0, maxComments);

  // Find project if post is PROJECT type
  const project = useMemo(() => {
    if (post.visibility === 'PROJECT' && post.targetId) {
      return myProjects.find(p => p.id === post.targetId);
    }
    return null;
  }, [post.visibility, post.targetId, myProjects]);

  const handleDelete = async () => {
    if (!onDelete && !isOwner) return;

    setIsDeleting(true);
    try {
      if (onDelete) {
        onDelete(post);
      } else {
        await deletePost(post.id);
      }
    } catch (error) {
      console.error('Failed to delete post:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleViewComments = () => {
    if (postComments.length === 0) {
      fetchCommentsByPost(post.id);
    }
    setShowAllComments(!showAllComments);
  };

  const handleCommentClick = () => {
    if (postComments.length === 0) {
      fetchCommentsByPost(post.id);
    }
    setIsCommentModalOpen(true);
  };


  return (
    <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-800 dark:via-gray-850 dark:to-gray-800 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 mb-6 border border-gray-200 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-700 overflow-hidden group/card backdrop-blur-sm hover:scale-[1.01]">
      {/* Decorative gradient bar */}
      <div className="h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300" />
      
      {/* Header */}
      <div className="flex items-start justify-between p-6 pb-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <UserAvatar
              user={{ id: authorUser.user?.id || post.authorId, fullName: authorUser.user?.fullName || 'User', avatar: authorUser.user?.avatar }}
              size="md"
            />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full border-2 border-white dark:border-gray-800 shadow-sm" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1">
              <UserName
                user={{ id: authorUser.user?.id || post.authorId, fullName: authorUser.user?.fullName || 'User' }}
                className="font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent text-lg hover:from-purple-600 hover:to-blue-600 dark:hover:from-purple-400 dark:hover:to-blue-400 cursor-pointer transition-all duration-300"
              />
              {post.subtitle && (
                <span className="text-gray-700 dark:text-gray-300 text-base font-medium">
                  {post.subtitle}
                </span>
              )}
              {project && (
                <>
                  <ChevronRight className="w-4 h-4 text-purple-500 dark:text-purple-400 flex-shrink-0" />
                  <Link
                    to={`/project/${project.id}`}
                    className="inline-flex items-center gap-1.5 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 text-purple-700 dark:text-purple-300 font-semibold px-3 py-1 rounded-lg text-xs hover:from-purple-100 hover:to-pink-100 dark:hover:from-purple-900/40 dark:hover:to-pink-900/40 transition-all duration-200 border border-purple-200 dark:border-purple-700 shadow-sm hover:shadow hover:scale-105"
                  >
                    <span>📁</span>
                    <span>{project.name}</span>
                  </Link>
                </>
              )}
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mt-1.5 font-medium">
              <span>{formatDateLong(post.createdAt)}</span>
              {post.visibility === 'PROJECT' && !project && (
                <>
                  <span className="text-gray-400 dark:text-gray-600">•</span>
                  <span className="text-purple-600 dark:text-purple-400 font-semibold inline-flex items-center gap-1">
                    <span>📁</span>
                    <span>Project</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {(isOwner || onEdit || onDelete) && (
          <div className="relative group">
            <button className="p-2 hover:bg-gradient-to-br hover:from-purple-50 hover:to-pink-50 dark:hover:from-purple-900/30 dark:hover:to-pink-900/30 rounded-xl transition-all duration-200 hover:scale-110 active:scale-95">
              <MoreVertical className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </button>
            <div className="absolute right-0 top-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl py-2 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 min-w-[11rem] backdrop-blur-lg">
              {onViewDetail && (
                <button
                  onClick={() => onViewDetail(post)}
                  className="flex items-center space-x-3 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 dark:hover:from-purple-900/30 dark:hover:to-pink-900/30 w-full text-left transition-all duration-200 hover:scale-105"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Detail</span>
                </button>
              )}
              {onEdit && (
                <button
                  onClick={() => onEdit(post)}
                  className="flex items-center space-x-3 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 dark:hover:from-blue-900/30 dark:hover:to-cyan-900/30 w-full text-left transition-all duration-200 hover:scale-105"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
              )}
              {(onDelete || isOwner) && (
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="flex items-center space-x-3 px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 dark:hover:from-red-900/30 dark:hover:to-pink-900/30 w-full text-left disabled:opacity-50 transition-all duration-200 hover:scale-105"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      {post.body && (
        <div className="px-6 pb-4">
          <div className="text-gray-800 dark:text-gray-100 whitespace-pre-wrap text-lg leading-relaxed font-medium">
            {post.body}
          </div>
        </div>
      )}

      {/* Files */}
      {post.hasFile && post.files && post.files.length > 0 && (
        <div className="px-6 pb-4">
          <FileGallery files={post.files} />
        </div>
      )}

      {/* View Reactions Button */}
      {totalReactions > 0 && (
        <div className="px-6 py-2">
          <button
            onClick={() => setIsReactionModalOpen(true)}
            className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-gray-100 dark:hover:bg-gray-800 px-3 py-1.5 rounded-full transition-all duration-200 text-sm group"
          >
            {/* Top reactions emojis */}
            <div className="flex items-center -space-x-1">
              {summary?.reactionCounts && 
                Object.entries(summary.reactionCounts)
                  .filter(([_, count]) => count > 0)
                  .sort(([_, a], [__, b]) => b - a)
                  .slice(0, 3)
                  .map(([type]) => (
                    <span 
                      key={type}
                      className="text-base bg-white dark:bg-gray-900 rounded-full border border-gray-200 dark:border-gray-700 w-6 h-6 flex items-center justify-center group-hover:scale-110 transition-transform"
                    >
                      {REACTION_EMOJIS[type as ReactionType]}
                    </span>
                  ))
              }
            </div>
            <span className="font-medium">{totalReactions}</span>
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div className="border-t border-gray-200 dark:border-gray-700 bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900/50 dark:via-gray-900/30 dark:to-gray-900/50 px-4 py-3 flex items-center gap-3">
        <ReactionButton
          targetId={post.id}
          targetType="POST"
          className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 dark:hover:from-purple-900/30 dark:hover:to-pink-900/30 hover:text-purple-600 dark:hover:text-purple-400 hover:border-purple-300 dark:hover:border-purple-600 rounded-xl transition-all duration-200 font-bold text-sm shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
        />

        {showComments && (
          <button
            onClick={handleCommentClick}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 dark:hover:from-blue-900/30 dark:hover:to-cyan-900/30 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-600 rounded-xl transition-all duration-200 font-bold text-sm shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
          >
            <MessageCircle className="w-[18px] h-[18px]" />
            <span>Comments</span>
          </button>
        )}
      </div>


      {/* Comments Section */}
      {showComments && displayComments.length > 0 && (
        <div className="px-6 pb-6 pt-6 space-y-5 bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900/80 dark:via-gray-900/50 dark:to-gray-900/80 border-t border-gray-200 dark:border-gray-700">
          {displayComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={post.id}
              onReplySuccess={() => {
                fetchCommentsByPost(post.id);
              }}
            />
          ))}
          {topLevelComments.length > maxComments && (
            <button
              onClick={handleViewComments}
              className="text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 bg-white dark:bg-gray-800 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 dark:hover:from-purple-900/30 dark:hover:to-pink-900/30 border border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600 px-5 py-2.5 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md inline-flex items-center gap-2 hover:scale-105 active:scale-95"
            >
              <span className="text-base">{showAllComments ? '▲' : '▼'}</span>
              <span>{showAllComments ? 'Hide comments' : `View ${topLevelComments.length - maxComments} more ${topLevelComments.length - maxComments === 1 ? 'comment' : 'comments'}`}</span>
            </button>
          )}
        </div>
      )}

      {/* Comment Modal */}
      <BaseModal
        isOpen={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
        size="xl"
      >
        <div className="p-6 space-y-5">
          {/* Post header */}
          <div className="flex items-center space-x-3">
            <UserAvatar
              user={{ id: authorUser.user?.id || post.authorId, fullName: authorUser.user?.fullName || 'User', avatar: authorUser.user?.avatar }}
              size="sm"
            />
            <div>
              <UserName
                user={{ id: authorUser.user?.id || post.authorId, fullName: authorUser.user?.fullName || 'User' }}
                className="font-medium text-gray-900 dark:text-white"
              />
              <div className="text-xs text-gray-500 mt-1">{formatDateLong(post.createdAt)}</div>
            </div>
          </div>

          {/* Post content */}
          <div className="space-y-3">
            {post.subtitle && (
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight">{post.subtitle}</h3>
            )}
            <div className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap text-sm leading-relaxed">
              {post.body}
            </div>
            {post.hasFile && post.files && post.files.length > 0 && (
              <FileGallery files={post.files} />
            )}
          </div>

          {/* Reactions */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <ReactionButton targetId={post.id} targetType="POST" />
          </div>

          {/* Comments list */}
          <div className="space-y-4 max-h-80 overflow-auto pr-1">
            {topLevelComments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                postId={post.id}
                onReplySuccess={() => fetchCommentsByPost(post.id)}
              />
            ))}
          </div>

          {/* Comment form */}
          <CommentForm
            postId={post.id}
            onSuccess={() => fetchCommentsByPost(post.id)}
            onCancel={() => setIsCommentModalOpen(false)}
          />
        </div>
      </BaseModal>

      {/* Reactions Modal */}
      <BaseModal
        isOpen={isReactionModalOpen}
        onClose={() => setIsReactionModalOpen(false)}
        size="md"
      >
        <div className="p-6">
          <ReactionList postId={post.id} />
        </div>
      </BaseModal>
    </div>
  );
};
