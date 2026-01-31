import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type { 
  CommentResponse, 
  CommentCreateRequest, 
  CommentUpdateRequest 
} from '../types';

/**
 * Service for managing comment operations such as creation, updates, deletion,
 * and retrieval. It handles comment lifecycle for post discussions.
 */
class CommentService {
  /**
   * Create a new comment on a post
   */
  async createComment(request: CommentCreateRequest): Promise<FlowXResponse<CommentResponse>> {
    const response = await apiService.instance.post<FlowXResponse<CommentResponse>>(
      '/api/comment/create',
      request
    );
    return response.data;
  }

  /**
   * Update comment by ID
   */
  async updateComment(id: string, request: CommentUpdateRequest): Promise<FlowXResponse<CommentResponse>> {
    const response = await apiService.instance.put<FlowXResponse<CommentResponse>>(
      `/api/comment/update/${id}`,
      request
    );
    return response.data;
  }

  /**
   * Delete comment by ID
   */
  async deleteComment(id: string): Promise<FlowXResponse<void>> {
    const response = await apiService.instance.delete<FlowXResponse<void>>(
      `/api/comment/delete/${id}`
    );
    return response.data;
  }

  /**
   * Get all comments for a specific post
   */
  async getCommentsByPost(postId: string): Promise<FlowXResponse<CommentResponse[]>> {
    const response = await apiService.instance.get<FlowXResponse<CommentResponse[]>>(
      `/api/comment/post/${postId}`
    );
    return response.data;
  }
}

export const commentService = new CommentService();