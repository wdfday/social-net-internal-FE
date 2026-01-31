import React, { useState } from 'react';
import { useNavigationActions } from '../../../shared';
import type { TaskResponse } from '../types';

interface TaskCardProps {
  task: TaskResponse;
  onUpdate?: (task: TaskResponse) => void;
  onDelete?: (taskId: string) => void;
  showProject?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
}) => {
  const { handleTaskClick } = useNavigationActions();
  const [loading, setLoading] = useState(false);

  const handleClickDetail = () => {
    handleTaskClick(task.id);
  };

  return (
    <div className="theme-card-hover p-4 cursor-pointer relative group" onClick={handleClickDetail}>
      {/* Title */}
      <h3 className="text-lg font-medium theme-text-primary mb-2 group-hover:theme-text-purple transition-colors">
        {task.title}
      </h3>

      {/* Description */}
      {task.description && (
        <p className="theme-text-tertiary text-sm line-clamp-3">{task.description}</p>
      )}

      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 bg-white dark:bg-gray-800 bg-opacity-75 dark:bg-opacity-75 flex items-center justify-center rounded-lg">
          <div className="theme-spinner w-6 h-6"></div>
        </div>
      )}
    </div>
  );
};

