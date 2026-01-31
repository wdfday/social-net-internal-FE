import { create } from 'zustand';
import type { MemberResponse, MemberCreateRequest, MemberUpdateRequest } from '../types';
import { memberService } from '../services';

interface MemberState {
  members: MemberResponse[];
  currentConversationMembers: MemberResponse[];
  currentMember: MemberResponse | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  createMember: (request: MemberCreateRequest) => Promise<MemberResponse | undefined>;
  updateMember: (id: string, request: MemberUpdateRequest) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  leaveConversation: (id: string) => Promise<void>;
  getMember: (id: string) => Promise<MemberResponse | undefined>;
  getCurrentMember: (conversationId: string) => Promise<MemberResponse | undefined>;
  fetchMembersByConversationId: (conversationId: string) => Promise<void>;
  updateReadStatus: (conversationId: string) => Promise<void>;
  deleteMessagesForMember: (conversationId: string, messageIds: string[]) => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  members: [],
  currentConversationMembers: [],
  currentMember: null,
  isLoading: false,
  error: null,
};

export const useMemberStore = create<MemberState>((set, get) => ({
  ...initialState,

  createMember: async (request: MemberCreateRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await memberService.createMember(request);
      if (response.code === 200 && response.data) {
        set(state => ({
          members: [response.data!, ...state.members],
          currentConversationMembers: request.conversationId === get().currentConversationMembers[0]?.conversationId
            ? [response.data!, ...state.currentConversationMembers]
            : state.currentConversationMembers,
          isLoading: false
        }));
        return response.data;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create member',
        isLoading: false
      });
    }
  },

  updateMember: async (id: string, request: MemberUpdateRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await memberService.updateMember(id, request);
      if (response.code === 200 && response.data) {
        set(state => ({
          members: state.members.map(member =>
            member.id === id ? response.data! : member
          ),
          currentConversationMembers: state.currentConversationMembers.map(member =>
            member.id === id ? response.data! : member
          ),
          isLoading: false
        }));
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update member',
        isLoading: false
      });
    }
  },

  deleteMember: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await memberService.deleteMember(id);
      set(state => ({
        members: state.members.filter(member => member.id !== id),
        currentConversationMembers: state.currentConversationMembers.filter(member => member.id !== id),
        isLoading: false
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete member',
        isLoading: false
      });
    }
  },

  leaveConversation: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await memberService.leaveConversation(id);
      set(state => ({
        members: state.members.filter(member => member.id !== id),
        currentConversationMembers: state.currentConversationMembers.filter(member => member.id !== id),
        currentMember: null,
        isLoading: false
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to leave conversation',
        isLoading: false
      });
    }
  },


  getMember: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await memberService.getMember(id);
      if (response.code === 200 && response.data) {
        set({ isLoading: false });
        return response.data;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to get member',
        isLoading: false
      });
    }
  },

  getCurrentMember: async (conversationId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await memberService.getCurrentMemberByConversationId(conversationId);
      if (response.code === 200 && response.data) {
        set({ 
          currentMember: response.data,
          isLoading: false 
        });
        return response.data;
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to get current member',
        isLoading: false
      });
    }
  },

  fetchMembersByConversationId: async (conversationId: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await memberService.getMembersByConversationId(conversationId);
      if (response.code === 200 && response.data) {
        set({
          currentConversationMembers: response.data,
          isLoading: false
        });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch members',
        isLoading: false
      });
    }
  },

  updateReadStatus: async (conversationId: string) => {
    try {
      await memberService.updateReadStatus(conversationId);
      // Update the read status in the current conversation members
      const currentUserId = get().currentMember?.userId;
      set(state => ({
        currentConversationMembers: state.currentConversationMembers.map(member =>
          member.userId === currentUserId
            ? { ...member, readAt: new Date().toISOString() }
            : member
        ),
        currentMember: state.currentMember 
          ? { ...state.currentMember, readAt: new Date().toISOString() }
          : null
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update read status'
      });
    }
  },

  deleteMessagesForMember: async (conversationId: string, messageIds: string[]) => {
    try {
      await memberService.deleteMessagesForMember(conversationId, messageIds);
      // This might need to update the messageDeleteMap in the member
      // For now, we'll just show success - actual implementation depends on backend response
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete messages for member'
      });
    }
  },

  clearError: () => set({ error: null }),

  reset: () => set(initialState)
})); 