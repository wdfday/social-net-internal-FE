import { apiService } from '../../../services';
import type { FlowXResponse } from '../../../shared';
import type { 
  PostResponse, 
  PostCreateRequest, 
  PostUpdateRequest 
} from '../types';
import { createLogger } from '../../../shared/utils/logger';

const logger = createLogger({ namespace: 'PostService' });

class PostService {
  /**
   * Create a new post
   */
  async createPost(request: PostCreateRequest): Promise<FlowXResponse<PostResponse>> {
    logger.info('createPost: request', request);
    const response = await apiService.instance.post<FlowXResponse<PostResponse>>(
      '/api/post/create',
      request
    );
    const data = response.data;
    logger.info('createPost: response', data);
    return data;
  }

  /**
   * Update post by ID
   */
  async updatePost(id: string, request: PostUpdateRequest): Promise<FlowXResponse<PostResponse>> {
    logger.info('updatePost: request', { id, request });
    const response = await apiService.instance.put<FlowXResponse<PostResponse>>(
      `/api/post/update/${id}`,
      request
    );
    const data = response.data;
    logger.info('updatePost: response', data);
    return data;
  }

  /**
   * Delete post by ID
   */
  async deletePost(id: string): Promise<FlowXResponse<void>> {
    logger.info('deletePost: request', { id });
    const response = await apiService.instance.delete<FlowXResponse<void>>(
      `/api/post/delete/${id}`
    );
    const data = response.data;
    logger.info('deletePost: response', data);
    return data;
  }

  /**
   * Get post by ID
   */
  async getPostById(id: string): Promise<FlowXResponse<PostResponse>> {
    logger.debug('getPostById: request', { id });
    const response = await apiService.instance.get<FlowXResponse<PostResponse>>(
      `/api/post/get/${id}`
    );
    const data = response.data;
    logger.debug('getPostById: response', data);
    return data;
  }

  /**
   * Get all posts (global posts)
   */
  async getAllPosts() {
    logger.debug('getAllPosts: request');
    const response = await apiService.instance.get<FlowXResponse<PostResponse[]>>(
      '/api/post/get-all'
    );
    const data = response.data;
    logger.debug('getAllPosts: response', data);
    return data;
  }

  /**
   * Get posts by project ID
   */
  async getPostsByProjectId(projectId: string) {
    logger.debug('getPostsByProjectId: request', { projectId });
    const response = await apiService.instance.get<FlowXResponse<PostResponse[]>>(
      `/api/post/project/${projectId}`
    );
    const data = response.data;
    logger.debug('getPostsByProjectId: response', data);
    return data;
  }

  /**
   * Get posts by user (posts created by specific user)
   */
  async getPostsByUser(userId: string): Promise<FlowXResponse<PostResponse[]>> {
    logger.debug('getPostsByUser: request', { userId });
    const response = await apiService.instance.get<FlowXResponse<PostResponse[]>>(
      `/api/post/user/${userId}`
    );
    const data = response.data;
    logger.debug('getPostsByUser: response', data);
    return data;
  }

  /**
   * Get GLOBAL posts by user (only global posts created by specific user)
   */
  async getGlobalPostsByUser(userId: string): Promise<FlowXResponse<PostResponse[]>> {
    logger.debug('getGlobalPostsByUser: request', { userId });
    const response = await apiService.instance.get<FlowXResponse<PostResponse[]>>(
      `/api/post/user/${userId}/global`
    );
    const data = response.data;
    logger.debug('getGlobalPostsByUser: response', data);
    return data;
  }

  /**
   * Get my news feed (all GLOBAL posts + PROJECT posts from my projects)
   */
  async getMyFeed(): Promise<FlowXResponse<PostResponse[]>> {
    logger.debug('getMyFeed: request');
    const response = await apiService.instance.get<FlowXResponse<PostResponse[]>>(
      '/api/post/my-feed'
    );
    const data = response.data;
    logger.debug('getMyFeed: response', data);
    return data;
  }
}

export const postService = new PostService();