import type { FileResponse, ReactionResponse } from '../../../shared';

// Post visibility types
export type PostVisibility = 'GLOBAL' | 'PROJECT';

export interface PostResponse {
  id: string; // UUID from backend
  body: string;
  subtitle?: string;
  authorId: string;
  visibility: PostVisibility;
  targetId?: string; // UUID for target entity (project ID)
  hasFile: boolean;
  fileIds?: string[]; // List of file IDs associated with this post
  createdAt: string; // ISO datetime string
  updatedAt: string; // ISO datetime string
  comments?: CommentResponse[]; // List of comments
  files?: FileResponse[]; // List of attached files
  reactions?: ReactionResponse[]; // List of reactions
}

export interface PostCreateRequest {
  body: string;
  subtitle?: string;
  visibility: PostVisibility;
  targetId?: string; // UUID for target entity
  fileIds?: string[]; // Optional uploaded file IDs to attach at creation
}

export interface PostUpdateRequest {
  body?: string;
  subtitle?: string;
  visibility?: PostVisibility;
  targetId?: string; // UUID for target entity
}

// Comment types
export interface CommentResponse {
  id: string;
  body: string;
  authorId: string;
  postId: string;
  parentId?: string; // For nested comments
  depth: number;
  hasFile: boolean;
  fileIds?: string[]; // List of file IDs associated with this comment
  createdAt: string;
  updatedAt: string;
  replies?: CommentResponse[];
  files?: FileResponse[];
  reactions?: ReactionResponse[];
}

export interface CommentCreateRequest {
  body?: string; // Made optional to allow image-only comments
  postId: string;
  parentId?: string; // For nested comments
  fileIds?: string[]; // Optional uploaded file IDs to attach at creation
}

export interface CommentUpdateRequest {
  body?: string;
}

// Legacy alias for backwards compatibility
export interface Post extends PostResponse {}