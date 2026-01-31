import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StateCreator } from 'zustand';
import { useAuthStore } from '../../auth';
import { projectService } from '../services';
import type { ProjectResponse, ProjectCreateRequest, ProjectUpdateRequest } from "../types";
import type { Page } from '../../../shared';

export interface ProjectFilters {
    searchTerm: string;
    statusFilter: string;
    priorityFilter: string;
    page: number;
    size: number;
}

interface ProjectStateEnhanced {
    // State
    projects: ProjectResponse[];
    myProjects: ProjectResponse[];
    currentProject: ProjectResponse | null;
    pagination: {
        page: number;
        size: number;
        totalElements: number;
        totalPages: number;
    };
    filters: ProjectFilters;
    isLoading: boolean;
    error: string | null;
    
    // CRUD Actions
    createProject: (request: ProjectCreateRequest) => Promise<ProjectResponse | null>;
    updateProject: (id: string, request: ProjectUpdateRequest) => Promise<ProjectResponse | null>;
    deleteProject: (id: string) => Promise<boolean>;
    getProjectById: (id: string) => Promise<ProjectResponse | null>;
    
    // Data fetching
    fetchAllProjects: (page?: number, size?: number) => Promise<void>;
    fetchMyProjects: () => Promise<void>;
    
    // Filters
    updateFilters: (newFilters: Partial<ProjectFilters>) => void;
    resetFilters: () => void;
    
    // Utilities
    clearProjects: () => void;
    clearError: () => void;
}

type ProjectPersistEnhanced = Pick<ProjectStateEnhanced, 'myProjects' | 'filters'>;

const initialFilters: ProjectFilters = {
    searchTerm: '',
    statusFilter: 'all',
    priorityFilter: 'all',
    page: 0,
    size: 12
};

const projectStoreEnhanced: StateCreator<
    ProjectStateEnhanced,
    [],
    [],
    ProjectStateEnhanced
> = (set, get) => ({
    // Initial state
    projects: [],
    myProjects: [],
    currentProject: null,
    pagination: {
        page: 0,
        size: 12,
        totalElements: 0,
        totalPages: 0
    },
    filters: initialFilters,
    isLoading: false,
    error: null,

    // CRUD Actions
    createProject: async (request: ProjectCreateRequest): Promise<ProjectResponse | null> => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
            set({ error: 'Not signed in' });
            return null;
        }

        try {
            set({ isLoading: true, error: null });
            
            const response = await projectService.createProject(request);
            
            if (response.code === 200 || response.code === 201) {
                const newProject = response.data;
                if (newProject) {
                    // Add to projects list
                    set(state => ({
                        projects: [newProject, ...state.projects],
                        myProjects: [newProject, ...state.myProjects],
                        isLoading: false
                    }));
                    return newProject;
                }
            }
            
            throw new Error(response.message || 'Unable to create project');
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'Error creating project';
            set({ error: errorMessage, isLoading: false });
            return null;
        }
    },

    updateProject: async (id: string, request: ProjectUpdateRequest): Promise<ProjectResponse | null> => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
            set({ error: 'Not signed in' });
            return null;
        }

        try {
            set({ isLoading: true, error: null });
            
            const response = await projectService.updateProject(id, request);
            
            if (response.code === 200) {
                const updatedProject = response.data;
                if (updatedProject) {
                    set(state => ({
                        projects: state.projects.map(p => p.id === id ? updatedProject : p),
                        myProjects: state.myProjects.map(p => p.id === id ? updatedProject : p),
                        currentProject: state.currentProject?.id === id ? updatedProject : state.currentProject,
                        isLoading: false
                    }));
                    return updatedProject;
                }
            }
            
            throw new Error(response.message || 'Unable to update project');
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'Error updating project';
            set({ error: errorMessage, isLoading: false });
            return null;
        }
    },

    deleteProject: async (id: string): Promise<boolean> => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
            set({ error: 'Not signed in' });
            return false;
        }

        try {
            set({ isLoading: true, error: null });
            
            const response = await projectService.deleteProject(id);
            
            if (response.code === 200) {
                set(state => ({
                    projects: state.projects.filter(p => p.id !== id),
                    myProjects: state.myProjects.filter(p => p.id !== id),
                    currentProject: state.currentProject?.id === id ? null : state.currentProject,
                    isLoading: false
                }));
                return true;
            }
            
            throw new Error(response.message || 'Unable to delete project');
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'Error deleting project';
            set({ error: errorMessage, isLoading: false });
            return false;
        }
    },

    getProjectById: async (id: string): Promise<ProjectResponse | null> => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
            set({ error: 'Not signed in' });
            return null;
        }

        try {
            set({ isLoading: true, error: null });
            
            const response = await projectService.getProjectById(id);
            
            if (response.code === 200 && response.data) {
                const project = response.data;
                set({ 
                    currentProject: project,
                    isLoading: false 
                });
                return project;
            }
            
            throw new Error(response.message || 'Project not found');
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'Error loading project';
            set({ error: errorMessage, isLoading: false });
            return null;
        }
    },

    // Data fetching with pagination
    fetchAllProjects: async (page = 0, size = 12) => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
            set({ error: 'Not signed in' });
            return;
        }

        try {
            set({ isLoading: true, error: null });

            const response = await projectService.getAllProjects(page, size);
            
            if (response.code === 200 && response.data) {
                const pageData = response.data as Page<ProjectResponse>;
                set({ 
                    projects: pageData.content || [],
                    pagination: {
                        page: pageData.number || 0,
                        size: pageData.size || size,
                        totalElements: pageData.totalElements || 0,
                        totalPages: pageData.totalPages || 0
                    },
                    isLoading: false 
                });
            } else {
                throw new Error(response.message || 'Unable to load project list');
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'Error loading project list';
            set({ error: errorMessage, isLoading: false });
        }
    },

    fetchMyProjects: async () => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) {
            set({ error: 'Not signed in' });
            return;
        }

        try {
            set({ isLoading: true, error: null });

            const response = await projectService.getMyProjects();
            
            if (response.code === 200 && response.data) {
                // Set both myProjects and projects for compatibility
                set({ 
                    myProjects: response.data, 
                    projects: response.data,  // Also set projects so ProjectListPage can read it
                    isLoading: false 
                });
            } else {
                throw new Error(response.message || 'Unable to load your projects');
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || error.message || 'Error loading your projects';
            set({ error: errorMessage, isLoading: false });
        }
    },

    // Filter management
    updateFilters: (newFilters: Partial<ProjectFilters>) => {
        set(state => ({
            filters: { ...state.filters, ...newFilters }
        }));
    },

    resetFilters: () => {
        set({ filters: initialFilters });
    },

    // Utilities
    clearProjects: () => {
        set({ 
            projects: [], 
            myProjects: [],
            currentProject: null,
            pagination: {
                page: 0,
                size: 12,
                totalElements: 0,
                totalPages: 0
            },
            error: null, 
            isLoading: false 
        });
    },

    clearError: () => {
        set({ error: null });
    }
});

export const useProjectStoreEnhanced = create<ProjectStateEnhanced>()(
    persist(
        projectStoreEnhanced,
        {
            name: 'project-enhanced-storage',
            partialize: (state): ProjectPersistEnhanced => ({ 
                myProjects: state.myProjects,
                filters: state.filters
            }),
        }
    )
);
