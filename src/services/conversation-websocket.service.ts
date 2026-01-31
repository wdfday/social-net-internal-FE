import { Client, type StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { envConfig } from '../app/configs/env.config';
import { useAuthStore } from '../features/auth';
import type { MessageResponse } from '../features/chat/types';

type MessageCallback = (message: MessageResponse) => void;
type MessageUpdateCallback = (message: MessageResponse) => void;
type MessageDeleteCallback = (messageId: string) => void;
type ReadStatusCallback = (userId: string) => void;
type TypingCallback = (userId: string) => void;
type MemberAddCallback = (member: any) => void;
type MemberRemoveCallback = (memberId: string) => void;

interface ConversationSubscription {
  conversationId: string;
  subscriptions: StompSubscription[];
  messageCallbacks: MessageCallback[];
  updateCallbacks: MessageUpdateCallback[];
  deleteCallbacks: MessageDeleteCallback[];
  readCallbacks: ReadStatusCallback[];
  typingCallbacks: TypingCallback[];
  memberAddCallbacks: MemberAddCallback[];
  memberRemoveCallbacks: MemberRemoveCallback[];
}

/**
 * WebSocket service specifically for conversation messaging
 * Handles real-time message delivery, updates, deletions, and read status
 */
class ConversationWebSocketService {
  private client: Client | null = null;
  private connected = false;
  private subscriptions = new Map<string, ConversationSubscription>();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private connectCallbacks: Array<() => void> = [];
  private disconnectCallbacks: Array<() => void> = [];

  constructor() {
    this.initializeClient();
  }

  private initializeClient() {
    this.client = new Client({
      webSocketFactory: () => new SockJS(`${envConfig.be.url}/ws/conversation`),
      connectHeaders: {},
      reconnectDelay: this.reconnectDelay,
      heartbeatIncoming: 30000,
      heartbeatOutgoing: 30000,
    });

    this.client.onConnect = () => {
      this.connected = true;
      this.reconnectAttempts = 0;
      this.resubscribeAll();
      this.connectCallbacks.forEach(cb => {
        try { cb(); } catch { /* ignore */ }
      });
    };

    this.client.onDisconnect = () => {
      this.connected = false;
      this.disconnectCallbacks.forEach(cb => {
        try { cb(); } catch { /* ignore */ }
      });
    };

    this.client.onStompError = (frame) => {
      console.error('[ConversationWS] STOMP Error:', frame);
      this.handleReconnect();
    };

    this.client.onWebSocketError = (error) => {
      console.error('[ConversationWS] WebSocket Error:', error);
      this.handleReconnect();
    };
  }

  connect(token?: string) {
    if (!this.client) {
      this.initializeClient();
    }

    if (token) {
      this.client!.connectHeaders = {
        Authorization: `Bearer ${token}`
      };
    } else {
      // Try to get token from auth store
      const authState = useAuthStore.getState();
      if (authState.accessToken) {
        this.client!.connectHeaders = {
          Authorization: `Bearer ${authState.accessToken}`
        };
      }
    }

    if (!this.connected && this.client) {
      this.client.activate();
    }
  }

  disconnect() {
    if (this.client && this.connected) {
      // Unsubscribe from all conversations
      this.subscriptions.forEach((sub) => {
        sub.subscriptions.forEach((s) => s.unsubscribe());
      });
      this.subscriptions.clear();

      this.client.deactivate();
      this.connected = false;
    }
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      this.disconnectCallbacks.forEach(cb => {
        try { cb(); } catch { /* ignore */ }
      });
    }
  }

  private resubscribeAll() {
    // Re-subscribe to all conversations after reconnection
    const conversationIds = Array.from(this.subscriptions.keys());
    conversationIds.forEach(conversationId => {
      this.unsubscribeFromConversation(conversationId);
      this.subscribeToConversation(conversationId);
    });
  }

  /**
   * Subscribe to a conversation for real-time updates
   */
  subscribeToConversation(conversationId: string): boolean {
    if (!this.client || !this.connected) {
      return false;
    }

    if (this.subscriptions.has(conversationId)) {
      return true;
    }

    try {
      // Message new - using topic for broadcast to all conversation members
      const msgSub = this.client.subscribe(
        `/topic/conversations/${conversationId}/messages/new`,
        (message) => {
          try {
            const messageData: MessageResponse = JSON.parse(message.body);
            this.handleIncomingMessage(conversationId, messageData);
          } catch (error) {
            console.error('[ConversationWS] Error parsing message:', error);
          }
        }
      );

      // Message updates
      const updateSub = this.client.subscribe(
        `/topic/conversations/${conversationId}/messages/update`,
        (message) => {
          try {
            const messageData: MessageResponse = JSON.parse(message.body);
            this.handleIncomingMessageUpdate(conversationId, messageData);
          } catch (error) {
            console.error('[ConversationWS] Error parsing message update:', error);
          }
        }
      );

      // Message deletions
      const deleteSub = this.client.subscribe(
        `/topic/conversations/${conversationId}/messages/delete`,
        (message) => {
          try {
            const messageId: string = JSON.parse(message.body);
            this.handleMessageDeleted(conversationId, messageId);
          } catch (error) {
            console.error('[ConversationWS] Error parsing delete message:', error);
          }
        }
      );

      // Read status (backend publishes at topic path)
      const readSub = this.client.subscribe(
        `/topic/conversations/${conversationId}/read`,
        (message) => {
          try {
            console.log('[ConversationWS] 📖 Read status event received:', message.body);
            const userId: string = JSON.parse(message.body);
            console.log('[ConversationWS] 📖 Parsed userId:', userId);
            this.handleReadStatus(conversationId, userId);
          } catch (error) {
            console.error('[ConversationWS] Error parsing read status event:', error);
          }
        }
      );
      console.log('[ConversationWS] ✅ Subscribed to read status at /topic/conversations/' + conversationId + '/read');

      // Typing indicator (backend publishes at topic path)
      const typingSub = this.client.subscribe(
        `/topic/conversations/${conversationId}/typing`,
        (message) => {
          try {
            console.log('[ConversationWS] 📨 Typing event received:', message.body);
            const userId: string = JSON.parse(message.body);
            console.log('[ConversationWS] 👆 Parsed userId:', userId);
            this.handleTyping(conversationId, userId);
          } catch (error) {
            console.error('[ConversationWS] Error parsing typing event:', error);
          }
        }
      );
      console.log('[ConversationWS] ✅ Subscribed to typing events at /topic/conversations/' + conversationId + '/typing');

      // Error messages (backend publishes at queue path)
      const errorSub = this.client.subscribe(
        `/queue/errors`,
        (message) => {
          try {
            const errorData = JSON.parse(message.body);
            this.handleError(errorData);
          } catch (error) {
            console.error('[ConversationWS] Error parsing error message:', error);
          }
        }
      );

      const memberAddSub = this.client.subscribe(
        `/topic/conversations/${conversationId}/member/add`,
        (message) => {
          try {
            const member = JSON.parse(message.body);
            this.handleMemberAdd(conversationId, member);
          } catch (error) {
            console.error('[ConversationWS] Error parsing member add message:', error);
          }
        }
      );

      const memberRemoveSub = this.client.subscribe(
        `/topic/conversations/${conversationId}/member/remove`,
        (message) => {
          try {
            const memberId = JSON.parse(message.body);
            this.handleMemberRemove(conversationId, memberId);
          } catch (error) {
            console.error('[ConversationWS] Error parsing member remove message:', error);
          }
        }
      );

      this.subscriptions.set(conversationId, {
        conversationId,
        subscriptions: [msgSub, updateSub, deleteSub, readSub, typingSub, errorSub, memberAddSub, memberRemoveSub],
        messageCallbacks: [],
        updateCallbacks: [],
        deleteCallbacks: [],
        readCallbacks: [],
        typingCallbacks: [],
        memberAddCallbacks: [],
        memberRemoveCallbacks: []
      });

      return true;
    } catch (error) {
      console.error('[ConversationWS] Error subscribing to conversation:', error);
      return false;
    }
  }

  /**
   * Unsubscribe from a conversation
   */
  unsubscribeFromConversation(conversationId: string): void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.subscriptions.forEach((s) => s.unsubscribe());
      this.subscriptions.delete(conversationId);
    }
  }

  /**
   * Register callback for new messages in a conversation
   */
  onMessage(conversationId: string, callback: MessageCallback): () => void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.messageCallbacks.push(callback);
    }

    // Return unsubscribe function
    return () => {
      const sub = this.subscriptions.get(conversationId);
      if (sub) {
        const index = sub.messageCallbacks.indexOf(callback);
        if (index > -1) {
          sub.messageCallbacks.splice(index, 1);
        }
      }
    };
  }

  /**
   * Register callback for message updates in a conversation
   */
  onMessageUpdate(conversationId: string, callback: MessageUpdateCallback): () => void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.updateCallbacks.push(callback);
    }

    return () => {
      const sub = this.subscriptions.get(conversationId);
      if (sub) {
        const index = sub.updateCallbacks.indexOf(callback);
        if (index > -1) {
          sub.updateCallbacks.splice(index, 1);
        }
      }
    };
  }

  /**
   * Register callback for message deletions in a conversation
   */
  onMessageDelete(conversationId: string, callback: MessageDeleteCallback): () => void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.deleteCallbacks.push(callback);
    }

    return () => {
      const sub = this.subscriptions.get(conversationId);
      if (sub) {
        const index = sub.deleteCallbacks.indexOf(callback);
        if (index > -1) {
          sub.deleteCallbacks.splice(index, 1);
        }
      }
    };
  }

  /**
   * Register callback for read status updates in a conversation
   */
  onReadStatus(conversationId: string, callback: ReadStatusCallback): () => void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.readCallbacks.push(callback);
    }

    return () => {
      const sub = this.subscriptions.get(conversationId);
      if (sub) {
        const index = sub.readCallbacks.indexOf(callback);
        if (index > -1) {
          sub.readCallbacks.splice(index, 1);
        }
      }
    };
  }

  /** Register callback for typing indicators */
  onTyping(conversationId: string, callback: TypingCallback): () => void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.typingCallbacks.push(callback);
    }

    return () => {
      const sub = this.subscriptions.get(conversationId);
      if (sub) {
        const index = sub.typingCallbacks.indexOf(callback);
        if (index > -1) {
          sub.typingCallbacks.splice(index, 1);
        }
      }
    };
  }

  /**
   * Send a message via WebSocket
   */
  sendMessage(request: { conversationId: string; content: string; fileIds?: string[]; replyToId?: string | null }): void {
    if (!this.client || !this.connected) {
      return;
    }

    this.client.publish({
      destination: '/app/conversation.sendMessage',
      body: JSON.stringify(request)
    });
  }

  /**
   * Update a message via WebSocket
   */
  updateMessage(messageId: string, request: { content?: string; status?: string }): void {
    if (!this.client || !this.connected) {
      return;
    }

    this.client.publish({
      destination: '/app/conversation.updateMessage',
      body: JSON.stringify(request),
      headers: {
        messageId: messageId
      }
    });
  }

  /**
   * Delete a message via WebSocket
   */
  deleteMessage(messageId: string): void {
    if (!this.client || !this.connected) {
      return;
    }

    this.client.publish({
      destination: '/app/conversation.deleteMessage',
      headers: {
        messageId: messageId
      }
    });
  }

  /**
   * Mark messages as read via WebSocket
   * Server will use current timestamp and extract userId from Principal automatically
   */
  markAsRead(conversationId: string): void {
    if (!this.client || !this.connected) {
      console.log('[ConversationWS] Cannot mark as read - client:', !!this.client, 'connected:', this.connected);
      return;
    }

    console.log('[ConversationWS] 📖 Marking conversation as read:', conversationId);
    this.client.publish({
      destination: '/app/conversation.readAt',
      headers: {
        conversationId: conversationId
      }
    });
  }

  private handleIncomingMessage(conversationId: string, message: MessageResponse): void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.messageCallbacks.forEach(callback => callback(message));
    }
  }

  private handleIncomingMessageUpdate(conversationId: string, message: MessageResponse): void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.updateCallbacks.forEach(callback => callback(message));
    }
  }

  private handleReadStatus(conversationId: string, userId: string): void {
    console.log('[ConversationWS] 🔔 handleReadStatus called:', { conversationId, userId });
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      console.log('[ConversationWS] Found subscription, calling', subscription.readCallbacks.length, 'callbacks');
      subscription.readCallbacks.forEach(callback => callback(userId));
    } else {
      console.warn('[ConversationWS] No subscription found for conversation:', conversationId);
    }
  }

  private handleMessageDeleted(conversationId: string, messageId: string): void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.deleteCallbacks.forEach(callback => callback(messageId));
    }
  }

  private handleTyping(conversationId: string, userId: string): void {
    console.log('[ConversationWS] 🔔 handleTyping called:', { conversationId, userId });
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      console.log('[ConversationWS] Found subscription, calling', subscription.typingCallbacks.length, 'callbacks');
      subscription.typingCallbacks.forEach(callback => callback(userId));
    } else {
      console.warn('[ConversationWS] No subscription found for conversation:', conversationId);
    }
  }

  private handleError(errorData: any): void {
    if (errorData.type === 'TOKEN_EXPIRED') {
      this.handleTokenExpired();
    } else if (errorData.type === 'AUTH_ERROR') {
      this.handleAuthError(errorData.message);
    }
  }

  private handleTokenExpired(): void {
    this.disconnect();
    this.refreshTokenAndReconnect();
  }

  private handleAuthError(message: string): void {
    this.disconnect();
  }

  private async refreshTokenAndReconnect(): Promise<void> {
    try {
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        if (data.data?.token) {
          const { useAuthStore } = await import('../features/auth');
          useAuthStore.getState().setAccessToken(data.data.token);
          this.connect(data.data.token);
        }
      } else {
        window.location.href = '/login';
      }
    } catch (error) {
      window.location.href = '/login';
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  getActiveSubscriptions(): string[] {
    return Array.from(this.subscriptions.keys());
  }

  /** Register a callback fired when the socket connects */
  onConnect(callback: () => void): () => void {
    this.connectCallbacks.push(callback);
    return () => {
      const idx = this.connectCallbacks.indexOf(callback);
      if (idx > -1) this.connectCallbacks.splice(idx, 1);
    };
  }

  /** Register a callback fired when the socket disconnects */
  onDisconnect(callback: () => void): () => void {
    this.disconnectCallbacks.push(callback);
    return () => {
      const idx = this.disconnectCallbacks.indexOf(callback);
      if (idx > -1) this.disconnectCallbacks.splice(idx, 1);
    };
  }

  /** Send typing indicator */
  sendTyping(conversationId: string, userId?: string): void {
    if (!this.client || !this.connected) {
      console.log('[ConversationWS] Cannot send typing - client:', !!this.client, 'connected:', this.connected);
      return;
    }
    const { accessToken } = useAuthStore.getState();
    let uid = userId;
    if (!uid && accessToken) {
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        uid = payload.userId?.toString() || payload.sub || payload.id?.toString();
      } catch {
        // ignore
      }
    }
    if (!uid) {
      console.warn('[ConversationWS] Cannot send typing - no userId');
      return;
    }
    console.log('[ConversationWS] 📤 Sending typing indicator:', { conversationId, userId: uid });
    this.client.publish({
      destination: '/app/conversation.typing',
      headers: {
        conversationId,
        userId: uid
      }
    });
  }

  /**
   * Subscribe to member add events
   */
  onMemberAdd(conversationId: string, callback: MemberAddCallback): () => void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.memberAddCallbacks.push(callback);
      return () => {
        const index = subscription.memberAddCallbacks.indexOf(callback);
        if (index > -1) {
          subscription.memberAddCallbacks.splice(index, 1);
        }
      };
    }
    return () => { };
  }

  /**
   * Subscribe to member remove events
   */
  onMemberRemove(conversationId: string, callback: MemberRemoveCallback): () => void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.memberRemoveCallbacks.push(callback);
      return () => {
        const index = subscription.memberRemoveCallbacks.indexOf(callback);
        if (index > -1) {
          subscription.memberRemoveCallbacks.splice(index, 1);
        }
      };
    }
    return () => { };
  }

  private handleMemberAdd(conversationId: string, member: any): void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.memberAddCallbacks.forEach(callback => callback(member));
    }
  }

  private handleMemberRemove(conversationId: string, memberId: string): void {
    const subscription = this.subscriptions.get(conversationId);
    if (subscription) {
      subscription.memberRemoveCallbacks.forEach(callback => callback(memberId));
    }
  }

}

export const conversationWebSocketService = new ConversationWebSocketService(); 