import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type { 
  ReactionResponse, 
  ReactionCreateRequest, 
  ReactionSummary 
} from '../../../shared/types/reaction';

class ReactionService {
  private readonly baseUrl = '/api/reaction';

  /**
   * Add or update a reaction
   */
  async addOrUpdateReaction(data: ReactionCreateRequest): Promise<FlowXResponse<ReactionResponse>> {
    const response = await apiService.instance.post<FlowXResponse<ReactionResponse>>(
      `${this.baseUrl}/react`, 
      data
    );
    return response.data;
  }

  /**
   * Remove reaction from post
   */
  async removePostReaction(postId: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.delete<FlowXResponse<void>>(
      `${this.baseUrl}/post/${postId}`
    );
    return response.data;
  }

  /**
   * Remove reaction from comment
   */
  async removeCommentReaction(commentId: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.delete<FlowXResponse<void>>(
      `${this.baseUrl}/comment/${commentId}`
    );
    return response.data;
  }

  /**
   * Get reactions by post
   */
  async getReactionsByPost(postId: string): Promise<FlowXResponse<ReactionResponse[]>> {
    const response = await apiService.instance.get<FlowXResponse<ReactionResponse[]>>(
      `${this.baseUrl}/post/${postId}`
    );
    return response.data;
  }

  /**
   * Get reactions by comment
   */
  async getReactionsByComment(commentId: string): Promise<FlowXResponse<ReactionResponse[]>> {
    const response = await apiService.instance.get<FlowXResponse<ReactionResponse[]>>(
      `${this.baseUrl}/comment/${commentId}`
    );
    return response.data;
  }

  /**
   * Get post reaction summary
   */
  async getPostReactionSummary(postId: string): Promise<FlowXResponse<ReactionSummary>> {
    const response = await apiService.instance.get<FlowXResponse<ReactionSummary>>(
      `${this.baseUrl}/summary/post/${postId}`
    );
    return response.data;
  }

  /**
   * Get comment reaction summary
   */
  async getCommentReactionSummary(commentId: string): Promise<FlowXResponse<ReactionSummary>> {
    const response = await apiService.instance.get<FlowXResponse<ReactionSummary>>(
      `${this.baseUrl}/summary/comment/${commentId}`
    );
    return response.data;
  }

  /**
   * Get user's post reaction
   */
  async getUserPostReaction(postId: string): Promise<FlowXResponse<ReactionResponse | null>> {
    const response = await apiService.instance.get<FlowXResponse<ReactionResponse | null>>(
      `${this.baseUrl}/user/post/${postId}`
    );
    return response.data;
  }

  /**
   * Get user's comment reaction
   */
  async getUserCommentReaction(commentId: string): Promise<FlowXResponse<ReactionResponse | null>> {
    const response = await apiService.instance.get<FlowXResponse<ReactionResponse | null>>(
      `${this.baseUrl}/user/comment/${commentId}`
    );
    return response.data;
  }
}

export const reactionService = new ReactionService();

