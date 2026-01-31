import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Search, Phone, Video, Info, X, Users, Calendar, UserPlus, Trash2 } from 'lucide-react';
import { useConversationStore } from '../stores/conversation-store';
import { useMessageStore } from '../stores/message-store';
import { useProfileStore } from '../../profile/stores/profile-store';
import { GroupChatCreateModal, MessageBubble, ReplyPreview, EditMessageModal, AddMembersModal } from '../components';
import { useMemberStore } from '../stores/member-store';
import { useUserPresence } from '../../../shared';
import { UserAvatar } from '../../../shared';
import { useUsers } from '../../users/hooks/useUserCache';
import type { MessageResponse } from '../types';
import { getInitials, getAvatarGradient } from '../../../shared/utils/avatar';

export const MessagesPageSimple: React.FC = () => {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [showConversationDetails, setShowConversationDetails] = useState<boolean>(false);
  const [showNewConversationModal, setShowNewConversationModal] = useState<boolean>(false);
  const [showGroupChatModal, setShowGroupChatModal] = useState<boolean>(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [replyTo, setReplyTo] = useState<MessageResponse | null>(null);
  const [editingMessage, setEditingMessage] = useState<MessageResponse | null>(null);

  // Use real data from stores
  const { 
    conversations,
    selectedConversation: storeSelectedConversation,
    isLoading: conversationsLoading,
    error: conversationsError,
    fetchMyConversations,
    selectConversation,
    subscribeToNewConversations,
    deleteConversation
  } = useConversationStore();

  const {
    currentConversationMessages,
    wsConnected,
    connectWebSocket,
    disconnectWebSocket,
    fetchMessagesByConversationId,
    sendMessageViaWebSocket,
    subscribeToConversation,
    sendTyping,
    updateMessage,
    deleteMessage,
    toggleReaction
  } = useMessageStore();

  const {
    currentConversationMembers,
    fetchMembersByConversationId,
    createMember,
    deleteMember,
    leaveConversation,
    isLoading: membersLoading
  } = useMemberStore();

  const { user: currentUser, otherProfiles, fetchOtherProfile } = useProfileStore();
  const { isUserOnline } = useUserPresence();

  // Memoize current user id as string (cần trước memberUserIds)
  const currentUserIdStr = useMemo(() => (currentUser?.id != null ? String(currentUser.id) : null), [currentUser?.id]);

  // Backend user API chỉ chấp nhận UUID; member list đôi khi trả về userId số (109, 121) → chỉ fetch/link khi là UUID
  const isValidUUID = useCallback((str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str), []);

  // Fetch user info cho member khác; bỏ luôn thẻ "chính mình" (current user) để không gọi API với id số 109 → 400 Invalid UUID
  const memberUserIds = useMemo(
    () =>
      currentConversationMembers
        .filter((m) => String(m.userId ?? '') !== currentUserIdStr)
        .map((m) => (m.userId != null && m.userId !== '' ? String(m.userId) : null))
        .filter((id): id is string => id != null && id !== 'NaN' && isValidUUID(id)),
    [currentConversationMembers, currentUserIdStr, isValidUUID]
  );
  const { users: memberUsers } = useUsers(memberUserIds, {
    immediate: true,
    showLoading: false
  });

  // Fetch conversations + connect conversation WS + subscribe to conversation list realtime (new/delete/leave)
  useEffect(() => {
    fetchMyConversations();
    connectWebSocket();
    const unsubConversations = subscribeToNewConversations();

    return () => {
      unsubConversations();
      disconnectWebSocket();
    };
  }, [fetchMyConversations, connectWebSocket, disconnectWebSocket, subscribeToNewConversations]);

  // Debug: Log conversations to see lastMessage
  useEffect(() => {
    console.log('[MessagesPageSimple] Conversations:', conversations);
    if (conversations.length > 0) {
      console.log('[MessagesPageSimple] First conversation lastMessage:', {
        id: conversations[0].id,
        name: conversations[0].name,
        lastMessageContent: conversations[0].lastMessageContent,
        lastMessageAt: conversations[0].lastMessageAt
      });
    }
  }, [conversations]);

  // Subscribe to conversation when WebSocket connects
  useEffect(() => {
    if (wsConnected && selectedConversation) {
      subscribeToConversation(selectedConversation);
    }
  }, [wsConnected, selectedConversation, subscribeToConversation]);

  // Handle toast messages
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  // Handle group chat creation success
  const handleGroupChatSuccess = (message: string) => {
    showToast(message, 'success');
    setShowGroupChatModal(false);
    // Refresh conversations list
    fetchMyConversations();
  };

  // Handle group chat creation error
  const handleGroupChatError = (message: string) => {
    showToast(message, 'error');
  };

  // Handle conversation selection
  const handleConversationSelect = async (conversationId: string) => {
    const conversation = conversations.find(c => c.id === conversationId);
    if (conversation) {
      setSelectedConversation(conversationId);
      selectConversation(conversation);

      // Fetch messages for the conversation
      await fetchMessagesByConversationId(conversationId);

      // Subscribe to WebSocket for real-time updates
      if (wsConnected) {
        subscribeToConversation(conversationId);
      }

      const senderIds = new Set<string>();
      currentConversationMessages.forEach((message) => {
        if (message.senderId !== currentUser?.id) {
          senderIds.add(String(message.senderId));
        }
      });

      for (const senderId of senderIds) {
        if (!isValidUUID(senderId)) continue;
        const key = senderId;
        if (!otherProfiles[key]) {
          await fetchOtherProfile(key);
        }
      }
    }
  };

  // Admin của group (chỉ Admin mới thấy nút giải tán nhóm)
  const isCurrentUserAdmin = useMemo(
    () => currentConversationMembers.find(m => String(m.userId) === currentUserIdStr)?.role === 'Admin',
    [currentConversationMembers, currentUserIdStr]
  );

  // Get display name for conversation (show other user's name for direct conversations)
  const getConversationDisplayName = useCallback((conversation: any) => {
    if (conversation.conversationType === 'DIRECT' && currentUser?.fullName) {
      // Parse "User A & User B" format and return the other user's name
      const names = conversation.name.split(' & ');
      if (names.length === 2) {
        // Return the name that is NOT the current user
        return names[0] === currentUser.fullName ? names[1] : names[0];
      }
    }
    // For group chats or if parsing fails, return original name
    return conversation.name;
  }, [currentUser?.fullName]);

  // Format time for display
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  // Get last message for a conversation from conversation data (provided by backend)
  const getLastMessage = (conversation: any) => {
    return conversation.lastMessageContent || 'No messages yet';
  };

  // Get unread count for a conversation (backend support TBD)
  const getUnreadCount = (_conversationId?: string) => 0;

  // Filter conversations based on search query
  const filteredConversations = conversations.filter(conversation =>
    conversation.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle new conversation (unused for now)
  // const handleNewConversation = () => {
  //   setShowNewConversationModal(true);
  // };

  // Handle conversation details
  const handleConversationDetails = () => {
    setShowConversationDetails((prev) => !prev);
    if (!showConversationDetails && storeSelectedConversation && storeSelectedConversation.conversationType !== 'DIRECT') {
      fetchMembersByConversationId(storeSelectedConversation.id);
    }
  };

  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // Handle sending message
  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedConversation || !wsConnected || isSending) {
      return;
    }

    setIsSending(true);
    try {
      // Send message via WebSocket for real-time delivery
      sendMessageViaWebSocket({
        conversationId: selectedConversation,
        content: messageInput.trim(),
        replyToId: replyTo?.id
      });

      // Clear input and reply after sending
      setMessageInput('');
      setReplyTo(null);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Handle input change with auto-resize and typing indicator
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessageInput(e.target.value);

    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';

    if (wsConnected && selectedConversation) {
      sendTyping(selectedConversation);
    }
  };

  // Auto-scroll and infinite scroll hooks
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const lastMessageCountRef = useRef<number>(0);
  const isNearBottom = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return true;
    const threshold = 100; // px
    return el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
  }, []);

  // Scroll to bottom when new messages arrive and user is near bottom
  useEffect(() => {
    if (!Array.isArray(currentConversationMessages)) return;
    const wasNearBottom = isNearBottom();
    const container = messagesContainerRef.current;
    const prevCount = lastMessageCountRef.current;
    lastMessageCountRef.current = currentConversationMessages.length;
    if (container && (wasNearBottom || currentConversationMessages.length > prevCount)) {
      container.scrollTop = container.scrollHeight;
    }
  }, [currentConversationMessages, isNearBottom]);

  const handleScrollLoadMore = useCallback(async () => {
    const container = messagesContainerRef.current;
    if (!container || !selectedConversation) return;
    if (container.scrollTop <= 0) {
      // Load older messages (cursor-based in store)
      await fetchMessagesByConversationId(selectedConversation);
    }
  }, [selectedConversation, fetchMessagesByConversationId]);

  // Handler for reply message
  const handleReplyMessage = useCallback((message: MessageResponse) => {
    setReplyTo(message);
  }, []);

  // Handler for edit message
  const handleEditMessage = useCallback((message: MessageResponse) => {
    setEditingMessage(message);
  }, []);

  // Handler for delete message
  const handleDeleteMessage = useCallback(async (messageId: string) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await deleteMessage(messageId);
        showToast('Message deleted successfully', 'success');
      } catch (error) {
        console.error('Failed to delete message:', error);
        showToast('Failed to delete message', 'error');
      }
    }
  }, [deleteMessage]);

  // Handler for toggle reaction
  const handleToggleReaction = useCallback(async (messageId: string, emoji: string) => {
    try {
      await toggleReaction(messageId, emoji);
    } catch (error) {
      console.error('Failed to toggle reaction:', error);
    }
  }, [toggleReaction]);

  // Handler for scroll to message (when clicking reply badge)
  const handleScrollToMessage = useCallback((messageId: string) => {
    const messageElement = document.getElementById(`message-${messageId}`);
    if (messageElement) {
      messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Highlight the message briefly
      messageElement.classList.add('bg-amber-100', 'dark:bg-amber-900/40');
      setTimeout(() => {
        messageElement.classList.remove('bg-amber-100', 'dark:bg-amber-900/40');
      }, 2000);
    }
  }, []);

  // Handler for save edited message
  const handleSaveEditedMessage = useCallback(async (messageId: string, newContent: string) => {
    try {
      await updateMessage(messageId, { content: newContent });
      showToast('Message updated successfully', 'success');
    } catch (error) {
      console.error('Failed to update message:', error);
      showToast('Failed to update message', 'error');
      throw error;
    }
  }, [updateMessage]);

  // Load reactions disabled (loadReactionsForMessage / subscribeToMessageReactions not in store)

  // Pagination managed by store using cursors

  return (
    <div className="flex h-full w-full min-h-0 flex-col gap-2 rounded-none border-0 bg-white py-2 xl:flex-row xl:gap-3 xl:py-3 px-0 dark:bg-gray-900/95">
      {/* Left Sidebar - Conversation list */}
      <div className="flex min-h-0 w-full min-w-[26rem] flex-shrink-0 flex-col overflow-hidden rounded-lg border border-slate-200/80 bg-white dark:border-gray-700 dark:bg-gray-800/80 xl:h-full xl:max-h-none xl:w-[26rem] xl:min-w-[26rem] xl:max-w-[26rem] max-h-[42vh] xl:max-h-none px-3 py-3 space-y-3">
        {/* Header */}
        <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-gray-600/50 dark:bg-gray-800/60 sm:rounded-2xl">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100 sm:text-xl">Messages</h1>
              <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Chat with your team</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowGroupChatModal(true)}
                className="p-2 text-white rounded-full bg-gradient-to-r from-emerald-500 to-green-600 shadow-[0_10px_25px_rgba(16,185,129,0.35)] transition-all duration-200 hover:shadow-[0_15px_30px_rgba(16,185,129,0.45)]"
                title="Create group chat"
              >
                <Users className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search conversations..."
              className="w-full rounded-xl border border-slate-200/80 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-700 transition focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="scrollbar-purple flex-1 min-h-0 overflow-y-auto rounded-xl border border-slate-200/70 bg-white px-3 py-3 dark:border-gray-600/50 dark:bg-gray-800/50 sm:rounded-2xl">
          {conversationsLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="flex flex-col items-center space-y-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="text-sm text-gray-500">Loading conversations...</p>
              </div>
            </div>
          ) : conversationsError ? (
            <div className="flex items-center justify-center h-40 text-red-500">
              <div className="text-center">
                <p className="text-sm font-medium">{conversationsError}</p>
                <button className="mt-2 text-xs text-blue-600 hover:text-blue-800">
                  Try again
                </button>
              </div>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-gray-500">
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <MessageCircle className="w-8 h-8" />
                </div>
                <p className="text-sm font-medium">
                  {searchQuery ? 'No conversations found' : 'No conversations yet'}
                </p>
                <p className="text-xs mt-1">
                  {searchQuery ? 'Try a different search term' : 'Start a new conversation to begin chatting'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredConversations.map((conversation) => {
                // For direct conversations, find the other user's ID
                const otherMember = conversation.conversationType === 'DIRECT'
                  ? conversation.members?.find((m: any) => m.userId !== currentUser?.id)
                  : null;
                const isOtherUserOnline = otherMember ? isUserOnline(otherMember.userId) : false;

                return (
                  <div
                    key={conversation.id}
                    onClick={() => handleConversationSelect(conversation.id)}
                    className={`group relative flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors sm:rounded-2xl sm:px-4 sm:py-3.5 ${selectedConversation === conversation.id
                      ? 'border-blue-300 bg-blue-50/90 dark:border-blue-600/70 dark:bg-blue-900/30'
                      : 'border-transparent bg-slate-50/70 hover:bg-slate-100/90 dark:bg-gray-700/40 dark:hover:bg-gray-700/60'
                      }`}
                  >
                    {/* Avatar with Online Status */}
                    <div className="relative flex-shrink-0">
                      <UserAvatar
                        user={{
                          id: otherMember?.userId || conversation.id,
                          fullName: getConversationDisplayName(conversation),
                          avatar: conversation.avatar
                        }}
                        size="md"
                        showOnlineStatus={conversation.conversationType === 'DIRECT'}
                        clickable={false}
                      />
                      {/* Additional online indicator for visual emphasis */}
                      {conversation.conversationType === 'DIRECT' && isOtherUserOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]">
                          <div className="absolute inset-0 rounded-full bg-emerald-500 opacity-30 animate-ping"></div>
                        </div>
                      )}
                    </div>

                    {/* Conversation Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-semibold text-gray-900 truncate">
                            {getConversationDisplayName(conversation)}
                          </h4>
                          {/* Online badge for direct conversations */}
                          {conversation.conversationType === 'DIRECT' && isOtherUserOnline && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-100 text-green-700">
                              Online
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-500 font-medium">
                          {formatTime(conversation.updatedAt)}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600 truncate">
                        {getLastMessage(conversation)}
                      </p>
                    </div>

                    {/* Unread count */}
                    {getUnreadCount(conversation.id) > 0 && (
                      <div className="flex-shrink-0">
                        <span className="w-6 h-6 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center font-semibold shadow-sm">
                          {getUnreadCount(conversation.id) > 9 ? '9+' : getUnreadCount(conversation.id)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>



      {/* Center - Chat Area (rộng nhất có thể) */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-slate-200/80 bg-white dark:border-gray-700 dark:bg-gray-800/80 px-3 py-3 space-y-3 lg:px-5">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="flex flex-shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/80 px-4 py-3 dark:border-gray-600/50 dark:bg-gray-800/60 lg:px-5 lg:py-4">
              <div className="flex min-w-0 items-center gap-4">
                {(() => {
                  const otherMember = storeSelectedConversation?.conversationType === 'DIRECT'
                    ? storeSelectedConversation.members?.find((m: any) => m.userId !== currentUser?.id)
                    : null;
                  const isOtherUserOnline = otherMember ? isUserOnline(otherMember.userId) : false;

                  return (
                    <>
                      <div className="relative flex-shrink-0">
                        <UserAvatar
                          user={{
                            id: otherMember?.userId || storeSelectedConversation?.id || '',
                            fullName: storeSelectedConversation ? getConversationDisplayName(storeSelectedConversation) : '',
                            avatar: storeSelectedConversation?.avatar
                          }}
                          size="md"
                          showOnlineStatus={storeSelectedConversation?.conversationType === 'DIRECT'}
                          clickable={false}
                        />
                      </div>

                      <div className="space-y-1 min-w-0">
                        <h3 className="truncate font-semibold text-gray-900 text-base">
                          {storeSelectedConversation && getConversationDisplayName(storeSelectedConversation)}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                          {storeSelectedConversation?.conversationType === 'DIRECT' && (
                            <>
                              <div className={`w-2 h-2 rounded-full ${isOtherUserOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                              <p>{isOtherUserOnline ? 'Active now' : 'Offline'}</p>
                            </>
                          )}
                          {storeSelectedConversation?.conversationType === 'GROUP' && (
                            <>
                              <div className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                              <p>{wsConnected ? 'Connected' : 'Connecting...'}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="flex items-center space-x-3">
                <button
                  className="p-3 rounded-2xl border border-white/70 bg-white/70 text-blue-600 transition-all duration-200 shadow-sm hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50 hover:shadow-md"
                  title="Voice Call"
                >
                  <Phone className="w-5 h-5" />
                </button>
                <button
                  className="p-3 rounded-2xl border border-white/70 bg-white/70 text-blue-600 transition-all duration-200 shadow-sm hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50 hover:shadow-md"
                  title="Video Call"
                >
                  <Video className="w-5 h-5" />
                </button>
                <button
                  onClick={handleConversationDetails}
                  className="p-3 rounded-2xl border border-white/70 bg-white/70 text-gray-500 transition-all duration-200 shadow-sm hover:-translate-y-0.5 hover:border-gray-200 hover:bg-gray-100 hover:text-gray-700 hover:shadow-md"
                  title="Conversation Info"
                >
                  <Info className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content area (messages + input) */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
                {/* Messages Area */}
                <div className="scrollbar-purple flex min-h-0 flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200/70 bg-slate-50/50 px-3 py-4 dark:border-gray-600/50 dark:bg-gray-900/40" ref={messagesContainerRef} onScroll={handleScrollLoadMore}>
                  {!Array.isArray(currentConversationMessages) || currentConversationMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8">
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                        <MessageCircle className="w-10 h-10" />
                      </div>
                      <h3 className="text-xl font-semibold mb-2">No messages yet</h3>
                      <p className="text-center max-w-sm">
                        Start the conversation with <span className="font-semibold text-gray-700">{storeSelectedConversation && getConversationDisplayName(storeSelectedConversation)}</span>
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 py-4">
                      {Array.isArray(currentConversationMessages) && currentConversationMessages.map((message) => {
                        const isCurrentUser = currentUserIdStr != null && currentUserIdStr === String(message.senderId);

                        return (
                          <div
                            key={message.id}
                            id={`message-${message.id}`}
                            className="transition-colors duration-300"
                          >
                            <MessageBubble
                              message={message}
                              isOwn={isCurrentUser}
                              showAvatar={true}
                              reactions={message.reactions || []}
                              onReply={handleReplyMessage}
                              onEdit={isCurrentUser ? handleEditMessage : undefined}
                              onDelete={isCurrentUser ? handleDeleteMessage : undefined}
                              onToggleReaction={handleToggleReaction}
                              onScrollToMessage={handleScrollToMessage}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Chat Input */}
                <div className="flex-shrink-0 rounded-xl border border-slate-200/70 bg-white px-4 py-4 dark:border-gray-600/50 dark:bg-gray-800/80">
                  {/* Reply Preview */}
                  {replyTo && (
                    <div className="mb-3">
                      <ReplyPreview
                        message={replyTo}
                        onCancel={() => setReplyTo(null)}
                      />
                    </div>
                  )}

                  <div className="flex items-end space-x-4">
                    <div className="flex-1">
                      <textarea
                        value={messageInput}
                        onChange={handleInputChange}
                        onKeyPress={handleKeyPress}
                        placeholder={`Message ${storeSelectedConversation ? getConversationDisplayName(storeSelectedConversation) : ''}...`}
                        className="w-full min-h-[48px] max-h-[120px] resize-none rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-sm text-slate-700 shadow-inner focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                        disabled={!wsConnected || isSending}
                        rows={1}
                      />
                    </div>
                    <button
                      onClick={handleSendMessage}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 font-semibold text-white shadow-[0_15px_35px_rgba(37,99,235,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_rgba(37,99,235,0.4)] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:translate-y-0"
                      disabled={!wsConnected || isSending || !messageInput.trim()}
                    >
                      {isSending ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Sending...</span>
                        </div>
                      ) : (
                        'Send'
                      )}
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </>
        ) : (
          /* Welcome Screen - dùng hết chiều ngang, tránh khoảng trống hai bên */
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-12 dark:border-gray-600 dark:bg-gray-800/50 sm:px-8 lg:px-12">
            <div className="w-full max-w-2xl text-center">
              <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-purple-100 shadow-md sm:mb-8 sm:h-32 sm:w-32 dark:from-blue-900/40 dark:to-purple-900/40">
                <MessageCircle className="h-10 w-10 text-blue-600 sm:h-14 sm:w-14 dark:text-blue-400" />
              </div>
              <h2 className="mb-3 text-2xl font-bold text-gray-900 dark:text-gray-100 sm:text-3xl">Welcome to Messages</h2>
              <p className="mx-auto mb-8 max-w-xl text-base text-gray-600 dark:text-gray-400 sm:text-lg">
                Select a conversation from the sidebar to start chatting with your team members.
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
                <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 py-4 px-4 dark:border-gray-600/80 dark:bg-gray-700/50">
                  <div className="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-green-500" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Real-time messaging</span>
                </div>
                <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 py-4 px-4 dark:border-gray-600/80 dark:bg-gray-700/50">
                  <div className="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-blue-500" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Team collaboration</span>
                </div>
                <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 py-4 px-4 dark:border-gray-600/80 dark:bg-gray-700/50">
                  <div className="h-2.5 w-2.5 flex-shrink-0 rounded-full bg-purple-500" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Secure chat</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right panel - Conversation details (mở rộng) */}
      {showConversationDetails && storeSelectedConversation && (
        <div className="flex min-h-0 w-full min-w-[20rem] flex-shrink-0 flex-col overflow-hidden rounded-lg border border-slate-200/80 bg-white dark:border-gray-700 dark:bg-gray-800/80 xl:h-full xl:w-[22rem] xl:min-w-[22rem] xl:max-w-[22rem] max-h-[45vh] xl:max-h-none px-4 py-4 space-y-4">
            <div className="flex-shrink-0 pb-4 border-b border-slate-200/80 dark:border-gray-600/80">
              {(() => {
                const isDirect = storeSelectedConversation.conversationType === 'DIRECT';
                const otherMember = isDirect
                  ? storeSelectedConversation.members?.find((mb: { userId: string }) => String(mb.userId) !== currentUserIdStr)
                  : null;
                const profileHref = otherMember ? `/profile/${otherMember.userId}` : null;
                const displayName = getConversationDisplayName(storeSelectedConversation);
                const content = (
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(storeSelectedConversation.id)} text-sm font-bold text-white`}>
                      {getInitials(displayName)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">{getConversationDisplayName(storeSelectedConversation)}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {isDirect ? 'Direct Message' : 'Group Chat'}
                      </p>
                    </div>
                  </div>
                );
                return profileHref ? (
                  <Link
                    to={profileHref}
                    className="block rounded-lg outline-none ring-0 transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-gray-700/50"
                    title="Xem profile"
                  >
                    {content}
                  </Link>
                ) : (
                  <div>{content}</div>
                );
              })()}
            </div>

            <div className="scrollbar-purple min-h-0 flex-1 space-y-4 overflow-y-auto">
              <div className="rounded-2xl border border-white/60 bg-slate-50/80 px-6 py-5 shadow-inner">
                <div className="flex items-center space-x-2">
                  <MessageCircle className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">  Messages</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1">{Array.isArray(currentConversationMessages) ? currentConversationMessages.length : 0}</p>
              </div>

              {storeSelectedConversation.conversationType === 'GROUP' && (
                <div className="rounded-2xl border border-white/60 bg-slate-50/80 px-6 py-5 shadow-inner dark:border-gray-600/80 dark:bg-gray-800/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Members</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddMemberModal(true)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                      title="Thêm thành viên"
                    >
                      <UserPlus className="h-4 w-4" />
                      Add member
                    </button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {membersLoading ? (
                      <div className="text-xs text-gray-500">Loading members...</div>
                    ) : currentConversationMembers.length === 0 ? (
                      <div className="text-xs text-gray-500">No members</div>
                    ) : (
                      currentConversationMembers.map((m) => {
                        const userIdStr = m.userId != null ? String(m.userId) : '';
                        const isCurrentUserMember = userIdStr === currentUserIdStr;
                        // Thẻ "You": dùng currentUser từ profile store, không fetch qua member list (tránh id số 109 → 400)
                        const memberUser = isCurrentUserMember ? null : memberUsers.get(userIdStr);
                        const displayUser = isCurrentUserMember ? currentUser : memberUser;
                        const isMemberOnline = isUserOnline(userIdStr);

                        const profilePath = isCurrentUserMember ? '/profile' : (userIdStr && isValidUUID(userIdStr) ? `/profile/${userIdStr}` : '#');

                        return (
                          <div
                            key={m.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-white/80 p-3 transition hover:border-slate-300 dark:border-gray-600/70 dark:bg-gray-700/50"
                          >
                            <Link
                              to={profilePath}
                              className="flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-none ring-0 transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-gray-600/50"
                              title={isCurrentUserMember ? 'Xem profile của bạn' : 'Xem profile'}
                            >
                              <div className="relative flex-shrink-0">
                                <UserAvatar
                                  user={{
                                    id: (displayUser?.id != null ? String(displayUser.id) : userIdStr) || m.id,
                                    fullName: displayUser?.fullName ?? memberUser?.fullName ?? m.nickname ?? 'Unknown User',
                                    avatar: displayUser?.avatar ?? memberUser?.avatar
                                  }}
                                  size="sm"
                                  showOnlineStatus={!isCurrentUserMember}
                                  clickable={false}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {displayUser?.fullName ?? memberUser?.fullName ?? m.nickname ?? 'Unknown User'}
                                  </span>
                                  {isCurrentUserMember && (
                                    <span className="shrink-0 rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                      You
                                    </span>
                                  )}
                                  {!isCurrentUserMember && isMemberOnline && (
                                    <span className="inline-flex shrink-0">
                                      <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                                    </span>
                                  )}
                                </div>
                                <div className="mt-0.5 flex items-center gap-2">
                                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-gray-600 dark:text-gray-300">
                                    {m.role}
                                  </span>
                                  {(displayUser?.position ?? memberUser?.position) && (
                                    <span className="truncate text-[10px] text-gray-500 dark:text-gray-400">
                                      {displayUser?.position ?? memberUser?.position}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </Link>

                            {!isCurrentUserMember && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  deleteMember(m.id);
                                }}
                                className="shrink-0 rounded-lg bg-red-50/60 px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-100/70 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30"
                                title="Remove member"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                  <div className="mt-3 space-y-2">
                    {currentConversationMembers.find(cm => String(cm.userId) === currentUserIdStr) && (
                      <button
                        onClick={() => {
                          const me = currentConversationMembers.find(cm => String(cm.userId) === currentUserIdStr);
                          if (me) leaveConversation(me.id);
                        }}
                        className="w-full rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-gray-600 dark:bg-gray-700/50 dark:text-gray-300 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                      >
                        Leave group
                      </button>
                    )}
                    {/* Chỉ admin mới thấy: Giải tán / xóa nhóm */}
                    {isCurrentUserAdmin && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm('Bạn có chắc muốn giải tán nhóm? Toàn bộ thành viên sẽ bị rời khỏi cuộc trò chuyện.')) return;
                          try {
                            await deleteConversation(storeSelectedConversation.id);
                            setSelectedConversation(null);
                            setShowConversationDetails(false);
                            selectConversation(null);
                            fetchMyConversations();
                            showToast('Đã giải tán nhóm', 'success');
                          } catch (e) {
                            console.error('Failed to delete conversation:', e);
                            showToast('Không thể giải tán nhóm', 'error');
                          }
                        }}
                        className="w-full flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/80 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30"
                        title="Chỉ admin"
                      >
                        <Trash2 className="h-4 w-4" />
                        Giải tán nhóm
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-white/60 bg-slate-50/80 px-6 py-5 shadow-inner">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-medium text-gray-700">Created</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {new Date(storeSelectedConversation.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
        </div>
      )}

      {/* Conversation Details Inline Panel removed modal version */}

      {/* New Conversation Modal */}
      {showNewConversationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
              <h2 className="text-xl font-bold text-gray-900">New Conversation</h2>
              <button
                onClick={() => setShowNewConversationModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Conversation Name
                </label>
                <input
                  type="text"
                  placeholder="Enter conversation name..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option value="DIRECT">Direct Message</option>
                  <option value="GROUP">Group Chat</option>
                </select>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowNewConversationModal(false)}
                  className="flex-1 px-4 py-3 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </button>
                <button className="flex-1 px-4 py-3 bg-blue-600 text-white hover:bg-blue-700 rounded-xl font-medium transition-colors">
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Group Chat Create Modal */}
      <GroupChatCreateModal
        isOpen={showGroupChatModal}
        onClose={() => setShowGroupChatModal(false)}
        onSuccess={handleGroupChatSuccess}
        onError={handleGroupChatError}
      />

      {/* Add Members Modal (right panel - group chat) */}
      {storeSelectedConversation?.conversationType === 'GROUP' && (
        <AddMembersModal
          isOpen={showAddMemberModal}
          onClose={() => setShowAddMemberModal(false)}
          existingMemberIds={currentConversationMembers.map(m => String(m.userId))}
          onAddMember={async (userId: string) => {
            if (!storeSelectedConversation) return;
            try {
              await createMember({
                conversationId: storeSelectedConversation.id,
                userId,
                role: 'Member'
              });
              await fetchMembersByConversationId(storeSelectedConversation.id);
              setShowAddMemberModal(false);
              showToast('Đã thêm thành viên', 'success');
            } catch (e) {
              console.error('Failed to add member:', e);
              showToast('Không thể thêm thành viên', 'error');
              throw e;
            }
          }}
        />
      )}

      {/* Edit Message Modal */}
      {editingMessage && (
        <EditMessageModal
          message={editingMessage}
          isOpen={!!editingMessage}
          onClose={() => setEditingMessage(null)}
          onSave={handleSaveEditedMessage}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-[60] max-w-md rounded-2xl border px-5 py-4 shadow-[0_20px_45px_rgba(15,23,42,0.25)] backdrop-blur-lg ${toast.type === 'success'
          ? 'border-emerald-200 bg-white/80 text-emerald-700'
          : 'border-rose-200 bg-white/80 text-rose-700'
          }`}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="ml-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
