import { useEffect, useCallback, useState } from 'react';
import { useAuthStore } from '../../auth';
import { conversationWebSocketService } from '../../../services';

interface UseWebSocketMessagingOptions {
  autoConnect?: boolean;
  conversationId?: string;
}

interface UseWebSocketMessagingReturn {
  isConnected: boolean;
  isSubscribed: boolean;
  connect: () => void;
  disconnect: () => void;
  subscribeToConversation: (conversationId: string) => void;
  unsubscribeFromConversation: (conversationId: string) => void;
  sendMessage: (conversationId: string, content: string) => void;
  markAsRead: (conversationId: string, userId: string) => void;
  deleteMessage: (messageId: string) => void;
  updateMessage: (messageId: string, content: string) => void;
}

/**
 * Custom hook for managing WebSocket messaging functionality
 * Provides connection management, subscription handling, and message operations
 */
export function useWebSocketMessaging(
  options: UseWebSocketMessagingOptions = {}
): UseWebSocketMessagingReturn {
  const { autoConnect = true, conversationId } = options;
  const { accessToken } = useAuthStore();
  
  const [isConnected, setIsConnected] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribedConversationId, setSubscribedConversationId] = useState<string | null>(null);

  // Connect to WebSocket
  const connect = useCallback(() => {
    if (accessToken) {
      conversationWebSocketService.connect(accessToken);
      setIsConnected(conversationWebSocketService.isConnected());
    }
  }, [accessToken]);

  // Disconnect from WebSocket
  const disconnect = useCallback(() => {
    conversationWebSocketService.disconnect();
    setIsConnected(false);
    setIsSubscribed(false);
    setSubscribedConversationId(null);
  }, []);

  // Subscribe to a conversation
  const subscribeToConversation = useCallback((conversationId: string) => {
    if (!conversationWebSocketService.isConnected()) {
      console.warn('[useWebSocketMessaging] Cannot subscribe - not connected to WebSocket');
      return;
    }

    // Unsubscribe from previous conversation if different
    if (subscribedConversationId && subscribedConversationId !== conversationId) {
      conversationWebSocketService.unsubscribeFromConversation(subscribedConversationId);
    }

    // Subscribe to new conversation
    const success = conversationWebSocketService.subscribeToConversation(conversationId);
    if (success) {
      setIsSubscribed(true);
      setSubscribedConversationId(conversationId);
    }
  }, [subscribedConversationId]);

  // Unsubscribe from a conversation
  const unsubscribeFromConversation = useCallback((conversationId: string) => {
    conversationWebSocketService.unsubscribeFromConversation(conversationId);
    if (subscribedConversationId === conversationId) {
      setIsSubscribed(false);
      setSubscribedConversationId(null);
    }
  }, [subscribedConversationId]);

  // Send a message
  const sendMessage = useCallback((conversationId: string, content: string) => {
    conversationWebSocketService.sendMessage({ conversationId, content });
  }, []);

  // Mark messages as read
  const markAsRead = useCallback((conversationId: string, userId: string) => {
    conversationWebSocketService.markAsRead(conversationId, userId);
  }, []);

  // Delete a message
  const deleteMessage = useCallback((messageId: string) => {
    conversationWebSocketService.deleteMessage(messageId);
  }, []);

  // Update a message
  const updateMessage = useCallback((messageId: string, content: string) => {
    conversationWebSocketService.updateMessage(messageId, { content });
  }, []);

  // Auto-connect when component mounts
  useEffect(() => {
    if (autoConnect && accessToken) {
      connect();
    }

    return () => {
      if (autoConnect) {
        disconnect();
      }
    };
  }, [autoConnect, accessToken, connect, disconnect]);

  // Auto-subscribe to conversation if provided
  useEffect(() => {
    if (conversationId && isConnected) {
      subscribeToConversation(conversationId);
    }

    return () => {
      if (conversationId) {
        unsubscribeFromConversation(conversationId);
      }
    };
  }, [conversationId, isConnected, subscribeToConversation, unsubscribeFromConversation]);

  // Update connection status
  useEffect(() => {
    const checkConnection = () => {
      setIsConnected(conversationWebSocketService.isConnected());
    };

    // Check connection status periodically
    const interval = setInterval(checkConnection, 1000);

    return () => clearInterval(interval);
  }, []);

  return {
    isConnected,
    isSubscribed,
    connect,
    disconnect,
    subscribeToConversation,
    unsubscribeFromConversation,
    sendMessage,
    markAsRead,
    deleteMessage,
    updateMessage,
  };
} 