import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building,
  Calendar,
  Users,
  MoreVertical,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import {
  getProjectStatusColor,
  getProjectStatusText,
  getProjectPriorityColor,
  getProjectPriorityText,
  formatDate
} from '../../../shared';
import type { ProjectResponse } from '../types';

interface ProjectCardProps {
  project: ProjectResponse;
  viewMode: 'grid' | 'list';
  onEdit: (project: ProjectResponse) => void;
  onDelete: (project: ProjectResponse) => void;
  showActions: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  viewMode,
  onEdit,
  onDelete,
  showActions
}) => {
  const [showDropdown, setShowDropdown] = useState(false);

  const handleEdit = () => {
    onEdit(project);
    setShowDropdown(false);
  };

  const handleDelete = () => {
    onDelete(project);
    setShowDropdown(false);
  };

  const CardWrapper = viewMode === 'list' ? 'div' : 'div';

  // Grid View Styles
  if (viewMode === 'grid') {
    return (
      <CardWrapper className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden flex flex-col h-full">
        {/* Decorative Gradient Top */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        <div className="p-6 flex flex-col flex-grow">
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform duration-300">
              <Building className="w-6 h-6" />
            </div>

            {showActions && (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-full transition-colors"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>
                {showDropdown && (
                  <>
                    <div className="absolute right-0 top-10 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl py-2 z-20 min-w-[160px] animate-in fade-in zoom-in-95 duration-200">
                      <Link
                        to={`/project/${project.id}`}
                        className="flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 w-full text-left transition-colors"
                        onClick={() => setShowDropdown(false)}
                      >
                        <Eye className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        <span>View details</span>
                      </Link>
                      <button
                        onClick={handleEdit}
                        className="flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 w-full text-left transition-colors"
                      >
                        <Edit className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                        <span>Edit</span>
                      </button>
                      <div className="h-px bg-gray-100 dark:bg-gray-700 my-1"></div>
                      <button
                        onClick={handleDelete}
                        className="flex items-center space-x-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 w-full text-left transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete Project</span>
                      </button>
                    </div>
                    <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                  </>
                )}
              </div>
            )}
          </div>

          <Link to={`/project/${project.id}`} className="block mb-2">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
              {project.name}
            </h3>
          </Link>

          {project.description && (
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">
              {project.description}
            </p>
          )}

          <div className="flex items-center gap-2 mb-4">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${getProjectStatusColor(project.status)} bg-opacity-10`}>
              {getProjectStatusText(project.status)}
            </span>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${getProjectPriorityColor(project.priority)} bg-opacity-10`}>
              {getProjectPriorityText(project.priority)}
            </span>
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-auto">
            <div className="flex items-center space-x-4">
              {project.startDate && (
                <div className="flex items-center space-x-1.5" title="Start date">
                  <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                  <span>{formatDate(project.startDate)}</span>
                </div>
              )}
              <div className="flex items-center space-x-1.5" title="Members">
                <Users className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                <span>0</span>
              </div>
            </div>
          </div>
        </div>
      </CardWrapper>
    );
  }

  // List View Styles
  return (
    <CardWrapper className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-all duration-200 flex items-center gap-4">
      <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
        <Building className="w-6 h-6" />
      </div>

      <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-4">
          <Link to={`/project/${project.id}`} className="block">
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
              {project.name}
            </h3>
            {project.description && (
              <p className="text-gray-500 dark:text-gray-400 text-sm truncate mt-0.5">
                {project.description}
              </p>
            )}
          </Link>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getProjectStatusColor(project.status)}`}>
            {getProjectStatusText(project.status)}
          </span>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getProjectPriorityColor(project.priority)}`}>
            {getProjectPriorityText(project.priority)}
          </span>
        </div>

        <div className="md:col-span-3 flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          {project.startDate && (
            <div className="flex items-center space-x-1.5">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(project.startDate)}</span>
            </div>
          )}
        </div>

        <div className="md:col-span-2 flex justify-end">
          {showActions && (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
              {showDropdown && (
                <>
                  <div className="absolute right-0 top-10 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl py-2 z-20 min-w-[160px]">
                    <Link
                      to={`/project/${project.id}`}
                      className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 w-full text-left"
                      onClick={() => setShowDropdown(false)}
                    >
                      <Eye className="w-4 h-4" />
                      <span>View details</span>
                    </Link>
                    <button
                      onClick={handleEdit}
                      className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 w-full text-left"
                    >
                      <Edit className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={handleDelete}
                      className="flex items-center space-x-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 w-full text-left"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                  <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </CardWrapper>
  );
};
