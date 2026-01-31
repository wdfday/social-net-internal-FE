import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type {
  MemberResponse,
  MemberCreateRequest,
  MemberUpdateRequest
} from '../types';

class MemberService {
  /**
   * Add a member to conversation
   */
  async createMember(request: MemberCreateRequest): Promise<FlowXResponse<MemberResponse>> {
    const response = await apiService.instance.post<FlowXResponse<MemberResponse>>(
      '/api/members/add',
      request
    );
    return response.data;
  }

  /**
   * Update a member
   */
  async updateMember(id: string, request: MemberUpdateRequest): Promise<FlowXResponse<MemberResponse>> {
    const response = await apiService.instance.patch<FlowXResponse<MemberResponse>>(
      `/api/members/${id}`,
      request
    );
    return response.data;
  }

  /**
   * Remove a member from conversation
   */
  async deleteMember(id: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.patch<FlowXResponse<void>>(
      `/api/members/remove/${id}`
    );
    return response.data;
  }

  /**
   * Leave conversation by member ID
   */
  async leaveConversation(id: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.patch<FlowXResponse<void>>(
      `/api/members/leave/${id}`
    );
    return response.data;
  }


  /**
   * Get a member by ID
   */
  async getMember(id: string): Promise<FlowXResponse<MemberResponse>> {
    const response = await apiService.instance.get<FlowXResponse<MemberResponse>>(
      `/api/members/${id}`
    );
    return response.data;
  }

  /**
   * Get members by conversation ID
   */
  async getMembersByConversationId(conversationId: string): Promise<FlowXResponse<MemberResponse[]>> {
    const response = await apiService.instance.get<FlowXResponse<MemberResponse[]>>(
      `/api/members/conversations/${conversationId}`
    );
    return response.data;
  }

  /**
   * Get current member by conversation ID
   */
  async getCurrentMemberByConversationId(conversationId: string): Promise<FlowXResponse<MemberResponse>> {
    const response = await apiService.instance.get<FlowXResponse<MemberResponse>>(
      `/api/members/conversations/${conversationId}/current`
    );
    return response.data;
  }

  /**
   * Update read status
   */
  async updateReadStatus(conversationId: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.patch<FlowXResponse<void>>(
      `/api/members/conversations/${conversationId}/read`
    );
    return response.data;
  }

  /**
   * Delete messages for member
   */
  async deleteMessagesForMember(_conversationId: string, _messageIds: string[]): Promise<FlowXResponse<void>> {
    // Not supported by backend currently
    throw new Error('deleteMessagesForMember is not supported by backend');
  }
}

export const memberService = new MemberService(); 