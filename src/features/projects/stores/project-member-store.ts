import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { projectMemberService } from '../services';
import type {
    ProjectMemberResponse,
    ProjectMemberCreateRequest,
} from '../types';
import type { MemberStatus, RoleDefault } from '../../../shared';
import { useAuthStore } from '../../auth';

interface ProjectMemberState {
    // State
    members: ProjectMemberResponse[];
    isLoading: boolean;
    error: string | null;

    // Basic setters
    setError: (error: string | null) => void;
    setLoading: (loading: boolean) => void;

    // Data fetching
    getMembersByProject: (projectId: string) => Promise<ProjectMemberResponse[]>;

    // CRUD operations
    createProjectMember: (request: ProjectMemberCreateRequest) => Promise<ProjectMemberResponse | null>;
    updateMemberRole: (memberId: string, role: RoleDefault) => Promise<ProjectMemberResponse | null>;
    updateMemberStatus: (memberId: string, status: MemberStatus) => Promise<ProjectMemberResponse | null>;
    deleteProjectMember: (memberId: string) => Promise<boolean>;

    // Utilities
    clearMembers: () => void;
}

export const useProjectMemberStore = create<ProjectMemberState>()(
    persist(
        (set, get) => ({
            // Initial state
            members: [],
            isLoading: false,
            error: null,

            // Basic setters
            setError: (error) => set({ error }),
            setLoading: (loading) => set({ isLoading: loading }),


            // Data fetching
            getMembersByProject: async (projectId: string) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    return [];
                }

                try {
                    set({ isLoading: true, error: null });
                    const response = await projectMemberService.getMembersByProjectId(projectId);

                    if (response.data) {
                        set({ members: response.data, isLoading: false });
                        return response.data;
                    }
                    return [];
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || 'Failed to fetch project members';
                    set({ error: errorMessage, isLoading: false });
                    return [];
                }
            },

            // CRUD operations
            createProjectMember: async (request) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    return null;
                }

                try {
                    set({ isLoading: true, error: null });
                    const response = await projectMemberService.createProjectMember(request);

                    if (response.data) {
                        set(state => ({
                            members: [...state.members, response.data!],
                            isLoading: false
                        }));
                        return response.data;
                    }
                    return null;
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || 'Failed to create project member';
                    set({ error: errorMessage, isLoading: false });
                    return null;
                }
            },

            updateMemberRole: async (memberId, role) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    return null;
                }

                try {
                    set({ isLoading: true, error: null });
                    const response = await projectMemberService.updateMemberRole(memberId, role);

                    if (response.data) {
                        set(state => ({
                            members: state.members.map(m =>
                                m.id === memberId ? response.data! : m
                            ),
                            isLoading: false
                        }));
                        return response.data;
                    }
                    return null;
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || 'Failed to update member role';
                    set({ error: errorMessage, isLoading: false });
                    return null;
                }
            },

            updateMemberStatus: async (memberId, status) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    return null;
                }

                try {
                    set({ isLoading: true, error: null });
                    const response = await projectMemberService.updateMemberStatus(memberId, status);

                    if (response.data) {
                        set(state => ({
                            members: state.members.map(m =>
                                m.id === memberId ? response.data! : m
                            ),
                            isLoading: false
                        }));
                        return response.data;
                    }
                    return null;
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || 'Failed to update member status';
                    set({ error: errorMessage, isLoading: false });
                    return null;
                }
            },

            deleteProjectMember: async (memberId) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    return false;
                }

                try {
                    set({ isLoading: true, error: null });
                    const response = await projectMemberService.deleteProjectMember(memberId);

                    if (response.code === 200 || response.code === 201) {
                        set(state => ({
                            members: state.members.filter(m => m.id !== memberId),
                            isLoading: false
                        }));
                        return true;
                    }
                    return false;
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || 'Failed to delete project member';
                    set({ error: errorMessage, isLoading: false });
                    return false;
                }
            },

            // Utilities
            clearMembers: () => set({ members: [], error: null, isLoading: false }),
        }),
        {
            name: 'project-member-storage',
            partialize: (state) => ({
                members: state.members,
            }),
        }
    )
);