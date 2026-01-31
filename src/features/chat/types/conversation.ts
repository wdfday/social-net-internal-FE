import type { ConversationType } from '../../../shared/types';

export interface Conversation {
  id: string;
  name: string;
  conversationType: ConversationType;
  background?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationCreateRequest {
  name: string;
  conversationType: ConversationType;
  background?: string;
  members?: Array<{
    userId: string;
    role: string;
  }>;
}

export interface ConversationUpdateRequest {
  name?: string;
  background?: string;
}

export interface ConversationResponse {
  id: string;
  name: string;
  conversationType: ConversationType;
  background?: string;
  createdAt: string;
  updatedAt: string;
  lastMessageContent?: string;
  lastMessageAt?: string;
  lastMessageSenderId?: string;
  members?: Array<{
    id: string;
    userId: string;
    role: string;
    nickname?: string;
  }>;
  avatar?: string;
  lastMessage?: {
    content: string;
  };
  unreadCount?: number;
} 