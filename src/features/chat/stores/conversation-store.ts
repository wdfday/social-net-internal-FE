import { create } from 'zustand';
import type { ConversationResponse, ConversationCreateRequest, ConversationUpdateRequest } from '../types';
import { conversationService } from '../services';
import { websocketService } from '../../../services';

interface ConversationState {
  conversations: ConversationResponse[];
  selectedConversation: ConversationResponse | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchMyConversations: () => Promise<void>;
  createConversation: (request: ConversationCreateRequest) => Promise<ConversationResponse | undefined>;
  updateConversation: (id: string, request: ConversationUpdateRequest) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  removeConversation: (id: string) => void;
  selectConversation: (conversation: ConversationResponse | null) => void;
  getConversation: (id: string) => Promise<ConversationResponse | undefined>;
  updateLastMessage: (conversationId: string, messageContent: string, messageAt: string, senderId: string) => void;
  addNewConversation: (conversation: ConversationResponse) => void;
  subscribeToNewConversations: () => () => void;
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  conversations: [],
  selectedConversation: null,
  isLoading: false,
  error: null,
};

export const useConversationStore = create<ConversationState>((set) => ({
  ...initialState,

  fetchMyConversations: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await conversationService.getMyConversations();
      console.log('[ConversationStore] API Response:', response);
      if (response.code === 200 && response.data) {
        console.log('[ConversationStore] Conversations data:', response.data);
        if (response.data.length > 0) {
          console.log('[ConversationStore] First conversation:', {
            id: response.data[0].id,
            name: response.data[0].name,
            lastMessageContent: response.data[0].lastMessageContent,
            lastMessageAt: response.data[0].lastMessageAt,
            lastMessageSenderId: response.data[0].lastMessageSenderId
          });
        }
        set({
          conversations: response.data,
          isLoading: false,
          error: null
        });
      } else {
        set({
          error: response.message || 'Failed to fetch conversations',
          isLoading: false
        });
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch conversations',
        isLoading: false
      });
      throw error; // Re-throw for component handling
    }
  },

  createConversation: async (request: ConversationCreateRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await conversationService.createConversation(request);
      console.log('[ConversationStore] createConversation response:', response);
      
      // Accept both 200 and 201 status codes (201 is standard for resource creation)
      if ((response.code === 200 || response.code === 201) && response.data) {
        set(state => ({
          conversations: [response.data!, ...state.conversations],
          isLoading: false
        }));
        console.log('[ConversationStore] Conversation created successfully:', response.data);
        return response.data;
      } else {
        console.warn('[ConversationStore] Unexpected response:', response);
        set({ isLoading: false });
        return undefined;
      }
    } catch (error) {
      console.error('[ConversationStore] Error creating conversation:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to create conversation',
        isLoading: false
      });
      return undefined;
    }
  },

  updateConversation: async (id: string, request: ConversationUpdateRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await conversationService.updateConversation(id, request);
      if (response.code === 200 && response.data) {
        set(state => ({
          conversations: state.conversations.map(conv =>
            conv.id === id ? response.data! : conv
          ),
          selectedConversation: state.selectedConversation?.id === id ? response.data! : state.selectedConversation,
          isLoading: false
        }));
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update conversation',
        isLoading: false
      });
    }
  },

  deleteConversation: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await conversationService.deleteConversation(id);
      set(state => ({
        conversations: state.conversations.filter(conv => conv.id !== id),
        selectedConversation: state.selectedConversation?.id === id ? null : state.selectedConversation,
        isLoading: false
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete conversation',
        isLoading: false
      });
    }
  },

  removeConversation: (id: string) => {
    // Remove conversation from local state without API call (used when user leaves)
    set(state => ({
      conversations: state.conversations.filter(conv => conv.id !== id),
      selectedConversation: state.selectedConversation?.id === id ? null : state.selectedConversation
    }));
  },

  selectConversation: (conversation: ConversationResponse | null) => {
    set({ selectedConversation: conversation });
  },

  getConversation: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await conversationService.getConversation(id);
      if (response.code === 200 && response.data) {
        set({ isLoading: false });
        return response.data;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to get conversation',
        isLoading: false
      });
    }
  },

  updateLastMessage: (conversationId: string, messageContent: string, messageAt: string, senderId: string) => {
    console.log('[ConversationStore] 🔄 updateLastMessage called:', {
      conversationId,
      messageContent: messageContent.substring(0, 30),
      messageAt,
      senderId
    });

    set(state => {
      console.log('[ConversationStore] Current conversations count:', state.conversations.length);
      const updatedConversations = state.conversations.map(conv => {
        if (conv.id === conversationId) {
          console.log('[ConversationStore] Updating conversation:', {
            id: conv.id,
            name: conv.name,
            oldLastMessageAt: conv.lastMessageAt,
            newLastMessageAt: messageAt
          });
          return {
            ...conv,
            lastMessageContent: messageContent,
            lastMessageAt: messageAt,
            lastMessageSenderId: senderId
          };
        }
        return conv;
      });

      // Sort conversations by lastMessageAt (most recent first)
      // Create a new sorted array instead of sorting in place
      const sortedConversations = [...updatedConversations].sort((a, b) => {
        if (!a.lastMessageAt && !b.lastMessageAt) return 0;
        if (!a.lastMessageAt) return 1;
        if (!b.lastMessageAt) return -1;
        return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime();
      });

      console.log('[ConversationStore] After sort, first 3 conversations:',
        sortedConversations.slice(0, 3).map(c => ({
          id: c.id,
          name: c.name,
          lastMessageAt: c.lastMessageAt
        }))
      );

      const newState = {
        conversations: sortedConversations
      };
      
      console.log('[ConversationStore] ✅ Returning new state, array reference changed:', 
        state.conversations !== sortedConversations);
      
      return newState;
    });
  },

  addNewConversation: (conversation: ConversationResponse) => {
    console.log('[ConversationStore] 📥 Adding new conversation from WebSocket:', conversation);
    set(state => {
      // Check if conversation already exists
      const exists = state.conversations.some(conv => conv.id === conversation.id);
      if (exists) {
        console.log('[ConversationStore] Conversation already exists, skipping');
        return state;
      }

      // Add new conversation to the top of the list
      return {
        conversations: [conversation, ...state.conversations]
      };
    });
  },

  subscribeToNewConversations: () => {
    console.log('[ConversationStore] 🔌 Subscribing to new conversations');
    
    // Wait for WebSocket connection
    const waitForConnection = () => {
      if (websocketService.isConnected()) {
        // Subscribe to new conversations
        const newConvSubscription = websocketService.subscribe('/user/queue/conversations/new', (conversation: any) => {
          console.log('[ConversationStore] 📨 Received new conversation via WebSocket:', conversation);
          useConversationStore.getState().addNewConversation(conversation as ConversationResponse);
        });

        // Subscribe to deleted conversations (admin deletes entire conversation)
        const deleteConvSubscription = websocketService.subscribe('/user/queue/conversations/delete', (conversationId: any) => {
          console.log('[ConversationStore] 🗑️ Received conversation delete via WebSocket:', conversationId);
          useConversationStore.getState().removeConversation(conversationId as string);
        });

        // Subscribe to leave conversations (user leaves or is removed from conversation)
        const leaveConvSubscription = websocketService.subscribe('/user/queue/conversations/leave', (conversationId: any) => {
          console.log('[ConversationStore] 👋 User left conversation via WebSocket:', conversationId);
          useConversationStore.getState().removeConversation(conversationId as string);
        });

        console.log('[ConversationStore] ✅ Subscribed to new, delete, and leave conversations');
        
        // Return unsubscribe function
        return () => {
          if (newConvSubscription) {
            newConvSubscription.unsubscribe();
          }
          if (deleteConvSubscription) {
            deleteConvSubscription.unsubscribe();
          }
          if (leaveConvSubscription) {
            leaveConvSubscription.unsubscribe();
          }
          console.log('[ConversationStore] 🔌 Unsubscribed from conversations');
        };
      } else {
        console.log('[ConversationStore] ⏳ WebSocket not connected, retrying...');
        setTimeout(waitForConnection, 1000);
        return () => {}; // Return empty unsubscribe function
      }
    };

    return waitForConnection();
  },

  clearError: () => set({ error: null }),

  reset: () => set(initialState)
})); 