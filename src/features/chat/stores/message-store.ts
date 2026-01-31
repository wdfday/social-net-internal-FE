import { create } from 'zustand';
import type {
  MessageResponse,
  MessageCreateRequest,
  MessageUpdateRequest,
  MessagePageResponse,
  MessagePaginationState,
  MessagePaginationOptions
} from '../types';
import { messageService } from '../services';
import { conversationWebSocketService } from '../../../services';
import { useAuthStore } from '../../auth';
import { useConversationStore } from './conversation-store';
import { useMemberStore } from './member-store';

interface MessageState {
  messages: MessageResponse[];
  currentConversationMessages: MessageResponse[];
  isLoading: boolean;
  error: string | null;
  currentConversationId: string | null;
  wsConnected: boolean;

  // Pagination state
  pagination: MessagePaginationState;

  // Actions
  createMessage: (request: MessageCreateRequest) => Promise<MessageResponse | undefined>;
  updateMessage: (id: string, request: MessageUpdateRequest) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  fetchMessagesByConversationId: (conversationId: string, options?: MessagePaginationOptions) => Promise<void>;
  loadOlderMessages: (conversationId: string) => Promise<void>;
  loadNewerMessages: (conversationId: string) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  addMessageToConversation: (message: MessageResponse) => void;
  updateMessageInConversation: (message: MessageResponse) => void;
  removeMessageFromConversation: (messageId: string) => void;
  clearCurrentConversationMessages: () => void;
  clearError: () => void;
  
  // Search & Pin actions
  searchMessages: (conversationId: string, query: string) => Promise<MessageResponse[]>;
  pinMessage: (messageId: string) => Promise<void>;
  unpinMessage: (messageId: string) => Promise<void>;
  getPinnedMessages: (conversationId: string) => Promise<MessageResponse[]>;

  // WebSocket actions
  subscribeToConversation: (conversationId: string) => void;
  unsubscribeFromConversation: (conversationId: string) => void;
  sendMessageViaWebSocket: (request: MessageCreateRequest) => void;
  sendTyping: (conversationId: string) => void;
  markConversationAsRead: (conversationId: string) => void;
  connectWebSocket: () => void;
  disconnectWebSocket: () => void;

  reset: () => void;
}

const initialPaginationState: MessagePaginationState = {
  currentCursor: null,
  hasMoreMessages: true,
  hasPreviousMessages: false,
  isLoading: false,
  isLoadingMore: false,
  isLoadingPrevious: false,
  isFirstPage: true,
  isLastPage: false,
};

const initialState = {
  messages: [],
  currentConversationMessages: [],
  isLoading: false,
  error: null,
  currentConversationId: null,
  wsConnected: false,
  pagination: initialPaginationState,
};

export const useMessageStore = create<MessageState>((set, get) => ({
  ...initialState,

  createMessage: async (request: MessageCreateRequest) => {
    try {
      const response = await messageService.createMessage(request);
      if (response.code === 200 && response.data) {
        // Add message to the current conversation messages if it's the active conversation
        const currentMessages = get().currentConversationMessages;
        if (currentMessages.length === 0 || currentMessages[0]?.conversationId === request.conversationId) {
          set(state => ({
            currentConversationMessages: [...state.currentConversationMessages, response.data!]
          }));
        }

        set(state => ({
          messages: [response.data!, ...state.messages]
        }));

        return response.data;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create message'
      });
    }
  },

  updateMessage: async (id: string, request: MessageUpdateRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await messageService.updateMessage(id, request);
      if (response.code === 200 && response.data) {
        set(state => ({
          messages: state.messages.map(message =>
            message.id === id ? response.data! : message
          ),
          currentConversationMessages: state.currentConversationMessages.map(message =>
            message.id === id ? response.data! : message
          ),
          isLoading: false
        }));
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update message',
        isLoading: false
      });
    }
  },

  deleteMessage: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await messageService.deleteMessage(id);
      set(state => ({
        messages: state.messages.filter(message => message.id !== id),
        currentConversationMessages: state.currentConversationMessages.filter(message => message.id !== id),
        isLoading: false
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete message',
        isLoading: false
      });
    }
  },

  markAsRead: async (id: string) => {
    try {
      await messageService.markAsRead(id);
      // Update message status in local state
      set(state => ({
        messages: state.messages.map(message =>
          message.id === id ? { ...message, status: 'READ' } : message
        ),
        currentConversationMessages: state.currentConversationMessages.map(message =>
          message.id === id ? { ...message, status: 'READ' } : message
        )
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to mark message as read'
      });
    }
  },

  fetchMessagesByConversationId: async (conversationId: string, options: MessagePaginationOptions = {}) => {
    set({
      isLoading: true,
      error: null,
      pagination: { ...get().pagination, isLoading: true }
    });

    try {
      const response = await messageService.getMessagesByConversationId(conversationId, options);
      if (response.code === 200 && response.data) {
        const pageData: MessagePageResponse = response.data;

        // Sort messages by createdAt to ensure proper order
        const sortedMessages = pageData.messages.sort((a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

        set(state => ({
          currentConversationMessages: sortedMessages,
          currentConversationId: conversationId,
          pagination: {
            currentCursor: pageData.nextCursor,
            hasMoreMessages: pageData.hasNext,
            hasPreviousMessages: pageData.hasPrevious,
            isLoading: false,
            isLoadingMore: false,
            isLoadingPrevious: false,
            isFirstPage: pageData.isFirstPage,
            isLastPage: pageData.isLastPage,
          },
          isLoading: false
        }));
      } else {
        set({
          error: 'Failed to fetch messages: Invalid response',
          isLoading: false,
          pagination: { ...get().pagination, isLoading: false }
        });
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch messages',
        isLoading: false,
        pagination: { ...get().pagination, isLoading: false }
      });
    }
  },

  loadOlderMessages: async (conversationId: string): Promise<void> => {
    const { pagination } = get();
    if (!pagination.hasMoreMessages || pagination.isLoadingMore || !pagination.currentCursor) return Promise.resolve();

    set({
      pagination: { ...pagination, isLoadingMore: true }
    });

    try {
      const response = await messageService.getOlderMessages(conversationId, pagination.currentCursor);
      if (response.code === 200 && response.data) {
        const pageData: MessagePageResponse = response.data;

        set(state => ({
          currentConversationMessages: [...pageData.messages, ...state.currentConversationMessages],
          pagination: {
            ...state.pagination,
            currentCursor: pageData.nextCursor,
            hasMoreMessages: pageData.hasNext,
            isLoadingMore: false,
            isFirstPage: pageData.isFirstPage,
          }
        }));

        // Return void as per interface
      }
    } catch (error) {
      console.error('Error loading older messages:', error);
      set({
        pagination: { ...get().pagination, isLoadingMore: false }
      });
    }
  },

  loadNewerMessages: async (conversationId: string) => {
    const { pagination } = get();
    if (!pagination.currentCursor || pagination.isLoadingPrevious) return;

    set({
      pagination: { ...pagination, isLoadingPrevious: true }
    });

    try {
      const response = await messageService.getNewerMessages(conversationId, pagination.currentCursor);
      if (response.code === 200 && response.data) {
        const pageData: MessagePageResponse = response.data;

        set(state => ({
          currentConversationMessages: [...state.currentConversationMessages, ...pageData.messages],
          pagination: {
            ...state.pagination,
            currentCursor: pageData.nextCursor,
            hasPreviousMessages: pageData.hasPrevious,
            isLoadingPrevious: false,
            isLastPage: pageData.isLastPage,
          }
        }));
      }
    } catch (error) {
      console.error('Error loading newer messages:', error);
      set({
        pagination: { ...get().pagination, isLoadingPrevious: false }
      });
    }
  },

  addMessageToConversation: (message: MessageResponse) => {
    console.log('[MessageStore] addMessageToConversation called:', {
      id: message.id,
      content: message.content,
      createdAt: message.createdAt,
      isTemp: message.id.startsWith('temp-')
    });

    // Check if message already exists BEFORE updating anything
    const messageExists = get().currentConversationMessages.some(m => m.id === message.id);
    if (messageExists) {
      console.log('[MessageStore] Message already exists, skipping:', message.id);
      return;
    }

    // Update last message in conversation store FIRST (outside of set)
    // This ensures the conversation list updates immediately
    if (message.conversationId) {
      const isOptimistic = message.id.startsWith('temp-');
      console.log('[MessageStore] Updating conversation last message:', {
        conversationId: message.conversationId,
        content: message.content,
        createdAt: message.createdAt,
        isOptimistic
      });

      useConversationStore.getState().updateLastMessage(
        message.conversationId,
        message.content,
        message.createdAt,
        message.senderId
      );
    }

    // Now update message store
    set(state => {

      // If this is a real message (not temp), replace any optimistic message with same content AND sender
      if (!message.id.startsWith('temp-')) {
        // Normalize senderIds for comparison (handle string vs number)
        const normalizedSenderId = String(message.senderId);
        
        // Find matching optimistic messages
        const optimisticMessages = state.currentConversationMessages.filter(m => 
          m.id.startsWith('temp-') && 
          m.content === message.content && 
          String(m.senderId) === normalizedSenderId
        );
        
        console.log('[MessageStore] Real message received:', {
          id: message.id,
          content: message.content.substring(0, 50),
          senderId: message.senderId,
          senderIdType: typeof message.senderId,
          normalizedSenderId,
          optimisticFound: optimisticMessages.length,
          optimisticIds: optimisticMessages.map(m => ({ id: m.id, senderId: m.senderId, senderIdType: typeof m.senderId })),
          allTempMessages: state.currentConversationMessages.filter(m => m.id.startsWith('temp-')).map(m => ({
            id: m.id,
            content: m.content.substring(0, 30),
            senderId: m.senderId,
            senderIdType: typeof m.senderId
          }))
        });

        const filteredMessages = state.currentConversationMessages.filter(m => {
          // Keep all non-temp messages
          if (!m.id.startsWith('temp-')) return true;
          
          // Remove temp message if it matches content AND senderId (our optimistic message)
          const shouldRemove = m.content === message.content && String(m.senderId) === normalizedSenderId;
          if (shouldRemove) {
            console.log('[MessageStore] Removing optimistic message:', m.id);
          }
          return !shouldRemove;
        });

        console.log('[MessageStore] Replacing optimistic message with real message');

        return {
          currentConversationMessages: [...filteredMessages, message],
          messages: [message, ...state.messages.filter(m => {
            if (!m.id.startsWith('temp-')) return true;
            return !(m.content === message.content && String(m.senderId) === normalizedSenderId);
          })]
        };
      }

      // This is an optimistic message
      console.log('[MessageStore] Adding optimistic message');
      return {
        currentConversationMessages: [...state.currentConversationMessages, message],
        messages: [message, ...state.messages]
      };
    });
  },

  updateMessageInConversation: (message: MessageResponse) => {
    set(state => ({
      currentConversationMessages: state.currentConversationMessages.map(msg =>
        msg.id === message.id ? message : msg
      ),
      messages: state.messages.map(msg =>
        msg.id === message.id ? message : msg
      )
    }));
  },

  removeMessageFromConversation: (messageId: string) => {
    set(state => ({
      currentConversationMessages: state.currentConversationMessages.filter(msg => msg.id !== messageId),
      messages: state.messages.filter(msg => msg.id !== messageId)
    }));
  },

  clearCurrentConversationMessages: () => {
    set({
      currentConversationMessages: [],
      currentConversationId: null,
      pagination: initialPaginationState
    });
  },

  clearError: () => set({ error: null }),

  // WebSocket actions
  subscribeToConversation: (conversationId: string) => {
    const { currentConversationId } = get();

    // Unsubscribe from previous conversation if different
    if (currentConversationId && currentConversationId !== conversationId) {
      conversationWebSocketService.unsubscribeFromConversation(currentConversationId);
    }

    // Subscribe to new conversation
    if (conversationWebSocketService.subscribeToConversation(conversationId)) {
      set({ currentConversationId: conversationId });

      // Set up message handlers
      conversationWebSocketService.onMessage(conversationId, (message) => {
        get().addMessageToConversation(message);
      });

      conversationWebSocketService.onMessageUpdate(conversationId, (message) => {
        get().updateMessageInConversation(message);
      });

      conversationWebSocketService.onMessageDelete(conversationId, (messageId) => {
        get().removeMessageFromConversation(messageId);
      });

      // Member add/remove realtime: refresh member list khi có thêm/xóa thành viên
      conversationWebSocketService.onMemberAdd(conversationId, () => {
        useMemberStore.getState().fetchMembersByConversationId(conversationId);
      });
      conversationWebSocketService.onMemberRemove(conversationId, () => {
        useMemberStore.getState().fetchMembersByConversationId(conversationId);
      });
    }
  },

  unsubscribeFromConversation: (conversationId: string) => {
    conversationWebSocketService.unsubscribeFromConversation(conversationId);
    set({ currentConversationId: null });
  },

  sendMessageViaWebSocket: (request: MessageCreateRequest) => {
    // Create optimistic message for immediate UI feedback
    const replyMessage = request.replyToId
      ? get().currentConversationMessages.find((m) => m.id === request.replyToId)
      : undefined;

    // Get current user ID - need to import at top of file
    // For now, extract from access token or use a workaround
    let currentUserId = '';
    try {
      const accessToken = useAuthStore.getState().accessToken;
      if (accessToken) {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        currentUserId = String(payload.userId || payload.sub || payload.id || '');
      }
    } catch (e) {
      console.error('[MessageStore] Failed to extract user ID from token:', e);
    }
    
    const optimisticMessage: MessageResponse = {
      id: `temp-${Date.now()}-${Math.random()}`,
      conversationId: request.conversationId,
      senderId: currentUserId,
      content: request.content,
      createdAt: new Date().toISOString(),
      status: 'SENDING' as any,
      hasFile: Boolean(request.fileIds && request.fileIds.length > 0),
      fileIds: request.fileIds ?? [],
      files: [],
      replyToId: request.replyToId,
      replyTo: replyMessage
    };

    console.log('[MessageStore] Creating optimistic message:', {
      id: optimisticMessage.id,
      content: optimisticMessage.content.substring(0, 50),
      senderId: optimisticMessage.senderId,
      senderIdType: typeof optimisticMessage.senderId
    });

    // Add optimistic message to UI
    get().addMessageToConversation(optimisticMessage);

    try {
      // Send via WebSocket
      conversationWebSocketService.sendMessage({
        conversationId: request.conversationId,
        content: request.content,
        fileIds: request.fileIds,
        replyToId: request.replyToId
      });
    } catch (error) {
      console.error('Failed to send message via WebSocket:', error);
      // Update optimistic message to show error
      const errorMessage = { ...optimisticMessage, status: 'FAILED' as any };
      get().updateMessageInConversation(errorMessage);

      // Fallback to HTTP if WebSocket fails
      get().createMessage(request).catch(err => {
        console.error('Fallback HTTP send also failed:', err);
        // Remove the failed message
        get().removeMessageFromConversation(optimisticMessage.id);
      });
    }
  },

  // Basic throttle to avoid spamming typing events
  sendTyping: (() => {
    const lastSentByConversation: Record<string, number> = {};
    const TYPING_THROTTLE_MS = 1500;
    return (conversationId: string) => {
      const now = Date.now();
      const last = lastSentByConversation[conversationId] || 0;
      if (now - last < TYPING_THROTTLE_MS) return;
      lastSentByConversation[conversationId] = now;
      conversationWebSocketService.sendTyping(conversationId);
    };
  })(),

  // Mark conversation as read via WebSocket
  // Server will extract userId from Principal automatically
  // Only send if there are unread messages
  markConversationAsRead: (conversationId: string) => {
    const state = get();
    
    // Check if there are any messages in current conversation
    if (state.currentConversationId !== conversationId || state.currentConversationMessages.length === 0) {
      console.log('[MessageStore] No messages to mark as read');
      return;
    }

    // Get current member's readAt from member store
    const currentMember = useMemberStore.getState().currentMember;
    
    if (!currentMember) {
      console.log('[MessageStore] No current member found');
      return;
    }

    // Get the latest message timestamp
    const latestMessage = state.currentConversationMessages[state.currentConversationMessages.length - 1];
    const latestMessageTime = new Date(latestMessage.createdAt).getTime();
    
    // Check if member has already read all messages
    if (currentMember.readAt) {
      const readAtTime = new Date(currentMember.readAt).getTime();
      if (readAtTime >= latestMessageTime) {
        console.log('[MessageStore] All messages already read, skipping readAt update');
        return;
      }
    }

    console.log('[MessageStore] 📖 Marking conversation as read (has unread messages):', conversationId);
    conversationWebSocketService.markAsRead(conversationId);
  },

  connectWebSocket: () => {
    conversationWebSocketService.connect();
    set({ wsConnected: conversationWebSocketService.isConnected() });

    // Keep wsConnected in sync with real socket events
    conversationWebSocketService.onConnect(() => {
      set({ wsConnected: true });
      console.log('[MessageStore] WebSocket connected');
    });

    conversationWebSocketService.onDisconnect(() => {
      set({ wsConnected: false });
      console.log('[MessageStore] WebSocket disconnected');
    });

    // Return cleanup when store is torn down (noop here). Consumers should call disconnectWebSocket.
  },

  disconnectWebSocket: () => {
    conversationWebSocketService.disconnect();
    set({ wsConnected: false });
  },

  // Search messages
  searchMessages: async (conversationId: string, query: string) => {
    try {
      const response = await messageService.searchMessages(conversationId, query);
      if (response.code === 200 && response.data) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('Failed to search messages:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to search messages' });
      return [];
    }
  },

  // Pin message
  pinMessage: async (messageId: string) => {
    try {
      await messageService.pinMessage(messageId);
      // Update message in store
      set(state => ({
        currentConversationMessages: state.currentConversationMessages.map(msg =>
          msg.id === messageId ? { ...msg, isPinned: true, pinnedAt: new Date().toISOString() } : msg
        ),
        messages: state.messages.map(msg =>
          msg.id === messageId ? { ...msg, isPinned: true, pinnedAt: new Date().toISOString() } : msg
        )
      }));
    } catch (error) {
      console.error('Failed to pin message:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to pin message' });
      throw error;
    }
  },

  // Unpin message
  unpinMessage: async (messageId: string) => {
    try {
      await messageService.unpinMessage(messageId);
      // Update message in store
      set(state => ({
        currentConversationMessages: state.currentConversationMessages.map(msg =>
          msg.id === messageId ? { ...msg, isPinned: false, pinnedAt: undefined } : msg
        ),
        messages: state.messages.map(msg =>
          msg.id === messageId ? { ...msg, isPinned: false, pinnedAt: undefined } : msg
        )
      }));
    } catch (error) {
      console.error('Failed to unpin message:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to unpin message' });
      throw error;
    }
  },

  // Get pinned messages
  getPinnedMessages: async (conversationId: string) => {
    try {
      const response = await messageService.getPinnedMessages(conversationId);
      if (response.code === 200 && response.data) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('Failed to get pinned messages:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to get pinned messages' });
      return [];
    }
  },

  reset: () => set(initialState)
})); 