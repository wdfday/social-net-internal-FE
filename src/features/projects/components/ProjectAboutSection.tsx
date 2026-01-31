import React, { useState, useEffect } from 'react';
import { Edit } from 'lucide-react';
import type { ProjectResponse, ProjectMemberResponse } from '../types';
import { formatDate } from '../../../shared';
import { projectService } from '../services';

interface ProjectAboutSectionProps {
  projectData: ProjectResponse;
  members: ProjectMemberResponse[];
  canEdit: boolean;
  onUpdate?: () => void;
  onError?: (error: string) => void;
  onSuccess?: (message: string) => void;
}

export const ProjectAboutSection: React.FC<ProjectAboutSectionProps> = ({
  projectData,
  members,
  canEdit,
  onUpdate,
  onError,
  onSuccess
}) => {
  // Edit mode states for about section
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'PLANNING' as any,
    priority: 'MEDIUM' as any
  });

  // Update edit form data when project changes
  useEffect(() => {
    if (projectData) {
      setEditFormData({
        name: projectData.name,
        description: projectData.description || '',
        startDate: projectData.startDate || '',
        endDate: projectData.endDate || '',
        status: projectData.status || 'PLANNING',
        priority: projectData.priority || 'MEDIUM'
      });
    }
  }, [projectData]);

  const startEditInfo = () => {
    if (!projectData) return;
    setEditFormData({
      name: projectData.name,
      description: projectData.description || '',
      startDate: projectData.startDate || '',
      endDate: projectData.endDate || '',
      status: projectData.status || 'PLANNING',
      priority: projectData.priority || 'MEDIUM'
    });
    setIsEditingInfo(true);
  };

  const cancelEditInfo = () => {
    setIsEditingInfo(false);
    setEditFormData({
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      status: 'PLANNING',
      priority: 'MEDIUM'
    });
  };

  const saveEditInfo = async () => {
    if (!projectData || !editFormData.name.trim()) {
      onError?.('Please enter a project name');
      return;
    }

    try {
      const response = await projectService.updateProject(projectData.id, {
        name: editFormData.name.trim(),
        description: editFormData.description.trim(),
        startDate: editFormData.startDate || undefined,
        endDate: editFormData.endDate || undefined,
        status: editFormData.status,
        priority: editFormData.priority
      });

      if (response.code === 200) {
        onSuccess?.('Project info updated successfully');
        setIsEditingInfo(false);
        onUpdate?.();
      } else {
        onError?.(response.message || 'Unable to update project information');
      }
    } catch (error) {
      console.error('Failed to update project info:', error);
      onError?.('Unable to update project information');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Project Information</h2>

        {/* Edit button - only show if user can manage project */}
        {canEdit && !isEditingInfo && (
          <button
            onClick={startEditInfo}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span>Edit</span>
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Project Name */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Project Name</h3>
          {isEditingInfo ? (
            <input
              type="text"
              value={editFormData.name}
              onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
              placeholder="Enter project name"
            />
          ) : (
            <p className="text-gray-600 dark:text-gray-400">{projectData.name}</p>
          )}
        </div>

        {/* Project Description */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Description</h3>
          {isEditingInfo ? (
            <textarea
              value={editFormData.description}
              onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
              placeholder="Enter project description"
            />
          ) : (
            <p className="text-gray-600 dark:text-gray-400">{projectData.description || 'No description'}</p>
          )}
        </div>

        {/* Project Dates */}
        {isEditingInfo && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Start date</h3>
              <input
                type="date"
                value={editFormData.startDate}
                onChange={(e) => setEditFormData({ ...editFormData, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
              />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">End Date</h3>
              <input
                type="date"
                value={editFormData.endDate}
                onChange={(e) => setEditFormData({ ...editFormData, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
              />
            </div>
          </div>
        )}

        {/* Project Status and Priority */}
        {isEditingInfo && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Status</h3>
              <select
                value={editFormData.status}
                onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="PLANNING">Planning</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Priority</h3>
              <select
                value={editFormData.priority}
                onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Urgent</option>
              </select>
            </div>
          </div>
        )}

        {/* Edit mode buttons */}
        {isEditingInfo && (
          <div className="flex space-x-3">
            <button
              onClick={saveEditInfo}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Save changes
            </button>
            <button
              onClick={cancelEditInfo}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Members:</span>
                <span className="font-medium">{members.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Created date:</span>
                <span className="font-medium">{formatDate(projectData.createdAt)}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Timeline</h3>
            <div className="space-y-2 text-sm">
              {projectData.startDate && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Start date:</span>
                  <span className="font-medium">{formatDate(projectData.startDate)}</span>
                </div>
              )}
              {projectData.endDate && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">End date:</span>
                  <span className="font-medium">{formatDate(projectData.endDate)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Last updated:</span>
                <span className="font-medium">{formatDate(projectData.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 