import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type {
  ConversationResponse,
  ConversationCreateRequest,
  ConversationUpdateRequest
} from '../types';

class ConversationService {
  /**
   * Create a new conversation
   */
  async createConversation(request: ConversationCreateRequest): Promise<FlowXResponse<ConversationResponse>> {
    const response = await apiService.instance.post<FlowXResponse<ConversationResponse>>(
      '/api/conversations',
      request
    );
    return response.data;
  }

  /**
   * Update a conversation
   */
  async updateConversation(id: string, request: ConversationUpdateRequest): Promise<FlowXResponse<ConversationResponse>> {
    const response = await apiService.instance.put<FlowXResponse<ConversationResponse>>(
      `/api/conversations/${id}`,
      request
    );
    return response.data;
  }

  /**
   * Delete a conversation
   */
  async deleteConversation(id: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.delete<FlowXResponse<void>>(
      `/api/conversations/${id}`
    );
    return response.data;
  }

  /**
   * Get a conversation by ID
   */
  async getConversation(id: string): Promise<FlowXResponse<ConversationResponse>> {
    const response = await apiService.instance.get<FlowXResponse<ConversationResponse>>(
      `/api/conversations/${id}`
    );
    return response.data;
  }

  /**
   * Get my conversations
   */
  async getMyConversations(): Promise<FlowXResponse<ConversationResponse[]>> {
    const response = await apiService.instance.get<FlowXResponse<ConversationResponse[]>>(
      '/api/conversations'
    );
    return response.data;
  }
}

export const conversationService = new ConversationService(); 