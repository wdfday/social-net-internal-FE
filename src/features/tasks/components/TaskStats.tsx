import React from 'react';
import { BarChart3, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

interface TaskStatsProps {
  stats: {
    total: number;
    inProgress: number;
    completed: number;
    toDo: number;
  };
}

export const TaskStats: React.FC<TaskStatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 cursor-pointer border border-gray-200 dark:border-gray-600">
        <div className="flex items-center">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md gradient-primary">
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">Total Tasks</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 cursor-pointer border border-gray-200 dark:border-gray-600">
        <div className="flex items-center">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-br from-yellow-400 to-orange-500">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">In Progress</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.inProgress}</p>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 cursor-pointer border border-gray-200 dark:border-gray-600">
        <div className="flex items-center">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-br from-green-400 to-green-600">
            <CheckCircle className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">Completed</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.completed}</p>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 cursor-pointer border border-gray-200 dark:border-gray-600">
        <div className="flex items-center">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md bg-gradient-to-br from-red-400 to-red-600">
            <AlertTriangle className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-1">Not Started</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.toDo}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
