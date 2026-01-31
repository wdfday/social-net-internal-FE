/**
 * User Position Change Modal Component
 * Modal for changing user position
 */

import React from 'react';
import { BaseModal } from '../../../shared';
import { Briefcase } from 'lucide-react';
import type { UserResponse } from '../types';

interface UserPositionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUser: UserResponse | null;
  newPosition: string;
  onPositionChange: (position: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export const UserPositionModal: React.FC<UserPositionModalProps> = ({
  isOpen,
  onClose,
  selectedUser,
  newPosition,
  onPositionChange,
  onSubmit,
  isSubmitting
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const currentPosition = selectedUser?.position || 'No position yet';
  const hasChanged = currentPosition !== newPosition.trim();

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
    >
      <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-800">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Change position</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors">
          <span className="sr-only">Close</span>
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6 p-6 dark:bg-gray-900">
        {/* User Info */}
        {selectedUser && (
          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-100 dark:border-gray-800">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  {selectedUser.fullName}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">{selectedUser.email}</p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  <span className="font-medium">Current Position:</span> {currentPosition}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Position Input */}
        <div>
          <label htmlFor="position" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            New Position
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Briefcase className="h-5 w-5 text-gray-400 dark:text-gray-500" />
            </div>
            <input
              type="text"
              id="position"
              value={newPosition}
              onChange={(e) => onPositionChange(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-950 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Enter new position..."
              autoFocus
            />
          </div>

          {/* Change indicator */}
          {hasChanged && (
            <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="text-sm">
                <span className="font-medium text-blue-800 dark:text-blue-200">Change:</span>
                <div className="mt-1 space-y-1">
                  <div className="text-gray-600 dark:text-gray-400">
                    <span className="font-medium">From:</span> {currentPosition}
                  </div>
                  <div className="text-blue-600 dark:text-blue-400">
                    <span className="font-medium">To:</span> {newPosition.trim() || 'No position yet'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {!hasChanged && newPosition && (
            <p className="mt-2 text-sm text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-2">
              Position unchanged
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-800">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !hasChanged}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 border border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Updating...' : 'Update position'}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};
