import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StateCreator } from 'zustand';
import { useAuthStore } from '../../auth';
import { AuthorizationUtil } from '../../../shared';
import { projectService } from '../services';
import type {ProjectResponse} from "../types";

interface ProjectState {
    // State
    myProjects: ProjectResponse[];
    isLoading: boolean;
    error: string | null;
    
    // Data fetching
    fetchMyProjects: () => Promise<void>;
    
    // Utilities
    clearProjects: () => void;
}

type ProjectPersist = Pick<ProjectState, 'myProjects'>;

const projectStore: StateCreator<
    ProjectState,
    [],
    [],
    ProjectState
> = (set) => ({
            // Initial state
            myProjects: [],
            isLoading: false,
            error: null,

            // Data fetching
            fetchMyProjects: async () => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    return;
                }

                try {
                    set({ isLoading: true, error: null });

                    // Chỉ gọi get-all khi user là global manager; không thì gọi my-projects tránh 403
                    if (AuthorizationUtil.isGlobalManager()) {
                        const response = await projectService.getAllProjects();
                        if (response.code === 200 && response.data) {
                            const projects = Array.isArray(response.data)
                                ? response.data
                                : response.data.content || [];
                            set({ myProjects: projects, isLoading: false });
                            return;
                        }
                    } else {
                        const response = await projectService.getMyProjects();
                        if (response.code === 200 && response.data) {
                            set({ myProjects: response.data, isLoading: false });
                            return;
                        }
                    }
                    throw new Error('Failed to fetch projects');
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch projects';
                    set({ error: errorMessage, isLoading: false });
                }
            },

            // Utilities
            clearProjects: () => {
                set({ myProjects: [], error: null, isLoading: false });
            }
        });

export const useProjectStore = create<ProjectState>()(
    persist(
        projectStore,
        {
            name: 'project-storage',
            partialize: (state): ProjectPersist => ({ 
                myProjects: Array.isArray(state.myProjects) ? state.myProjects : []
            }),
            merge: (persistedState, currentState) => {
                const state = persistedState as Partial<ProjectState>;
                return {
                    ...currentState,
                    ...state,
                    myProjects: Array.isArray(state.myProjects) ? state.myProjects : []
                };
            },
        }
    )
); 