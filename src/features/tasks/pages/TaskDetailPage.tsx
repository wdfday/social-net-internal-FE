import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTaskStore } from '../stores';
import { useNavigationActions } from '../../../shared';
import { TaskDetail } from '../components';
import { ArrowLeft } from 'lucide-react';
import {ErrorDisplay, Loading} from "../../../shared";

export const TaskDetailPage: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const { navigate } = useNavigationActions();
  const { currentTask, isLoading, error, setCurrentTask, fetchTaskById } = useTaskStore();

  useEffect(() => {
    const id = taskId?.trim();
    if (!id || id === 'NaN') return;
    fetchTaskById(id);
  }, [fetchTaskById, taskId]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Loading
              text="Loading information..."
              size="lg"
          />
      </div>
    );
  }

  if (error || !currentTask) {
    return (
        <div className="max-w-6xl mx-auto p-6">
          <ErrorDisplay
              title="Task not found"
              error={error || "Task does not exist or you don't have permission"}
              onRetry={() => window.location.reload()}
              showRetry={true}
              variant="card"
          />
          <div className="text-center mt-6">
            <button
                onClick={() => navigate('/tasks')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Quay lại danh sách task
            </button>
          </div>
        </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/tasks')}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
        >
          <ArrowLeft className="w-5 h-5 mr-1" />
          Quay lại danh sách task
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Chi tiết Task</h1>
      </div>

      {/* Task Detail Component */}
      <TaskDetail taskId={currentTask.id} />
    </div>
  );
};

