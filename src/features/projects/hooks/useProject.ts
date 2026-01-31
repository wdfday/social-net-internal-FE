import { useState, useEffect, useCallback } from 'react';
import { useProjectStore } from '../stores';
import { safeFind, safeLength } from '../../../shared';
import type { ProjectResponse, ProjectCreateRequest, ProjectUpdateRequest } from '../types';

interface UseProjectOptions {
  projectId?: string;
  autoFetch?: boolean;
}

export const useProject = ({ projectId, autoFetch = true }: UseProjectOptions = {}) => {
  const {
    myProjects,
    currentProject,
    isLoading,
    error,
    fetchMyProjects,
    fetchProjectById,
    createProject,
    updateProject,
    deleteProject,
    setCurrentProject,
    clearProjects,
    clearError
  } = useProjectStore();

  const [localError, setLocalError] = useState<string | null>(null);

  // Fetch specific project by ID
  const fetchProject = useCallback(async (id: string) => {
    try {
      setLocalError(null);
      await fetchProjectById(id);
    } catch (error: any) {
      setLocalError(error.message || 'Failed to fetch project');
    }
  }, [fetchProjectById]);

  // Fetch all projects
  const fetchProjects = useCallback(async () => {
    try {
      setLocalError(null);
      await fetchMyProjects();
    } catch (error: any) {
      setLocalError(error.message || 'Failed to fetch projects');
    }
  }, [fetchMyProjects]);

  // Create new project
  const createNewProject = useCallback(async (request: ProjectCreateRequest) => {
    try {
      setLocalError(null);
      const newProject = await createProject(request);
      return newProject;
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to create project';
      setLocalError(errorMessage);
      throw error;
    }
  }, [createProject]);

  // Update project
  const updateExistingProject = useCallback(async (id: string, request: ProjectUpdateRequest) => {
    try {
      setLocalError(null);
      const updatedProject = await updateProject(id, request);
      return updatedProject;
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to update project';
      setLocalError(errorMessage);
      throw error;
    }
  }, [updateProject]);

  // Delete project
  const deleteExistingProject = useCallback(async (id: string) => {
    try {
      setLocalError(null);
      await deleteProject(id);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to delete project';
      setLocalError(errorMessage);
      throw error;
    }
  }, [deleteProject]);

  // Get project by ID from local state
  const getProject = useCallback((id: string) => {
    return safeFind(myProjects, project => project.id === id) || currentProject;
  }, [myProjects, currentProject]);

  // Clear errors
  const clearErrors = useCallback(() => {
    setLocalError(null);
    clearError();
  }, [clearError]);

  // Auto-fetch project when projectId changes
  useEffect(() => {
    if (projectId && autoFetch) {
      fetchProject(projectId);
    }
  }, [projectId, autoFetch, fetchProject]);

  return {
    // State
    projects: myProjects,
    currentProject,
    isLoading,
    error: error || localError,
    
    // Actions
    fetchProject,
    fetchProjects,
    createProject: createNewProject,
    updateProject: updateExistingProject,
    deleteProject: deleteExistingProject,
    setCurrentProject,
    clearProjects,
    clearErrors,
    
    // Utilities
    getProject,
    hasProjects: safeLength(myProjects) > 0,
    hasError: !!(error || localError)
  };
};

