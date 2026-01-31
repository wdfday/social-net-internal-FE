import React from 'react';
import { UserAvatar, EmptyState, Loading } from '../../../shared';
import { useNavigationActions } from '../../../shared';
import { useTaskStore } from '../stores';
import type { TaskResponse } from '../types';
import { FileText, Paperclip, CheckCircle, Calendar, Play, RotateCcw, Trash2 } from 'lucide-react';
import { getTaskStatusColor, getTaskStatusText, getTaskPriorityColor, getTaskPriorityText, formatDate } from '../../../shared';

interface TaskListProps {
  tasks: TaskResponse[];
  isLoading: boolean;
  onTaskUpdate: (task: TaskResponse) => void;
  onTaskDelete: (taskId: string) => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  isLoading,
  onTaskUpdate,
  onTaskDelete
}) => {
  const { handleTaskClick } = useNavigationActions();
  const { markTaskCompleted, markTaskIncomplete, updateTaskStatus } = useTaskStore();

  const handleStatusAction = async (task: TaskResponse, action: 'start' | 'complete' | 'reopen' | 'delete') => {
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
        case 'delete':
          await onTaskDelete(task.id);
          return;
      }

      if (updatedTask) {
        onTaskUpdate(updatedTask);
      }
    } catch (error) {
      console.error(`Failed to ${action} task:`, error);
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks yet"
        description="Get started by creating your first task"
        icon={<FileText className="h-12 w-12 text-gray-400" />}
      />
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => {
        // Determine priority color for the left border indicator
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
          <div
            key={task.id}
            className="group theme-card-hover relative overflow-hidden"
          >
            {/* Priority Indicator */}
            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${getPriorityBorderColor(task.priority)}`}></div>

            <div className="p-5 pl-7"> {/* Added padding-left to account for the border indicator */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${getTaskStatusColor(task.status)} bg-opacity-10`}>
                      {getTaskStatusText(task.status)}
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${getTaskPriorityColor(task.priority)} bg-opacity-10`}>
                      {getTaskPriorityText(task.priority)}
                    </span>
                    {task.dueDate && (
                      <span className={`text-xs flex items-center gap-1 ${new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED' ? 'text-red-600 dark:text-red-400 font-medium' : 'theme-text-muted'}`}>
                        <Calendar className="w-3 h-3" />
                        {formatDate(task.dueDate)}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleTaskClick(task.id)}
                    className="text-lg font-bold theme-text-primary hover:theme-text-purple transition-colors text-left line-clamp-1 mb-2"
                  >
                    {task.title}
                  </button>

                  {task.description && (
                    <p className="theme-text-tertiary text-sm mb-4 line-clamp-2">{task.description}</p>
                  )}

                  <div className="flex items-center flex-wrap gap-4 text-sm theme-text-muted">
                    {task.assignee ? (
                      <div className="flex items-center gap-2 theme-bg-secondary px-2 py-1 rounded-lg">
                        <UserAvatar user={task.assignee} size="sm" />
                        <span className="text-xs font-medium theme-text-secondary">{task.assignee.fullName}</span>
                      </div>
                    ) : (
                      <span className="text-xs italic theme-text-muted">Unassigned</span>
                    )}

                    {task.hasFiles && (
                      <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/50 px-2 py-1 rounded-lg text-xs font-medium">
                        <Paperclip className="h-3 w-3" />
                        <span>Attached</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-start md:self-center pt-4 md:pt-0 border-t md:border-t-0 theme-border-light w-full md:w-auto justify-end">
                  {task.status === 'TO_DO' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleStatusAction(task, 'start'); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/50 hover:bg-purple-100 dark:hover:bg-purple-800/60 transition-colors"
                    >
                      <Play className="h-4 w-4" />
                      <span className="hidden sm:inline">Start</span>
                    </button>
                  )}

                  {task.status === 'IN_PROGRESS' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleStatusAction(task, 'complete'); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/50 hover:bg-green-100 dark:hover:bg-green-800/60 transition-colors"
                    >
                      <CheckCircle className="h-4 w-4" />
                      <span className="hidden sm:inline">Completed</span>
                    </button>
                  )}

                  {task.status === 'COMPLETED' && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleStatusAction(task, 'reopen'); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/50 hover:bg-yellow-100 dark:hover:bg-yellow-800/60 transition-colors"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span className="hidden sm:inline">Reopen</span>
                    </button>
                  )}

                  <button
                    onClick={(e) => { e.stopPropagation(); handleStatusAction(task, 'delete'); }}
                    className="p-2 theme-text-muted hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50 rounded-lg transition-colors"
                    title="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
