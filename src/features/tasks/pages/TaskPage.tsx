import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useTaskStore } from '../stores';
import { useProfileStore } from '../../profile';
import { ToastContainer, EmptyState, Loading, useNavigationActions } from '../../../shared';
import type { TaskResponse } from '../types';
import type { ToastProps } from '../../../shared';
import { Plus, FileText, BarChart3, Clock, CheckCircle, AlertTriangle, Play, RotateCcw, Trash2, Calendar, Paperclip } from 'lucide-react';
import { TaskCreateForm, TaskStats, TaskTabs, TaskList } from '../components';
import { taskService } from '../services';
import {getTaskStatusColor, getTaskStatusText, getTaskPriorityColor, getTaskPriorityText, formatDate} from '../../../shared';

export const TaskPage: React.FC = React.memo(() => {
  const currentUser = useProfileStore((s) => s.user);
  const { handleTaskClick } = useNavigationActions();
  const { 
    myAssignedTasks, 
    myCreatedTasks, 
    isLoading,
    fetchMyTasks,
    updateTaskInList,
    removeTask
  } = useTaskStore();
  
  const [activeTab, setActiveTab] = useState<'all' | 'my-tasks' | 'assigned'>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const addToast = (message: string, type: ToastProps['type'] = 'info') => {
    const id = Date.now().toString();
    const newToast: ToastProps = { id, message, type };
    setToasts(prev => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const fetchTasks = useCallback(async () => {
    try {
      await fetchMyTasks();
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
      addToast('Có lỗi xảy ra khi tải danh sách task', 'error');
    }
  }, [fetchMyTasks]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Memoized current tasks based on active tab - BE chỉ có GET /api/task/tasks (myAssigned + myCreated)
  const currentTasks = useMemo(() => {
    const assigned = myAssignedTasks ?? [];
    const created = myCreatedTasks ?? [];
    switch (activeTab) {
      case 'my-tasks':
        return assigned;
      case 'assigned':
        return created;
      default: {
        const byId = new Map<string, TaskResponse>();
        assigned.forEach(t => byId.set(t.id, t));
        created.forEach(t => byId.set(t.id, t));
        return Array.from(byId.values());
      }
    }
  }, [activeTab, myAssignedTasks, myCreatedTasks]);

  // Memoized task statistics - chỉ tính lại khi currentTasks thay đổi
  const stats = useMemo(() => {
    return {
      total: currentTasks.length,
      inProgress: currentTasks.filter(t => t.status === 'IN_PROGRESS').length,
      completed: currentTasks.filter(t => t.status === 'COMPLETED').length,
      toDo: currentTasks.filter(t => t.status === 'TO_DO').length
    };
  }, [currentTasks]);

  // Memoized sorted tasks - sắp xếp theo priority và due date
  const sortedTasks = useMemo(() => {
    return [...currentTasks].sort((a, b) => {
      // Priority order: HIGH -> MEDIUM -> LOW với fallback cho các giá trị khác
      const priorityOrder: Record<string, number> = { 
        'CRITICAL': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 
      };
      const priorityDiff = (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
      
      if (priorityDiff !== 0) return priorityDiff;
      
      // Nếu priority giống nhau, sắp xếp theo due date (task sắp hết hạn lên trước)
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      
      // Cuối cùng sắp xếp theo created date (mới nhất lên trước)
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [currentTasks]);

  const handleTaskUpdate = useCallback((updatedTask: TaskResponse) => {
    updateTaskInList(updatedTask);
    addToast('Cập nhật task thành công!', 'success');
  }, [updateTaskInList]);

  const handleTaskDelete = useCallback((taskId: string) => {
    removeTask(taskId);
    addToast('Xóa task thành công!', 'success');
  }, [removeTask]);

  const handleTaskCreated = useCallback(async (newTask: TaskResponse) => {
    console.log(newTask);
    // The store's createTask method will automatically add to the appropriate lists
    addToast('Tạo task thành công!', 'success');
    // Refresh the current view
    await fetchTasks();
  }, [fetchTasks]);

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-full mx-auto p-4">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center shadow-md"
                 style={{
                   background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)'
                 }}>
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Quản lý công việc
              </h1>
              <p className="text-sm text-gray-600">Theo dõi và quản lý các task của dự án</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-md border border-white/20 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 mb-1">Tổng số task</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
            
                      <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-md border border-white/20 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 mb-1">Chưa bắt đầu</p>
                <p className="text-2xl font-bold text-gray-700">{stats.toDo}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg flex items-center justify-center shadow-md">
                <FileText className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-md border border-white/20 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 mb-1">Đang thực hiện</p>
                <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                <Clock className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-md border border-white/20 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600 mb-1">Hoàn thành</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
          </div>

        {/* Tabs and Actions */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex space-x-1 bg-white/60 backdrop-blur-sm rounded-xl p-1 shadow-md border border-white/20">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeTab === 'all'
                  ? 'text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
              style={activeTab === 'all' ? {
                background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)'
              } : {}}
            >
              Tất cả
            </button>
            <button
              onClick={() => setActiveTab('my-tasks')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeTab === 'my-tasks'
                  ? 'text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
              style={activeTab === 'my-tasks' ? {
                background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)'
              } : {}}
            >
              Task của tôi
            </button>
            <button
              onClick={() => setActiveTab('assigned')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeTab === 'assigned'
                  ? 'text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
              style={activeTab === 'assigned' ? {
                background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)'
              } : {}}
            >
              Task tôi giao
            </button>
          </div>
          
          <button 
            onClick={() => setShowCreateForm(true)}
            className="text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-300 flex items-center space-x-2 font-medium"
            style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)'
            }}
          >
            <Plus className="w-4 h-4" />
            <span>Tạo task mới</span>
          </button>
        </div>



        {/* Task List */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200/50 bg-gradient-to-r from-gray-50/50 to-white/50">
            <h2 className="text-lg font-bold text-gray-900">
              {activeTab === 'all' && 'Tất cả task'}
              {activeTab === 'my-tasks' && 'Task của tôi'}
              {activeTab === 'assigned' && 'Task tôi giao'}
              <span className="ml-2 text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {currentTasks.length} task
              </span>
            </h2>
          </div>
          
            {isLoading ? (
              <div className="p-16">
                <Loading 
                  text="Đang tải danh sách task..." 
                  size="lg"
                />
              </div>
            ) : currentTasks.length === 0 ? (
              <div className="p-16">
                <EmptyState
                  icon="document"
                  title="Không có task nào"
                  description="Chưa có task nào thuộc danh mục này."
                  actionText="Tạo task đầu tiên"
                  onAction={() => setShowCreateForm(true)}
                  size="lg"
                />
              </div>
            ) : (
              /* Tasks List */
              <div className="divide-y divide-gray-100">
                {/* Table Header */}
                            <div className="px-6 py-3 bg-gradient-to-r from-gray-50/80 to-blue-50/50 border-b border-gray-200/50">
              <div className="grid grid-cols-12 gap-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                <div className="col-span-4">Task</div>
                <div className="col-span-2">Người được giao</div>
                <div className="col-span-2">Hạn hoàn thành</div>
                <div className="col-span-1">Độ ưu tiên</div>
                <div className="col-span-1">Trạng thái</div>
                <div className="col-span-2 text-center">Thao tác</div>
              </div>
            </div>

              {/* Table Body */}
              {sortedTasks.map((task) => {
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED';
                const canModify = currentUser?.id === task.assigner?.id || currentUser?.id === task.assignee?.id;

                return (
                  <div
                      key={task.id} 
                      className="hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/30 transition-all duration-300 cursor-pointer group border-l-4 border-transparent hover:border-blue-400 hover:shadow-sm"
                      onClick={() => handleTaskClick(task.id)}
                      >
                    <div className="px-6 py-4 grid grid-cols-12 gap-3 items-center">
                      {/* Task Info */}
                      <div className="col-span-4">
                        <div className="space-y-1">
                          <h3 className="text-sm font-medium text-gray-900 truncate" title={task.title}>
                            {task.title}
                          </h3>
                          {task.description && (
                            <p className="text-xs text-gray-500 truncate" title={task.description}>
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center space-x-2">
                            {task.targetType === 'PROJECT' && (
                              <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                Project #{task.targetId}
                              </span>
                            )}
                            {task.hasFiles && (
                              <span className="inline-flex items-center text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded" title={`Có ${task.files?.length || 0} file đính kèm`}>
                                <Paperclip className="w-3 h-3 mr-1" />
                                {task.files?.length ? `${task.files.length} files` : 'Files'}
                              </span>
                            )}
                            {isOverdue && (
                              <span className="inline-flex items-center text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Quá hạn
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Assignee */}
                      <div className="col-span-2">
                        {task.assignee && task.assignee.id ? (
                          <div className="flex items-center space-x-2">
                            <UserAvatar 
                              user={task.assignee}
                              size="sm"
                              clickable={true}
                            />
                            <UserName 
                              user={task.assignee}
                              size="sm"
                              clickable={true}
                            />
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">Chưa phân công</span>
                        )}
                      </div>

                      {/* Due Date */}
                      <div className="col-span-2">
                        <div className={`inline-flex items-center text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                          <Calendar className="w-4 h-4 mr-2" />
                          {formatDate(task.dueDate)}
                        </div>
                      </div>

                      {/* Priority */}
                      <div className="col-span-1">
                        <div className={`inline-flex items-center text-sm font-medium ${getTaskPriorityColor(task.priority || '')}`}>
                          <AlertTriangle className="w-4 h-4 mr-1" />
                          {getTaskPriorityText(task.priority || '')}
                        </div>
                      </div>

                      {/* Status */}
                      <div className="col-span-1">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTaskStatusColor(task.status)}`}>
                          {getTaskStatusText(task.status)}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="col-span-2 text-center">
                        {canModify && (
                          <div className="flex items-center justify-center space-x-1">
                            {task.status !== 'COMPLETED' && (
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  try {
                                    const response = await taskService.updateTaskStatus(task.id, 'COMPLETED');
                                    if (response.code === 200 && response.data) {
                                      handleTaskUpdate(response.data);
                                    }
                                  } catch (error) {
                                    console.error('Failed to update task status:', error);
                                  }
                                }}
                                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-2 rounded-lg text-xs hover:shadow-lg transition-all duration-300 transform hover:scale-105 font-semibold"
                                title="Hoàn thành"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                            )}
                            {task.status === 'TO_DO' && (
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  try {
                                    const response = await taskService.updateTaskStatus(task.id, 'IN_PROGRESS');
                                    if (response.code === 200 && response.data) {
                                      handleTaskUpdate(response.data);
                                    }
                                  } catch (error) {
                                    console.error('Failed to update task status:', error);
                                  }
                                }}
                                className="text-white px-3 py-2 rounded-lg text-xs hover:shadow-lg transition-all duration-300 transform hover:scale-105 font-semibold"
                                style={{
                                  background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)'
                                }}
                                title="Bắt đầu"
                              >
                                <Play className="w-4 h-4" />
                              </button>
                            )}
                            {task.status === 'COMPLETED' && (
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  try {
                                    const response = await taskService.updateTaskStatus(task.id, 'IN_PROGRESS');
                                    if (response.code === 200 && response.data) {
                                      handleTaskUpdate(response.data);
                                    }
                                  } catch (error) {
                                    console.error('Failed to update task status:', error);
                                  }
                                }}
                                className="text-white px-3 py-2 rounded-lg text-xs hover:shadow-lg transition-all duration-300 transform hover:scale-105 font-semibold"
                                style={{
                                  background: 'linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)'
                                }}
                                title="Mở lại"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (!confirm('Bạn có chắc chắn muốn xóa task này?')) return;
                                try {
                                  const response = await taskService.deleteTask(task.id);
                                  if (response.code === 200) {
                                    handleTaskDelete(task.id);
                                  }
                                } catch (error) {
                                  console.error('Failed to delete task:', error);
                                }
                              }}
                              className="bg-gradient-to-r from-red-500 to-pink-600 text-white px-3 py-2 rounded-lg text-xs hover:shadow-lg transition-all duration-300 transform hover:scale-105 font-semibold"
                              title="Xóa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Create Task Form */}
      {showCreateForm && (
        <TaskCreateForm
          onClose={() => setShowCreateForm(false)}
          onTaskCreated={handleTaskCreated}
        />
      )}

      {/* Toast Container */}
      <ToastContainer 
        toasts={toasts}
        onRemoveToast={removeToast}
        position="top-right"
      />
    </>
  );
});

