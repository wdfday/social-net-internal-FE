import React, { useState, useEffect, useMemo } from 'react';
import {
  useNavigationActions,
  getProjectStatusText,
  formatDate,
  getStatusText,
  getPriorityColor,
  getPriorityText,
  ToastContainer
} from '../../../shared';
import { useProjectStore } from '../../projects';
import { useTaskStore } from '../../tasks';
import type { ProjectResponse } from '../../projects';
import type { ToastProps } from '../../../shared';
import { Users, LayoutGrid, Plus, CalendarCheck, Clock, CheckCircle } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const {
    handleCreateProject,
    handleCreateTask,
    handleViewAllProjects,
    handleProjectClick
  } = useNavigationActions();
  
  const { myProjects, fetchMyProjects } = useProjectStore();
  const { myAssignedTasks, fetchMyTasks } = useTaskStore();
  
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const addToast = (message: string, type: ToastProps['type'] = 'info') => {
    const id = Date.now().toString();
    const newToast: ToastProps = { id, message, type };
    setToasts(prev => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  useEffect(() => {
    fetchMyProjects();
    fetchMyTasks();
  }, [fetchMyProjects, fetchMyTasks]);

  // Memoized recent projects
  const recentProjects = useMemo(() => {
    return myProjects.slice(0, 6).map((project: ProjectResponse) => ({
      id: project.id,
      name: project.name,
      status: getProjectStatusText(project.status),
      dueDate: project.endDate ? formatDate(project.endDate) : 'Chưa xác định',
      members: 0,
      priority: project.priority || 'MEDIUM'
    }));
  }, [myProjects]);

  // Memoized recent tasks
  const recentTasks = useMemo(() => {
    return myAssignedTasks.slice(0, 8).map(task => ({
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? formatDate(task.dueDate) : 'Chưa xác định',
      targetType: task.targetType,
      targetId: task.targetId
    }));
  }, [myAssignedTasks]);

  const completedTasks = useMemo(() => {
    return myAssignedTasks.filter(task => task.status === 'COMPLETED').length;
  }, [myAssignedTasks]);

  const pendingTasks = useMemo(() => {
    return myAssignedTasks.filter(task => task.status === 'TO_DO' || task.status === 'IN_PROGRESS').length;
  }, [myAssignedTasks]);

  return (
    <>
      {/* Toast Notification */}
      <ToastContainer 
        toasts={toasts}
        onRemoveToast={removeToast}
        position="top-right"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">
              Tổng quan về các dự án và nhiệm vụ của bạn.
            </p>
          </div>
          
          {/* Quick Actions */}
          <div className="flex items-center space-x-3">
            <button 
              onClick={handleCreateProject}
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-5 h-5 mr-2" />
              Dự án mới
            </button>
            <button 
              onClick={handleCreateTask}
              className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <CalendarCheck className="w-5 h-5 mr-2" />
              Nhiệm vụ mới
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tổng dự án</p>
                <p className="text-3xl font-bold text-gray-900">{myProjects.length}</p>
              </div>
              <LayoutGrid className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Nhiệm vụ đang làm</p>
                <p className="text-3xl font-bold text-gray-900">{pendingTasks}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Nhiệm vụ hoàn thành</p>
                <p className="text-3xl font-bold text-gray-900">{completedTasks}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Tổng nhiệm vụ</p>
                <p className="text-3xl font-bold text-gray-900">{myAssignedTasks.length}</p>
              </div>
              <CalendarCheck className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Projects */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Dự án của tôi</h2>
              <button 
                onClick={handleViewAllProjects}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium transition-colors duration-200"
              >
                Xem tất cả
              </button>
            </div>
            
            {recentProjects.length > 0 ? (
              <div className="space-y-4">
                {recentProjects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => handleProjectClick(project.id)}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-gray-900">{project.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(project.priority, 'project')}`}>
                        {getPriorityText(project.priority, 'project')}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{project.status}</span>
                      <span className="text-sm text-gray-500">Hạn: {project.dueDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <LayoutGrid className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium mb-2">Chưa có dự án nào</p>
                <p className="mb-4">Bắt đầu bằng cách tạo dự án đầu tiên của bạn</p>
                <button 
                  onClick={handleCreateProject}
                  className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Tạo dự án mới
                </button>
              </div>
            )}
          </div>

          {/* Recent Tasks */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Nhiệm vụ của tôi</h2>
              <button className="text-primary-600 hover:text-primary-700 text-sm font-medium transition-colors duration-200">
                Xem tất cả
              </button>
            </div>
            
            {recentTasks.length > 0 ? (
              <div className="space-y-4">
                {recentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{task.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority, 'task')}`}>
                        {getPriorityText(task.priority, 'task')}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        task.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                        task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {getStatusText(task.status, 'task')}
                      </span>
                      <span className="text-sm text-gray-500">Hạn: {task.dueDate}</span>
                    </div>
                    
                                         <p className="text-sm text-gray-600">
                       {task.targetType === 'PROJECT' ? `Dự án ID: ${task.targetId}` : 
                        task.targetType === 'DEPARTMENT' ? `Phòng ban ID: ${task.targetId}` : 
                        'Nhiệm vụ cá nhân'}
                     </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <CalendarCheck className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium mb-2">Chưa có nhiệm vụ nào</p>
                <p className="mb-4">Bắt đầu bằng cách tạo nhiệm vụ đầu tiên của bạn</p>
                <button 
                  onClick={handleCreateTask}
                  className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Tạo nhiệm vụ mới
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
};