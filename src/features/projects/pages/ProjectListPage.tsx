import React, { useState, useEffect } from 'react';

import { useAuthorization } from '../../../shared';
import { useProjectStoreEnhanced } from '../stores/project-store-enhanced';
import { ToastContainer, Pagination } from '../../../shared';
import type { ToastProps } from '../../../shared';
import { ProjectCreateModal, ProjectEditModal, ProjectCard } from '../components';
import type { ProjectResponse } from '../types';
import {
  Plus,
  Search,
  Filter,
  Building,
  Grid3X3,
  List,
  SortAsc,
  SortDesc,
  RefreshCw
} from 'lucide-react';


export const ProjectListPage: React.FC = () => {
  const { isGlobalManager } = useAuthorization();
  const {
    projects,
    pagination,
    filters,
    isLoading,
    error,
    fetchAllProjects,
    fetchMyProjects,
    updateFilters,
    resetFilters,
    createProject,
    updateProject,
    deleteProject,
    clearError
  } = useProjectStoreEnhanced();

  // UI States
  const [toasts, setToasts] = useState<ToastProps[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectResponse | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'createdAt' | 'startDate' | 'status' | 'priority'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedProject, setSelectedProject] = useState<ProjectResponse | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Load data on mount
  useEffect(() => {
    loadProjects();
  }, [filters.page, filters.size]);

  const loadProjects = async () => {
    // If user is global manager, fetch all projects; otherwise fetch only their projects
    if (isGlobalManager()) {
      await fetchAllProjects(filters.page, filters.size);
    } else {
      await fetchMyProjects();
    }
  };

  const addToast = (message: string, type: ToastProps['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // CRUD Handlers
  const handleCreateSuccess = () => {
    addToast('Project created successfully!', 'success');
    setShowCreateModal(false);
    loadProjects();
  };

  const handleCreateError = (message: string) => {
    addToast(message, 'error');
  };

  const handleEditProject = (project: ProjectResponse) => {
    setEditingProject(project);
  };

  const handleUpdateSuccess = async () => {
    if (editingProject) {
      addToast('Project updated successfully!', 'success');
      setEditingProject(null);
      loadProjects();
    }
  };

  const handleUpdateError = (message: string) => {
    addToast(message, 'error');
  };

  const handleDeleteProject = (project: ProjectResponse) => {
    setSelectedProject(project);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (selectedProject) {
      const success = await deleteProject(selectedProject.id);
      if (success) {
        addToast('Project deleted successfully!', 'success');
        loadProjects();
      } else {
        addToast('Unable to delete project. Please try again.', 'error');
      }
      setShowDeleteConfirm(false);
      setSelectedProject(null);
    }
  };

  // Filter and Sort Handlers
  const handleSearchChange = (value: string) => {
    updateFilters({ searchTerm: value, page: 0 });
  };

  const handleStatusFilterChange = (value: string) => {
    updateFilters({ statusFilter: value, page: 0 });
  };

  const handlePriorityFilterChange = (value: string) => {
    updateFilters({ priorityFilter: value, page: 0 });
  };

  const handlePageChange = (page: number) => {
    updateFilters({ page });
  };

  const handlePageSizeChange = (size: number) => {
    updateFilters({ size, page: 0 });
  };

  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const clearAllFilters = () => {
    resetFilters();
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  // Filter projects based on search and filters
  const filteredProjects = projects.filter(project => {
    const matchesSearch = !filters.searchTerm ||
      project.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      (project.description && project.description.toLowerCase().includes(filters.searchTerm.toLowerCase()));

    const matchesStatus = filters.statusFilter === 'all' || project.status === filters.statusFilter;
    const matchesPriority = filters.priorityFilter === 'all' || project.priority === filters.priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Sort projects
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    let aValue: string | number = '';
    let bValue: string | number = '';

    switch (sortBy) {
      case 'name':
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      case 'createdAt':
        aValue = new Date(a.createdAt).getTime();
        bValue = new Date(b.createdAt).getTime();
        break;
      case 'startDate':
        aValue = a.startDate ? new Date(a.startDate).getTime() : 0;
        bValue = b.startDate ? new Date(b.startDate).getTime() : 0;
        break;
      case 'status':
        aValue = a.status;
        bValue = b.status;
        break;
      case 'priority':
        const priorityOrder = { 'LOW': 1, 'MEDIUM': 2, 'HIGH': 3, 'URGENT': 4 };
        aValue = priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
        bValue = priorityOrder[b.priority as keyof typeof priorityOrder] || 0;
        break;
    }

    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  const hasActiveFilters = filters.searchTerm || filters.statusFilter !== 'all' || filters.priorityFilter !== 'all';

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="max-w-full mx-auto p-4">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
            <p className="text-red-800 dark:text-red-300 mb-4">{error}</p>
            <div className="space-x-3">
              <button
                onClick={() => {
                  clearError();
                  loadProjects();
                }}
                className="btn-gradient text-white px-4 py-2 rounded-lg transition-colors"
              >
                Thử lại
              </button>
              <button
                onClick={clearError}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
              <Building className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Project Management</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {pagination.totalElements} projects
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Refresh Button */}
            <button
              onClick={loadProjects}
              className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-colors border border-gray-200"
              title="Refresh"
              disabled={isLoading}
            >
              <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            {/* View Mode Toggle */}
            <div className="flex items-center space-x-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 px-4 py-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid'
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                  }`}
                title="Grid view"
              >
                <Grid3X3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list'
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                  }`}
                title="List view"
              >
                <List className="w-5 h-5" />
              </button>
            </div>

            {/* Create Project Button */}
            {isGlobalManager() && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all duration-200 flex items-center gap-2 font-medium shadow-sm hover:shadow-md whitespace-nowrap"
              >
                <Plus className="w-5 h-5" />
                <span>Create project mới</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search projects..."
              value={filters.searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 text-sm border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent focus:bg-white dark:focus:bg-gray-800 transition-all"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            <select
              value={filters.statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-gray-50 focus:bg-white cursor-pointer transition-all"
            >
              <option value="all">All Status</option>
              <option value="NOT_STARTED">Not started</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="ON_HOLD">Pause</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Hủy bỏ</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            <select
              value={filters.priorityFilter}
              onChange={(e) => handlePriorityFilterChange(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-gray-50 focus:bg-white cursor-pointer transition-all"
            >
              <option value="all">All Priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">Cao</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>

        {/* Sort Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-gray-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Sắp xếp theo:</span>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { field: 'name', label: 'Name' },
                { field: 'createdAt', label: 'Created date' },
                { field: 'startDate', label: 'Start date' },
                { field: 'status', label: 'Status' },
                { field: 'priority', label: 'Priority' }
              ].map(({ field, label }) => (
                <button
                  key={field}
                  onClick={() => handleSort(field as typeof sortBy)}
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${sortBy === field
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                >
                  <span>{label}</span>
                  {sortBy === field && (
                    sortOrder === 'asc' ? <SortAsc className="w-3 h-3" /> : <SortDesc className="w-3 h-3" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4">
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-sm text-primary-600 hover:text-primary-800 font-medium transition-colors whitespace-nowrap"
              >
                Delete bộ lọc
              </button>
            )}
            <div className="text-sm text-gray-600 dark:text-gray-400 font-medium whitespace-nowrap">
              {sortedProjects.length} results
            </div>
          </div>
        </div>
      </div>

      {/* Projects List */}
      {
        isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600"></div>
          </div>
        ) : sortedProjects.length > 0 ? (
          <>
            <div className={`${viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6'
              : 'space-y-3 sm:space-y-4 mb-6'
              }`}>
              {sortedProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  viewMode={viewMode}
                  onEdit={handleEditProject}
                  onDelete={handleDeleteProject}
                  showActions={isGlobalManager()}
                />
              ))}
            </div>

            {/* Pagination */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                totalElements={pagination.totalElements}
                pageSize={pagination.size}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
              />
            </div>
          </>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 sm:p-12 text-center">
            <Building className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {hasActiveFilters ? 'Project not found' : 'No projects yet'}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
              {hasActiveFilters
                ? 'No projects match the current filters. Try adjusting them.'
                : 'Get started by creating your first project.'}
            </p>
            {hasActiveFilters ? (
              <button
                onClick={clearAllFilters}
                className="btn-gradient text-white px-6 py-2.5 rounded-lg transition-all font-medium"
              >
                Delete bộ lọc
              </button>
            ) : isGlobalManager() && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-gradient text-white px-6 py-2.5 rounded-lg transition-all font-medium flex items-center space-x-2 mx-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Create project đầu tiên</span>
              </button>
            )}
          </div>
        )
      }

      {/* Create Project Modal */}
      <ProjectCreateModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleCreateSuccess}
        onError={handleCreateError}
      />

      {/* Edit Project Modal */}
      {
        editingProject && (
          <ProjectEditModal
            project={editingProject}
            isOpen={!!editingProject}
            onClose={() => setEditingProject(null)}
            onSuccess={handleUpdateSuccess}
            onError={handleUpdateError}
          />
        )
      }

      {/* Delete Confirmation Modal */}
      {
        showDeleteConfirm && selectedProject && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Delete Project</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Are you sure you want to delete the project "<strong>{selectedProject.name}</strong>"?
                Hành động này không thể hoàn tác.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* Toast Container */}
      <ToastContainer
        toasts={toasts}
        onRemoveToast={removeToast}
        position="top-right"
      />
    </div >
  );
};


