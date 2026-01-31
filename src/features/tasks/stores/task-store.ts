import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TaskResponse, TaskCreateRequest, TaskUpdateRequest } from '../types';
import type { TaskStatus } from '../../../shared';
import { useAuthStore } from '../../auth';
import { taskService } from '../services';

interface TaskState {
    // State
    myAssignedTasks: TaskResponse[];
    myCreatedTasks: TaskResponse[];
    currentTask: TaskResponse | null;
    isLoading: boolean;
    error: string | null;
    
    // Actions
    setMyAssignedTasks: (tasks: TaskResponse[]) => void;
    setMyCreatedTasks: (tasks: TaskResponse[]) => void;
    setCurrentTask: (task: TaskResponse | null) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    
    // Data fetching
    fetchMyTasks: (page?: number, size?: number) => Promise<void>;
    fetchTaskById: (id: string) => Promise<void>;
    fetchTasksByProject: (projectId: string, page?: number, size?: number) => Promise<void>;
    
    // CRUD operations
    createTask: (request: TaskCreateRequest) => Promise<TaskResponse>;
    updateTask: (id: string, request: TaskUpdateRequest) => Promise<TaskResponse>;
    updateTaskStatus: (id: string, status: TaskStatus) => Promise<TaskResponse>;
    markTaskCompleted: (id: string) => Promise<TaskResponse>;
    markTaskIncomplete: (id: string) => Promise<TaskResponse>;
    deleteTask: (id: string) => Promise<void>;
    
    // Utility
    addTask: (task: TaskResponse) => void;
    updateTaskInList: (updatedTask: TaskResponse) => void;
    removeTask: (id: string) => void;
    clearTasks: () => void;
}

export const useTaskStore = create<TaskState>()(
    persist(
        (set, get) => ({
            // Initial state
            myAssignedTasks: [],
            myCreatedTasks: [],
            currentTask: null,
            isLoading: false,
            error: null,

            // Actions
            setMyAssignedTasks: (tasks) => {
                set({ myAssignedTasks: tasks, error: null });
            },

            setMyCreatedTasks: (tasks) => {
                set({ myCreatedTasks: tasks, error: null });
            },

            setCurrentTask: (task) => {
                set({ currentTask: task, error: null });
            },

            setLoading: (loading) => {
                set({ isLoading: loading });
            },

            setError: (error) => {
                set({ error });
            },

            // Data fetching
            fetchMyTasks: async (page = 0, size = 20) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    return;
                }

                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await taskService.getMyTasks(page, size);
                    
                    if (response && response.code === 200 && response.data) {
                        const myAssignedTasks = response.data?.myAssigned?.content ?? [];
                        const myCreatedTasks = response.data?.myCreated?.content ?? [];
                        set({ 
                            myAssignedTasks, 
                            myCreatedTasks, 
                            isLoading: false 
                        });
                    } else {
                        throw new Error(response?.message || 'Failed to fetch my tasks');
                    }
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch my tasks';
                    set({ error: errorMessage, isLoading: false });
                }
            },

            fetchTaskById: async (id: string) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    return;
                }
                const idStr = String(id).trim();
                if (!idStr || idStr === 'NaN') {
                    set({ error: 'Invalid task ID', isLoading: false, currentTask: null });
                    return;
                }
                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await taskService.getTaskById(idStr);
                    
                    if (response.code === 200 && response.data) {
                        set({ currentTask: response.data, isLoading: false });
                    } else {
                        throw new Error(response.message || 'Failed to fetch task');
                    }
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch task';
                    set({ error: errorMessage, isLoading: false });
                }
            },

            fetchTasksByProject: async (projectId: string, page = 0, size = 20) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    return;
                }

                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await taskService.getTasksByProjectId(projectId, page, size);
                    
                    if (response.code === 200 && response.data) {
                        const tasks = response.data.content || [];
                        set({ myAssignedTasks: tasks, isLoading: false });
                    }
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch project tasks';
                    set({ error: errorMessage, isLoading: false });
                }
            },

            // CRUD operations
            createTask: async (request: TaskCreateRequest) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    throw new Error('No access token');
                }

                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await taskService.createTask(request);
                    
                    if ((response.code === 200 || response.code === 201) && response.data) {
                        const newTask = response.data;
                        get().addTask(newTask);
                        set({ isLoading: false });
                        return newTask;
                    }
                    throw new Error(response.message || 'Failed to create task');
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to create task';
                    set({ error: errorMessage, isLoading: false });
                    throw error;
                }
            },

            updateTask: async (id: string, request: TaskUpdateRequest) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    throw new Error('No access token');
                }

                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await taskService.updateTask(id, request);
                    
                    if (response.code === 200 && response.data) {
                        const updatedTask = response.data;
                        get().updateTaskInList(updatedTask);
                        set({ isLoading: false });
                        return updatedTask;
                    }
                    throw new Error(response.message || 'Failed to update task');
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to update task';
                    set({ error: errorMessage, isLoading: false });
                    throw error;
                }
            },

            updateTaskStatus: async (id: string, status: TaskStatus) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    throw new Error('No access token');
                }

                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await taskService.updateTaskStatus(id, status);
                    
                    if (response.code === 200 && response.data) {
                        const updatedTask = response.data;
                        get().updateTaskInList(updatedTask);
                        set({ isLoading: false });
                        return updatedTask;
                    }
                    throw new Error(response.message || 'Failed to update task status');
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to update task status';
                    set({ error: errorMessage, isLoading: false });
                    throw error;
                }
            },

            markTaskCompleted: async (id: string) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    throw new Error('No access token');
                }

                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await taskService.markTaskCompleted(id);
                    
                    if (response.code === 200 && response.data) {
                        const updatedTask = response.data;
                        get().updateTaskInList(updatedTask);
                        set({ isLoading: false });
                        return updatedTask;
                    }
                    throw new Error(response.message || 'Failed to complete task');
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to complete task';
                    set({ error: errorMessage, isLoading: false });
                    throw error;
                }
            },

            markTaskIncomplete: async (id: string) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    throw new Error('No access token');
                }

                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await taskService.markTaskIncomplete(id);
                    
                    if (response.code === 200 && response.data) {
                        const updatedTask = response.data;
                        get().updateTaskInList(updatedTask);
                        set({ isLoading: false });
                        return updatedTask;
                    }
                    throw new Error(response.message || 'Failed to mark task incomplete');
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to mark task incomplete';
                    set({ error: errorMessage, isLoading: false });
                    throw error;
                }
            },

            deleteTask: async (id: string) => {
                const { accessToken } = useAuthStore.getState();
                if (!accessToken) {
                    set({ error: 'No access token' });
                    throw new Error('No access token');
                }

                try {
                    set({ isLoading: true, error: null });
                    
                    const response = await taskService.deleteTask(id);
                    
                    if (response.code === 200) {
                        get().removeTask(id);
                        set({ isLoading: false });
                    } else {
                        throw new Error(response.message || 'Failed to delete task');
                    }
                } catch (error: any) {
                    const errorMessage = error.response?.data?.message || error.message || 'Failed to delete task';
                    set({ error: errorMessage, isLoading: false });
                    throw error;
                }
            },

            // Utility methods
            addTask: (task) => {
                set((state) => ({
                    myAssignedTasks: [task, ...state.myAssignedTasks]
                }));
            },

            updateTaskInList: (updatedTask) => {
                set((state) => ({
                    myAssignedTasks: state.myAssignedTasks.map(task => 
                        task.id === updatedTask.id ? updatedTask : task
                    ),
                    myCreatedTasks: state.myCreatedTasks.map(task => 
                        task.id === updatedTask.id ? updatedTask : task
                    ),
                    currentTask: state.currentTask?.id === updatedTask.id ? updatedTask : state.currentTask
                }));
            },

            removeTask: (id) => {
                set((state) => ({
                    myAssignedTasks: state.myAssignedTasks.filter(task => task.id !== id),
                    myCreatedTasks: state.myCreatedTasks.filter(task => task.id !== id),
                    currentTask: state.currentTask?.id === id ? null : state.currentTask
                }));
            },

            clearTasks: () => {
                set({ 
                    myAssignedTasks: [], 
                    myCreatedTasks: [], 
                    currentTask: null, 
                    error: null, 
                    isLoading: false 
                });
            }
        }),
        {
            name: 'task-storage',
            partialize: (state) => ({ 
                myAssignedTasks: state.myAssignedTasks,
                myCreatedTasks: state.myCreatedTasks
            }),
        }
    )
); 