export interface Member {
  id: string;
  conversationId: string;
  userId: string;
  role: string;
  nickname?: string;
  joinedAt: string;
  readAt?: string;
  messageDeleteMap?: string;
}

export interface MemberCreateRequest {
  conversationId: string;
  userId: string;
  role: string;
  nickname?: string;
}

export interface MemberUpdateRequest {
  role?: string;
  nickname?: string;
}

export interface MemberResponse {
  id: string;
  conversationId: string;
  userId: string;
  role: string;
  nickname?: string;
  joinedAt: string;
  readAt?: string;
  messageDeleteMap?: string;
} 