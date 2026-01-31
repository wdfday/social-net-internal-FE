import type { MessageResponse } from './message';

export interface MessagePageResponse {
  messages: MessageResponse[];
  hasNext: boolean;
  hasPrevious: boolean;
  nextCursor: string | null;
  previousCursor: string | null;
  totalElements: number;
  currentPageSize: number;
  isFirstPage: boolean;
  isLastPage: boolean;
}

export interface MessagePaginationState {
  currentCursor: string | null;
  hasMoreMessages: boolean;
  hasPreviousMessages: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  isLoadingPrevious: boolean;
  isFirstPage: boolean;
  isLastPage: boolean;
}

export interface MessagePaginationOptions {
  size?: number;
  direction?: 'before' | 'after';
  cursor?: string;
}
