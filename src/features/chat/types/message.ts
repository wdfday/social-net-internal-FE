import type { MessageStatus, FileResponse } from '../../../shared/types';

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  status: MessageStatus;
  replyToId?: string; // ID of message being replied to
}

export interface MessageCreateRequest {
  conversationId: string;
  content: string;
  fileIds?: string[]; // List of file IDs to attach to the message
  replyToId?: string; // ID of message being replied to
}

export interface MessageUpdateRequest {
  content?: string;
  status?: MessageStatus;
}

export interface MessageResponse {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  hasFile?: boolean;
  fileIds?: string[]; // List of file IDs associated with this message
  createdAt: string;
  status: MessageStatus;
  files?: FileResponse[]; // List of attached files
  replyToId?: string; // ID of message being replied to
  replyTo?: MessageResponse; // The message being replied to
  isPinned?: boolean; // Whether this message is pinned
  pinnedAt?: string; // When this message was pinned
  pinnedBy?: string; // User who pinned this message
} 