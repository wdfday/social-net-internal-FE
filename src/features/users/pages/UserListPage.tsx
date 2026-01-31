/**
 * User List Page
 * Manages the user list with improved UI and architecture
 */

import React, { useState, useEffect } from 'react';
import {
  useNavigationActions,
  useAuthorization,
  Loading,
  ErrorDisplay,
  ToastContainer,
  getErrorMessage,
} from '../../../shared';
import { useProfileStore } from '../../profile';
import { userService } from '../services';
import { UserStats, UserTable, UserCreateModal, UserPositionModal } from '../components';
import type { ToastProps } from '../../../shared';
import type { UserResponse, UserCreateRequest } from '../types';
import { Plus, Search, Users } from 'lucide-react';

interface UserFormData {
  email: string;
  fullName: string;
  phoneNumber: string;
  position: string;
  dateOfBirth: string;
  gender: string;
}

export const UserListPage: React.FC = () => {
  const { handleProfileClick } = useNavigationActions();
  const { user: currentUser } = useProfileStore();
  const { canManageUser, canCreateUser } = useAuthorization();

  // Data states
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showChangePositionModal, setShowChangePositionModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);

  // Form states
  const [formData, setFormData] = useState<UserFormData>({
    email: '',
    fullName: '',
    phoneNumber: '',
    position: '',
    dateOfBirth: '',
    gender: ''
  });
  const [newPosition, setNewPosition] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Toast states
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  // Load data on mount
  useEffect(() => {
    loadInitialData();
  }, []);

  // Toast management
  const addToast = (message: string, type: ToastProps['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // Data loading
  const loadInitialData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const usersResponse = await userService.getAllUsers();

      // Process users with pagination response
      if (usersResponse && usersResponse.code === 200 && usersResponse.data) {
        // Handle paginated response structure
        const pageData = usersResponse.data;
        if (pageData.content && Array.isArray(pageData.content)) {
          setUsers(pageData.content);
        } else {
          setUsers([]);
          setError('Invalid personnel data.');
        }
      } else {
        setUsers([]);
        setError(usersResponse?.message || 'Unable to load personnel list.');
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
      setUsers([]);
      setError('Unable to load data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // User actions
  const handleViewProfile = (userId: string) => {
    if (userId === currentUser?.id) {
      handleProfileClick();
    } else {
      handleProfileClick(userId);
    }
  };

  const handleCreateUser = async () => {
    if (!formData.email.trim() || !formData.fullName.trim()) {
      addToast('Please enter email and full name', 'warning');
      return;
    }

    try {
      setIsSubmitting(true);

      const request: UserCreateRequest = {
        email: formData.email.trim(),
        fullName: formData.fullName.trim(),
        phoneNumber: formData.phoneNumber.trim() || undefined,
        position: formData.position.trim() || undefined,
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: formData.gender || undefined
      };

      const response = await userService.createUser(request);

      if (response && (response.code === 200 || response.code === 201)) {
        addToast('Member created successfully!', 'success');
        setShowCreateModal(false);
        resetForm();
        await loadInitialData();
      } else {
        addToast(response?.message || 'Failed to create member', 'error');
      }
    } catch (err) {
      console.error('Failed to create user:', err);
      addToast('Unable to create member. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChangePosition = (user: UserResponse) => {
    setSelectedUser(user);
    setNewPosition(user.position || '');
    setShowChangePositionModal(true);
  };

  const handleChangePosition = async () => {
    if (!selectedUser) return;

    const currentPosition = selectedUser.position || '';
    if (currentPosition === newPosition.trim()) {
      addToast('The position entered is the same as the current one', 'warning');
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await userService.updateUserPosition(selectedUser.id as any, newPosition.trim());

      if (response && response.code === 200 && response.data) {
        addToast('Position changed successfully!', 'success');
        setShowChangePositionModal(false);
        setSelectedUser(null);
        setNewPosition('');
        await loadInitialData();
      } else {
        addToast(response?.message || 'Failed to change position', 'error');
      }
    } catch (err) {
      console.error('Failed to change position:', err);
      addToast('Unable to change the position. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Utility functions
  const resetForm = () => {
    setFormData({
      email: '',
      fullName: '',
      phoneNumber: '',
      position: '',
      dateOfBirth: '',
      gender: ''
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300">
        <div className="max-w-[1600px] mx-auto p-4">
          <div className="mb-8">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Personnel Management
                </h1>
                <p className="text-base text-gray-600 dark:text-gray-400 font-medium mt-1">
                  Manage employee information in the company
                </p>
              </div>
            </div>
          </div>

          <Loading text="Loading personnel list..." size="lg" />
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300">
        <div className="max-w-[1600px] mx-auto p-4">
          <div className="mb-8">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Personnel Management
                </h1>
                <p className="text-base text-gray-600 dark:text-gray-400 font-medium mt-1">
                  Manage employee information in the company
                </p>
              </div>
            </div>
          </div>

          <ErrorDisplay
            error={error}
            onRetry={loadInitialData}
          />
        </div>
      </div>
    );
  }

  // Main render
  return (
    <div className="px-4 py-4 sm:px-6 lg:px-8">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600 dark:from-purple-700 dark:via-purple-800 dark:to-blue-700">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
                  Personnel Management
                </h1>
                <p className="text-base text-gray-600 dark:text-gray-400 font-medium">
                  Manage employee information in the company
                </p>
              </div>
            </div>

            {canCreateUser() && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 dark:from-purple-700 dark:to-blue-700 dark:hover:from-purple-800 dark:hover:to-blue-800 text-white px-6 py-3.5 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 font-bold"
              >
                <Plus className="h-5 w-5" />
                <span>Add Personnel</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Content Container */}
        <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-800 dark:via-gray-850 dark:to-gray-800 rounded-3xl shadow-2xl border-2 border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-3xl transition-shadow duration-300">
          {/* Decorative gradient bar */}
          <div className="h-1.5 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500" />
          
          {/* Stats */}
          <div className="p-8 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
            <UserStats users={users} />
          </div>

          {/* Search Bar */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
            <div className="relative max-w-xl">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-purple-500 dark:text-purple-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                placeholder="Search by name, email, or position..."
              />
            </div>
          </div>

          {/* User Table */}
          <div className="p-6 bg-gray-50/50 dark:bg-gray-900/50">
            <UserTable
              users={users}
              searchTerm={searchTerm}
              currentUserId={currentUser?.id}
              canManageUser={canManageUser}
              onViewProfile={handleViewProfile}
              onChangePosition={handleOpenChangePosition}
              formatDate={formatDate}
            />
          </div>
        </div>

        {/* Modals */}
        <UserCreateModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          formData={formData}
          onFormDataChange={setFormData}
          onSubmit={handleCreateUser}
          isSubmitting={isSubmitting}
        />

        <UserPositionModal
          isOpen={showChangePositionModal}
          onClose={() => setShowChangePositionModal(false)}
          selectedUser={selectedUser}
          newPosition={newPosition}
          onPositionChange={setNewPosition}
          onSubmit={handleChangePosition}
          isSubmitting={isSubmitting}
        />

        {/* Toast Container */}
        <ToastContainer
          toasts={toasts}
          onRemoveToast={removeToast}
        />
      </div>
    </div>
  );
};