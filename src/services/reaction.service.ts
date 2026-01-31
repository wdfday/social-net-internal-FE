import { apiService } from './api.service';
import type { 
  ReactionResponse, 
  ReactionCreateRequest, 
  ReactionSummary 
} from '../shared/types/reaction';

class ReactionService {
  private readonly baseUrl = '/api/reaction';

  // Add or update a reaction
  async addOrUpdateReaction(data: ReactionCreateRequest): Promise<ReactionResponse> {
    const response = await apiService.instance.post<{data: ReactionResponse}>(`${this.baseUrl}/react`, data);
    return response.data.data;
  }

  // Remove reaction from post
  async removePostReaction(postId: string): Promise<void> {
    await apiService.instance.delete(`${this.baseUrl}/post/${postId}`);
  }

  // Remove reaction from comment
  async removeCommentReaction(commentId: string): Promise<void> {
    await apiService.instance.delete(`${this.baseUrl}/comment/${commentId}`);
  }

  // Get reactions by post
  async getReactionsByPost(postId: string): Promise<ReactionResponse[]> {
    const response = await apiService.instance.get<{data: ReactionResponse[]}>(`${this.baseUrl}/post/${postId}`);
    return response.data.data;
  }

  // Get reactions by comment
  async getReactionsByComment(commentId: string): Promise<ReactionResponse[]> {
    const response = await apiService.instance.get<{data: ReactionResponse[]}>(`${this.baseUrl}/comment/${commentId}`);
    return response.data.data;
  }

  // Get post reaction summary
  async getPostReactionSummary(postId: string): Promise<ReactionSummary> {
    const response = await apiService.instance.get<{data: ReactionSummary}>(`${this.baseUrl}/summary/post/${postId}`);
    return response.data.data;
  }

  // Get comment reaction summary
  async getCommentReactionSummary(commentId: string): Promise<ReactionSummary> {
    const response = await apiService.instance.get<{data: ReactionSummary}>(`${this.baseUrl}/summary/comment/${commentId}`);
    return response.data.data;
  }

  // Get user's post reaction
  async getUserPostReaction(postId: string): Promise<ReactionResponse | null> {
    const response = await apiService.instance.get<{data: ReactionResponse | null}>(`${this.baseUrl}/user/post/${postId}`);
    return response.data.data;
  }

  // Get user's comment reaction
  async getUserCommentReaction(commentId: string): Promise<ReactionResponse | null> {
    const response = await apiService.instance.get<{data: ReactionResponse | null}>(`${this.baseUrl}/user/comment/${commentId}`);
    return response.data.data;
  }
}

export const reactionService = new ReactionService(); 