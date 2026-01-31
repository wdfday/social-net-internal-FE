import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type {
  MessageResponse,
  MessageCreateRequest,
  MessageUpdateRequest,
  MessagePageResponse,
  MessagePaginationOptions
} from '../types';

class MessageService {
  /**
   * Create a new message via HTTP
   */
  async createMessage(request: MessageCreateRequest): Promise<FlowXResponse<MessageResponse>> {
    const response = await apiService.instance.post<FlowXResponse<MessageResponse>>(
      '/api/messages',
      request
    );
    return response.data;
  }

  /**
   * Update a message
   */
  async updateMessage(id: string, request: MessageUpdateRequest): Promise<FlowXResponse<MessageResponse>> {
    const response = await apiService.instance.put<FlowXResponse<MessageResponse>>(
      `/api/messages/${id}`,
      request
    );
    return response.data;
  }

  /**
   * Delete a message
   */
  async deleteMessage(id: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.delete<FlowXResponse<void>>(
      `/api/messages/${id}`
    );
    return response.data;
  }

  // Note: getMessage endpoint doesn't exist in backend
  // Use getMessagesByConversationId to get messages in a conversation

  /**
   * Get messages by conversation ID with cursor-based pagination
   */
  async getMessagesByConversationId(
    conversationId: string,
    options: MessagePaginationOptions = {}
  ): Promise<FlowXResponse<MessagePageResponse>> {
    const { cursor, size = 20, direction = 'before' } = options;
    
    const params: Record<string, any> = { size, direction };
    if (cursor) {
      params.cursor = cursor;
    }
    
    const response = await apiService.instance.get<FlowXResponse<MessagePageResponse>>(
      `/api/messages/${conversationId}`,
      { params }
    );
    return response.data;
  }

  /**
   * Get older messages (for infinite scroll up)
   */
  async getOlderMessages(
    conversationId: string,
    cursor: string,
    size: number = 20
  ): Promise<FlowXResponse<MessagePageResponse>> {
    return this.getMessagesByConversationId(conversationId, {
      cursor,
      size,
      direction: 'before'
    });
  }

  /**
   * Get newer messages (for real-time updates)
   */
  async getNewerMessages(
    conversationId: string,
    cursor: string,
    size: number = 20
  ): Promise<FlowXResponse<MessagePageResponse>> {
    return this.getMessagesByConversationId(conversationId, {
      cursor,
      size,
      direction: 'after'
    });
  }

  /**
   * Mark message as read
   */
  async markAsRead(id: string): Promise<FlowXResponse<void>> {
    // Not defined in backend; keep placeholder in case it's added later
    throw new Error('markAsRead is not supported by backend');
  }

  /**
   * Search messages by content in a conversation
   */
  async searchMessages(
    conversationId: string,
    query: string,
    limit: number = 50
  ): Promise<FlowXResponse<MessageResponse[]>> {
    const response = await apiService.instance.get<FlowXResponse<MessageResponse[]>>(
      `/api/messages/search/${conversationId}`,
      { params: { query, limit } }
    );
    return response.data;
  }

  /**
   * Pin a message
   */
  async pinMessage(messageId: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.post<FlowXResponse<void>>(
      `/api/messages/${messageId}/pin`
    );
    return response.data;
  }

  /**
   * Unpin a message
   */
  async unpinMessage(messageId: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.delete<FlowXResponse<void>>(
      `/api/messages/${messageId}/pin`
    );
    return response.data;
  }

  /**
   * Get pinned messages in a conversation
   */
  async getPinnedMessages(conversationId: string): Promise<FlowXResponse<MessageResponse[]>> {
    const response = await apiService.instance.get<FlowXResponse<MessageResponse[]>>(
      `/api/messages/pinned/${conversationId}`
    );
    return response.data;
  }
}

export const messageService = new MessageService(); 