import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { TaskResponse } from '../types';
import type { UserResponse } from '../../users';
import { taskService } from '../services';
import { userCacheService } from '../../users';
import { projectMemberService } from '../../projects';
import { TaskCreateForm } from './TaskCreateForm';
import { SimpleToast, useAuthorization, getErrorMessage, UserAvatar, useNavigationActions, getTaskStatusColor, getTaskStatusText, getTaskPriorityColor, getTaskPriorityText, formatDate } from '../../../shared';
import { Plus, ClipboardList, Paperclip, CheckCircle, Calendar, RotateCcw, Trash2 } from 'lucide-react';
import { useTaskStore } from '../stores';
import { useProfileStore } from '../../profile';

interface TaskSectionProps {
  targetType: 'PROJECT' | 'GLOBAL';
  targetId: string;
  title?: string;
}

export const TaskSection: React.FC<TaskSectionProps> = ({
  targetType,
  targetId,
  title
}) => {
  const { t } = useTranslation();
  const { isProjectManager } = useAuthorization();
  const { handleTaskClick } = useNavigationActions();
  const { markTaskCompleted, markTaskIncomplete, updateTaskStatus } = useTaskStore();
  const { user } = useProfileStore();
  const [tasks, setTasks] = useState<TaskResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [availableUsers, setAvailableUsers] = useState<UserResponse[]>([]);
  
  // Check if user can create tasks for this project
  const canCreateTask = targetType === 'PROJECT' ? isProjectManager(targetId) : false;

  useEffect(() => {
    fetchTasks();
    fetchAvailableUsers();
  }, [targetType, targetId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await taskService.getTasksByProjectId(targetId);
      
      if (response && response.code === 200 && response.data) {
        // Handle pagination response - extract content array
        const tasks = response.data.content || [];
        setTasks(tasks);
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
      setToast({ message: getErrorMessage(error, 'Failed to load tasks'), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleTaskUpdate = (updatedTask: TaskResponse) => {
    setTasks(prev => prev.map(task => 
      task.id === updatedTask.id ? updatedTask : task
    ));
    setToast({ message: t('task.taskUpdated'), type: 'success' });
  };

  const handleTaskDelete = async (taskId: string) => {
    try {
      await taskService.deleteTask(taskId);
      setTasks(prev => prev.filter(task => task.id !== taskId));
      setToast({ message: t('task.taskDeleted'), type: 'success' });
    } catch (error) {
      console.error('Failed to delete task:', error);
      setToast({ message: getErrorMessage(error, 'Failed to delete task'), type: 'error' });
    }
  };

  const handleStatusAction = async (task: TaskResponse, action: 'start' | 'complete' | 'reopen') => {
    try {
      let updatedTask: TaskResponse;

      switch (action) {
        case 'start':
          updatedTask = await updateTaskStatus(task.id, 'IN_PROGRESS');
          break;
        case 'complete':
          updatedTask = await markTaskCompleted(task.id);
          break;
        case 'reopen':
          updatedTask = await markTaskIncomplete(task.id);
          break;
      }

      if (updatedTask) {
        handleTaskUpdate(updatedTask);
      }
    } catch (error) {
      console.error(`Failed to ${action} task:`, error);
      setToast({ message: getErrorMessage(error, `Failed to ${action} task`), type: 'error' });
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      let users: UserResponse[] = [];
      
      // Get project members
      const response = await projectMemberService.getMembersByProjectId(targetId);
      if (response && response.code === 200 && response.data && Array.isArray(response.data)) {
        // Extract userIds from project member responses
        const userIds = response.data
          .map((member: any) => member.userId)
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
        
        const fetchedUsers = await Promise.all(userPromises);
        users = fetchedUsers.filter((user): user is UserResponse => user !== null);
      }
      
      setAvailableUsers(users);
    } catch (error) {
      console.error('Failed to fetch available users:', error);
      setToast({ message: getErrorMessage(error, 'Failed to load users'), type: 'error' });
      setAvailableUsers([]);
    }
  };

  const handleTaskCreated = (newTask: TaskResponse) => {
    setTasks(prev => [newTask, ...prev]);
    setToast({ message: t('task.taskCreated'), type: 'success' });
  };

  const getTaskStats = () => {
    return {
      total: tasks.length,
      inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
      completed: tasks.filter(t => t.status === 'COMPLETED').length,
      toDo: tasks.filter(t => t.status === 'TO_DO').length
    };
  };

  const stats = getTaskStats();

  // Memoized sorted tasks
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      const priorityOrder: Record<string, number> = {
        'CRITICAL': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1
      };
      const priorityDiff = (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);

      if (priorityDiff !== 0) return priorityDiff;

      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks]);

  const getPriorityBorderColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return 'bg-red-500 dark:bg-red-600';
      case 'HIGH': return 'bg-orange-500 dark:bg-orange-600';
      case 'MEDIUM': return 'bg-purple-500 dark:bg-purple-600';
      case 'LOW': return 'bg-green-500 dark:bg-green-600';
      default: return 'bg-gray-300 dark:bg-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold theme-text-primary">{title || t('task.tasks')}</h2>
          <p className="text-sm theme-text-secondary mt-1">
            {t('project.projectTasks')}
          </p>
        </div>
        {canCreateTask && (
          <button 
            onClick={() => setShowCreateForm(true)}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 dark:from-blue-700 dark:to-cyan-700 dark:hover:from-blue-800 dark:hover:to-cyan-800 text-white px-4 py-2 rounded-lg transition-all duration-300 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>{t('task.createTask')}</span>
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="theme-card p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium theme-text-secondary">{t('common.dashboard')}</p>
              <p className="text-xl font-bold theme-text-primary">{stats.total}</p>
            </div>
            <div className="text-blue-600 dark:text-blue-400 text-xl">📋</div>
          </div>
        </div>
        
        <div className="theme-card p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium theme-text-secondary">{t('task.todo')}</p>
              <p className="text-xl font-bold theme-text-primary">{stats.toDo}</p>
            </div>
            <div className="theme-text-secondary text-xl">📝</div>
          </div>
        </div>
        
        <div className="theme-card p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium theme-text-secondary">{t('task.inProgress')}</p>
              <p className="text-xl font-bold text-purple-600 dark:text-purple-400">{stats.inProgress}</p>
            </div>
            <div className="text-purple-600 dark:text-purple-400 text-xl">⏳</div>
          </div>
        </div>
        
        <div className="theme-card p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium theme-text-secondary">{t('task.done')}</p>
              <p className="text-xl font-bold text-green-600 dark:text-green-400">{stats.completed}</p>
            </div>
            <div className="text-green-600 dark:text-green-400 text-xl">✅</div>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="theme-card rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b theme-border-light">
          <h3 className="text-lg font-medium theme-text-primary">
            {t('task.tasks')}
            <span className="ml-2 text-sm font-normal theme-text-secondary">
              ({tasks.length} {t('task.tasks').toLowerCase()})
            </span>
          </h3>
        </div>
        
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400 mx-auto mb-4"></div>
            <p className="theme-text-secondary">{t('common.loading')}</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList className="w-16 h-16 mx-auto theme-text-muted mb-4" />
            <h3 className="text-lg font-medium theme-text-primary mb-1">{t('common.noResults')}</h3>
            <p className="theme-text-secondary">{t('common.noResults')}</p>
            {canCreateTask && (
              <button 
                onClick={() => setShowCreateForm(true)}
                className="mt-4 text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-medium"
              >
                {t('task.createTask')}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3 p-6">
            {sortedTasks.map((task) => {
              return (
                <div
                  key={task.id}
                  className="group relative overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-lg dark:hover:shadow-gray-900/50 transition-all duration-200"
                >
                  {/* Priority Indicator */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${getPriorityBorderColor(task.priority)}`}></div>

                  <div className="p-5 pl-7">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${getTaskStatusColor(task.status)}`}>
                            {getTaskStatusText(task.status)}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${getTaskPriorityColor(task.priority)}`}>
                            {getTaskPriorityText(task.priority)}
                          </span>
                          {task.dueDate && (
                            <span className={`text-xs flex items-center gap-1 ${new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED' ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-600 dark:text-gray-400'}`}>
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(task.dueDate)}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => handleTaskClick(task.id)}
                          className="text-lg font-bold text-gray-900 dark:text-gray-100 hover:text-purple-600 dark:hover:text-purple-400 transition-colors text-left line-clamp-1 mb-2"
                        >
                          {task.title}
                        </button>

                        {task.description && (
                          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">{task.description}</p>
                        )}

                        <div className="flex items-center flex-wrap gap-4 text-sm">
                          {task.assignee ? (
                            <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-lg">
                              <UserAvatar user={task.assignee} size="sm" />
                              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{task.assignee.fullName}</span>
                            </div>
                          ) : (
                            <span className="text-xs italic text-gray-500 dark:text-gray-500">{t('task.unassigned')}</span>
                          )}

                          {task.hasFiles && (
                            <div className="flex items-center gap-1.5 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 px-3 py-1.5 rounded-lg text-xs font-medium">
                              <Paperclip className="h-3.5 w-3.5" />
                              <span>{t('task.attached')}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 self-start md:self-center pt-4 md:pt-0 border-t md:border-t-0 border-gray-200 dark:border-gray-700 w-full md:w-auto justify-end">
                        {/* Complete/Reopen buttons - only for assignee */}
                        {user?.id === task.assigneeId && (
                          <>
                            {task.status !== 'COMPLETED' && (
                              <button
                                onClick={(e) => { e.stopPropagation(); handleStatusAction(task, 'complete'); }}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-800/50 transition-colors"
                              >
                                <CheckCircle className="h-4 w-4" />
                                <span className="hidden sm:inline">{t('task.completed')}</span>
                              </button>
                            )}

                            {task.status === 'COMPLETED' && (
                              <button
                                onClick={(e) => { e.stopPropagation(); handleStatusAction(task, 'reopen'); }}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30 hover:bg-yellow-100 dark:hover:bg-yellow-800/50 transition-colors"
                              >
                                <RotateCcw className="h-4 w-4" />
                                <span className="hidden sm:inline">{t('task.reopen')}</span>
                              </button>
                            )}
                          </>
                        )}

                        {/* Delete button - only for assigner */}
                        {user?.id === task.assignerId && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleTaskDelete(task.id); }}
                            className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                            title={t('task.deleteTask')}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Task Form */}
      {showCreateForm && (
        <TaskCreateForm
          onClose={() => setShowCreateForm(false)}
          onTaskCreated={handleTaskCreated}
          targetId={targetId}
          availableUsers={availableUsers}
        />
      )}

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

