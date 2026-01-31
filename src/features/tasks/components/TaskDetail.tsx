import React, { useState, useEffect } from 'react';
import { useTaskStore } from '../stores';
import { useProfileStore } from '../../profile';
import { UserAvatar, UserName } from '../../../shared';
import { TaskFileUpload } from './TaskFileUpload';
import type { TaskResponse, TaskUpdateRequest } from '../types';
import type { TaskStatus } from '../../../shared';
import { formatDate, getTaskPriorityColor, getPriorityText, getStatusColor, getStatusText } from '../../../shared';
import { X, CheckCircle2, Save } from 'lucide-react';

interface TaskDetailProps {
  taskId: string;
  onClose?: () => void;
  onUpdate?: (task: TaskResponse) => void;
  onDelete?: (taskId: string) => void;
  className?: string;
}

export const TaskDetail: React.FC<TaskDetailProps> = ({
  onClose,
  onUpdate,
  onDelete,
  className = ''
}) => {
  const { currentTask, fetchTaskById, updateTask, deleteTask, updateTaskStatus, isLoading } = useTaskStore();
  const { user } = useProfileStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<TaskUpdateRequest>({});

  useEffect(() => {
    if (currentTask) {
      setEditForm({
        title: currentTask.title,
        description: currentTask.description,
        dueDate: currentTask.dueDate?.split('T')[0],
        startDate: currentTask.startDate?.split('T')[0],

        priority: currentTask.priority,
        status: currentTask.status
      });
    }
  }, [currentTask]);

  if (isLoading) {
    return (
      <div className={`theme-card p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-6 theme-bg-secondary rounded mb-4"></div>
          <div className="h-4 theme-bg-secondary rounded mb-2"></div>
          <div className="h-4 theme-bg-secondary rounded mb-2"></div>
          <div className="h-4 theme-bg-secondary rounded"></div>
        </div>
      </div>
    );
  }

  if (!currentTask) {
    return (
      <div className={`theme-card p-6 ${className}`}>
        <div className="text-center theme-text-muted">
          <svg className="mx-auto h-12 w-12 theme-text-muted mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-lg font-medium theme-text-primary mb-2">Task not found</h3>
          <p className="theme-text-muted">Task does not exist or has been deleted.</p>
        </div>
      </div>
    );
  }

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const isOverdue = currentTask.dueDate && new Date(currentTask.dueDate) < new Date() && currentTask.status !== 'COMPLETED';
  const canModify = user?.id === currentTask.assigner?.id || user?.id === currentTask.assignee?.id || user?.id === currentTask.assignerId || user?.id === currentTask.assigneeId;

  const handleStatusUpdate = async (newStatus: TaskStatus) => {
    try {
      const updatedTask = await updateTaskStatus(currentTask.id, newStatus);
      onUpdate?.(updatedTask);
    } catch (error) {
      console.error('Failed to update task status:', error);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await deleteTask(currentTask.id);
      onDelete?.(currentTask.id);
      onClose?.();
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const handleSaveEdit = async () => {
    try {
      const updatedTask = await updateTask(currentTask.id, editForm);

      onUpdate?.(updatedTask);
      setIsEditing(false);

      // Refresh to get latest data including synced hasFiles flag
      fetchTaskById(currentTask.id);
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const getTargetTypeText = (targetType: string) => {
    switch (targetType) {
      case 'PROJECT': return 'Project';
      default: return targetType;
    }
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border-2 border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}>
      {/* Decorative gradient bar */}
      <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
      
      {/* Header */}
      <div className="border-b-2 border-gray-200 dark:border-gray-700 p-6 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex-1 w-full">
            {isEditing ? (
              <input
                type="text"
                value={editForm.title || ''}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                className="text-2xl font-bold text-gray-900 dark:text-gray-100 w-full border-2 border-blue-300 dark:border-blue-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 bg-white dark:bg-gray-800"
                placeholder="Task title"
              />
            ) : (
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{currentTask.title}</h1>
            )}

            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className={`px-3 py-1.5 text-sm font-bold rounded-xl shadow-sm ${getStatusColor(currentTask.status)}`}>
                {getStatusText(currentTask.status)}
              </span>

              <span className={`px-3 py-1.5 text-sm font-bold rounded-xl shadow-sm ${getTaskPriorityColor(currentTask.priority)}`}>
                {getPriorityText(currentTask.priority)}
              </span>

              {isOverdue && (
                <span className="px-3 py-1.5 text-sm font-bold rounded-xl bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-2 border-red-300 dark:border-red-700 shadow-sm">
                  ⚠️ Overdue
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canModify && (
              <>
                {isEditing ? (
                  <>
                    <button
                      onClick={handleSaveEdit}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-sm font-bold rounded-xl shadow-lg hover:shadow-xl disabled:opacity-50 transition-all duration-200 hover:scale-105 active:scale-95"
                    >
                      <Save className="h-4 w-4" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 hover:scale-105 active:scale-95"
                    >
                      <X className="h-4 w-4" />
                      <span>Cancel</span>
                    </button>
                  </>
                ) : (
                  currentTask.status !== 'COMPLETED' && (
                    <button
                      onClick={() => handleStatusUpdate('COMPLETED')}
                      className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 font-bold hover:scale-105 active:scale-95"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Complete</span>
                    </button>
                  )
                )}
              </>
            )}

            {onClose && (
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                title="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                <span className="text-blue-600 dark:text-blue-400">📝</span>
                Description
              </h3>
              {isEditing ? (
                <textarea
                  value={editForm.description || ''}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  rows={4}
                  className="w-full theme-border rounded-lg px-3 py-2 theme-bg-primary theme-text-primary focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600"
                  placeholder="Detailed description of the task..."
                />
              ) : (
                <div className="theme-bg-secondary rounded-lg p-4">
                  {currentTask.description ? (
                    <p className="theme-text-secondary whitespace-pre-wrap">{currentTask.description}</p>
                  ) : (
                    <p className="theme-text-muted italic">No description</p>
                  )}
                </div>
              )}
            </div>



            {/* Files */}
            <div className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800/50 dark:to-gray-900/50 rounded-2xl p-5 border-2 border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <span className="text-purple-600 dark:text-purple-400">📎</span>
                  File đính kèm
                </h3>
                {currentTask.hasFiles && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-400 border border-green-300 dark:border-green-700">
                    ✓ Có file
                  </span>
                )}
              </div>

              <TaskFileUpload
                taskId={currentTask.id}
                projectId={currentTask.projectId || ''}
                canUpload={canModify}
                files={currentTask.files || []}
                onFilesUpdated={() => {
                  // Just refresh task data - hasFiles flag will be synced automatically via events
                  fetchTaskById(currentTask.id);
                }}
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* People */}
            <div>
              <h3 className="text-lg font-semibold theme-text-primary mb-3">Related People</h3>
              <div className="space-y-3">
                {currentTask.assigner && (
                  <div className="theme-bg-secondary rounded-lg p-3">
                    <div className="theme-text-muted text-sm mb-1">Assigner</div>
                    <div className="flex items-center space-x-3">
                      <UserAvatar
                        user={currentTask.assigner}
                        size="md"
                        clickable={true}
                      />
                      <UserName
                        user={currentTask.assigner}
                        variant="minimal"
                        showEmail={true}
                        showHoverProfile={true}
                      />
                    </div>
                  </div>
                )}

                {currentTask.assignee && (
                  <div className="theme-bg-secondary rounded-lg p-3">
                    <div className="theme-text-muted text-sm mb-1">Assignee</div>
                    <div className="flex items-center space-x-3">
                      <UserAvatar
                        user={currentTask.assignee}
                        size="md"
                        clickable={true}
                      />
                      <UserName
                        user={currentTask.assignee}
                        variant="minimal"
                        showEmail={true}
                        showHoverProfile={true}
                      />
                    </div>
                  </div>
                )}
                
                {!currentTask.assigner && !currentTask.assignee && (
                  <div className="theme-bg-secondary rounded-lg p-3 text-center">
                    <div className="theme-text-muted text-sm">No user information available</div>
                  </div>
                )}
              </div>
            </div>

            {/* Dates */}
            <div>
              <h3 className="text-lg font-semibold theme-text-primary mb-3">Timeline</h3>
              <div className="space-y-3">
                {isEditing ? (
                  <>
                    <div className="theme-bg-secondary rounded-lg p-3">
                      <label className="text-sm theme-text-muted block mb-1">Start date</label>
                      <input
                        type="date"
                        value={editForm.startDate || ''}
                        onChange={(e) => setEditForm({ ...editForm, startDate: e.target.value })}
                        className="w-full theme-border rounded px-2 py-1 text-sm theme-bg-primary theme-text-primary"
                      />
                    </div>
                    <div className="theme-bg-secondary rounded-lg p-3">
                      <label className="text-sm theme-text-muted block mb-1">Due Date</label>
                      <input
                        type="date"
                        value={editForm.dueDate || ''}
                        onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                        className="w-full theme-border rounded px-2 py-1 text-sm theme-bg-primary theme-text-primary"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="theme-bg-secondary rounded-lg p-3">
                      <div className="text-sm theme-text-muted mb-1">Start date</div>
                      <div className="font-medium theme-text-primary">{formatDate(currentTask.startDate)}</div>
                    </div>

                    <div className="theme-bg-secondary rounded-lg p-3">
                      <div className="text-sm theme-text-muted mb-1">Due Date</div>
                      <div className={`font-medium ${isOverdue ? 'text-red-600 dark:text-red-400' : 'theme-text-primary'}`}>
                        {formatDate(currentTask.dueDate)}
                      </div>
                    </div>

                    {currentTask.completedDate && (
                      <div className="theme-bg-secondary rounded-lg p-3">
                        <div className="text-sm theme-text-muted mb-1">Completed Date</div>
                        <div className="font-medium text-green-600 dark:text-green-400">{formatDate(currentTask.completedDate)}</div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Target Info */}
            <div>
              <h3 className="text-lg font-semibold theme-text-primary mb-3">Scope</h3>
              <div className="theme-bg-secondary rounded-lg p-3">
                <div className="text-sm theme-text-muted mb-1">Type</div>
                <div className="font-medium theme-text-primary">{getTargetTypeText(currentTask.targetType)}</div>
                <div className="text-sm theme-text-muted mt-2">ID: {currentTask.targetId}</div>
              </div>
            </div>

            {/* Timestamps */}
            <div>
              <h3 className="text-lg font-semibold theme-text-primary mb-3">System Information</h3>
              <div className="space-y-3">
                <div className="theme-bg-secondary rounded-lg p-3">
                  <div className="text-sm theme-text-muted mb-1">Created date</div>
                  <div className="font-medium theme-text-primary text-sm">{formatDateTime(currentTask.createdAt)}</div>
                </div>

                <div className="theme-bg-secondary rounded-lg p-3">
                  <div className="text-sm theme-text-muted mb-1">Last Updated</div>
                  <div className="font-medium theme-text-primary text-sm">{formatDateTime(currentTask.updatedAt)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

