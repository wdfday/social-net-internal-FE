import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { TaskCreateRequest, TaskResponse } from '../types';
import type { PriorityLevel } from '../../../shared';
import type { UserResponse } from '../../users';
import { useTaskStore } from '../stores';
import { userService, userCacheService } from '../../users';
import { useProfileStore } from '../../profile';
import { useProjectStoreEnhanced } from '../../projects/stores/project-store-enhanced';
import { projectMemberService } from '../../projects';
import { SimpleToast, UserSelector, getErrorMessage } from '../../../shared';
import { X } from 'lucide-react';

interface TaskCreateFormProps {
  onClose: () => void;
  onTaskCreated?: (task: TaskResponse) => void;
  // Optional: if provided, the form will lock to this project and hide selector
  targetId?: number | string;
  availableUsers?: UserResponse[]; // Deprecated in favor of project-based filtering
}

export const TaskCreateForm: React.FC<TaskCreateFormProps> = ({
  onClose,
  onTaskCreated,
  targetId,
  availableUsers
}) => {
  const { t } = useTranslation();
  const { createTask } = useTaskStore();
  const { user } = useProfileStore();
  const { myProjects, fetchMyProjects, isLoading: isLoadingProjects } = useProjectStoreEnhanced();
  const [loading, setLoading] = useState(false);
  const [selectedAssignee, setSelectedAssignee] = useState<UserResponse | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [managedProjects, setManagedProjects] = useState(myProjects);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    targetId ? String(targetId) : (myProjects[0]?.id || '')
  );
  const [projectMembers, setProjectMembers] = useState<UserResponse[]>(availableUsers || []);

  const [formData, setFormData] = useState<TaskCreateRequest>({
    title: '',
    description: '',
    projectId: '',
    assigneeId: '',
    startDate: new Date().toISOString(),
    dueDate: '',
    priority: 'MEDIUM',
    status: 'TO_DO'
  });

  // Load user's manageable projects (assume myProjects are manageable)
  useEffect(() => {
    fetchMyProjects();
  }, [fetchMyProjects]);

  useEffect(() => {
    setManagedProjects(myProjects);
    if (!targetId && myProjects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(myProjects[0].id);
    }
  }, [myProjects, targetId, selectedProjectId]);

  // Set projectId when dependencies change
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      projectId: selectedProjectId || ''
    }));
  }, [selectedProjectId]);

  // Fetch members for selected project
  useEffect(() => {
    // If availableUsers prop is provided, use it instead of fetching
    if (availableUsers && Array.isArray(availableUsers)) {
      setProjectMembers(availableUsers);
      return;
    }

    const fetchMembers = async () => {
      if (!selectedProjectId) {
        setProjectMembers([]);
        return;
      }
      try {
        const resp = await projectMemberService.getMembersByProjectId(selectedProjectId);
        if (resp && resp.code === 200 && Array.isArray(resp.data)) {
          // Extract userIds from project member responses
          const userIds = resp.data
            .map((m: any) => m.userId)
            .filter(Boolean);

          // Fetch user details for each userId using cache service
          const userPromises = userIds.map(async (userId: string) => {
            try {
              return await userCacheService.getUserById(userId);
            } catch (error) {
              console.error(`Failed to fetch user ${userId}:`, error);
              return null;
            }
          });

          const users = (await Promise.all(userPromises)).filter((u): u is UserResponse => u !== null);
          setProjectMembers(users);
        } else {
          setProjectMembers([]);
        }
      } catch (e) {
        console.error('Failed to fetch project members:', e);
        setProjectMembers([]);
      }
    };
    fetchMembers();
  }, [selectedProjectId, availableUsers]);

  // Handle assignee selection from UserSelector
  const handleAssigneeChange = (users: UserResponse[]) => {
    // For task assignment, we only allow single user selection
    const assignee = users.length > 0 ? users[0] : null;
    setSelectedAssignee(assignee);
    setFormData(prev => ({
      ...prev,
      assigneeId: assignee?.id ? String(assignee.id) : ''
    }));
  };

  // Get user initials for avatar
  const getUserInitials = (user: UserResponse) => {
    if (user.fullName) {
      const names = user.fullName.split(' ');
      if (names.length >= 2) {
        return (names[0][0] + names[names.length - 1][0]).toUpperCase();
      }
      return user.fullName.substring(0, 2).toUpperCase();
    }
    return user.email?.substring(0, 2).toUpperCase() || 'U';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setToast({ message: 'Please enter a task title', type: 'error' });
      return;
    }
    if (!selectedProjectId) {
      setToast({ message: 'Please select a project', type: 'error' });
      return;
    }

    if (!selectedAssignee) {
      setToast({ message: 'Please choose an assignee', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      const createdTask = await createTask({
        ...formData,
        projectId: selectedProjectId
      });

      if (createdTask) {
        setToast({ message: t('task.taskCreated'), type: 'success' });
        onTaskCreated?.(createdTask);
        setTimeout(() => {
          onClose();
        }, 1000);
      } else {
        setToast({ message: t('error.errorSavingData'), type: 'error' });
      }
    } catch (error) {
      console.error('Failed to create task:', error);
      setToast({ message: getErrorMessage(error, t('error.errorSavingData')), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof TaskCreateRequest, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-800 dark:via-gray-850 dark:to-gray-800 max-w-4xl w-full max-h-[85vh] overflow-y-auto shadow-2xl rounded-3xl border-2 border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-300 flex flex-col">
        {/* Decorative gradient bar */}
        <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 flex-shrink-0" />
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm flex-shrink-0">
          <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent">
            🎯 Create New Task
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-xl hover:scale-110 active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content - Two Column Layout */}
        <div className="p-5 flex-shrink-0">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Two Column Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Left Column - Task Details */}
              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                    📝 Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-200 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    placeholder="Enter task title..."
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                    📄 Description
                  </label>
                  <textarea
                    value={formData.description || ''}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-200 resize-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    placeholder="Describe the task in detail..."
                  />
                </div>

                {/* Priority & Due Date in Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Priority */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                      ⚡ Priority
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) => handleInputChange('priority', e.target.value as PriorityLevel)}
                      className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-200"
                    >
                      <option value="LOW">🟢 Low</option>
                      <option value="MEDIUM">🟡 Medium</option>
                      <option value="HIGH">🟠 High</option>
                      <option value="CRITICAL">🔴 Critical</option>
                      <option value="URGENT">🚨 Urgent</option>
                    </select>
                  </div>

                  {/* Due Date */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                      📅 Due Date
                    </label>
                    <input
                      type="date"
                      value={formData.dueDate || ''}
                      onChange={(e) => handleInputChange('dueDate', e.target.value)}
                      className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-200"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column - Project & Assignee */}
              <div className="space-y-4">
                {/* Project Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                    🗂️ Project *
                  </label>
                  {targetId ? (
                    <input
                      type="text"
                      value={selectedProjectId}
                      disabled
                      className="w-full px-3 py-2.5 bg-gray-100 dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 rounded-xl cursor-not-allowed"
                    />
                  ) : (
                    <select
                      value={selectedProjectId}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-200"
                    >
                      <option value="">Select project...</option>
                      {managedProjects.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Assignee Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                    👤 Assignee *
                  </label>
                  <UserSelector
                    selectedUsers={selectedAssignee ? [selectedAssignee] : []}
                    onUsersChange={handleAssigneeChange}
                    usersOverride={projectMembers}
                    placeholder="Click to select assignee..."
                    multiple={false}
                    maxHeight="200px"
                    disabled={loading}
                    showSearch={true}
                    size="sm"
                    layout="compact"
                    showUserDetails={true}
                    className="w-full"
                  />
                </div>

                {/* Selected User Info */}
                {selectedAssignee && (
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-750 rounded-xl p-3 border-2 border-blue-200 dark:border-blue-800 shadow-sm">
                    <h4 className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-1.5">
                      <span className="text-blue-600 dark:text-blue-400">✓</span>
                      Selected Assignee
                    </h4>
                    <div className="flex items-center space-x-2.5">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-sm font-bold text-white">
                          {getUserInitials(selectedAssignee)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                          {selectedAssignee.fullName || selectedAssignee.email}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{selectedAssignee.email}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Helper Text */}
                {!selectedAssignee && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-200 dark:border-yellow-800 rounded-xl p-3">
                    <p className="text-xs text-yellow-800 dark:text-yellow-200 flex items-start gap-2">
                      <span>💡</span>
                      <span>Please select a project member to assign this task to.</span>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Footer - Actions */}
        <div className="flex space-x-3 p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-2 border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 hover:shadow-md transition-all duration-200 font-bold hover:scale-105 active:scale-95"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={loading || !selectedAssignee}
            className="flex-1 px-5 py-2.5 text-white bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 dark:from-blue-700 dark:to-cyan-700 dark:hover:from-blue-800 dark:hover:to-cyan-800 rounded-xl shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-200 flex items-center justify-center gap-2 font-bold"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <span>✓</span>
                <span>Create Task</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <SimpleToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

