/**
 * User Table Component
 * Displays users in a table format with actions
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { UserAvatar, UserName } from '../../../shared';
import { Phone, Eye, Settings, Mail, Calendar } from 'lucide-react';
import type { UserResponse } from '../types';

interface UserTableProps {
  users: UserResponse[];
  searchTerm: string;
  currentUserId?: string;
  canManageUser: (userId: string) => boolean;
  onViewProfile: (userId: string) => void;
  onChangePosition: (user: UserResponse) => void;
  onOpenUserStats?: (user: UserResponse) => void;
  formatDate: (dateString: string) => string;
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  searchTerm,
  currentUserId,
  canManageUser,
  onViewProfile,
  onChangePosition,
  onOpenUserStats,
  formatDate
}) => {
  const { t } = useTranslation();
  const filteredUsers = users.filter(user => {
    return user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.position && user.position.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  if (filteredUsers.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden transition-colors duration-300">
        <div className="p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
            <Eye className="w-8 h-8 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {searchTerm ? t('common.noResults') : t('user.teamMember')}
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {searchTerm
              ? t('common.noResults')
              : 'Create the first personnel record to begin'
            }
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm overflow-hidden transition-colors duration-300 border border-gray-200 dark:border-gray-800">
      <table className="w-full divide-y divide-gray-200 dark:divide-gray-800">
        <thead className="bg-gray-50 dark:bg-gray-900/50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Personnel
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Contact
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Position
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Joined Date
            </th>
            <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
          {filteredUsers.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center space-x-3">
                  <UserAvatar
                    user={user}
                    size="md"
                    className="flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <UserName
                        user={user}
                        className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate"
                      />
                      {user.id === currentUserId && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 truncate flex items-center space-x-1">
                      <Mail className="w-3 h-3" />
                      <span>{user.email}</span>
                    </div>
                  </div>
                </div>
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900 dark:text-gray-200">
                  {user.phoneNumber ? (
                    <div className="flex items-center space-x-1">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span>{user.phoneNumber}</span>
                    </div>
                  ) : (
                    <span className="text-gray-400 italic">Not updated</span>
                  )}
                </div>
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900 dark:text-gray-200">
                  {user.position ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700">
                      {user.position}
                    </span>
                  ) : (
                    <span className="text-gray-400 italic">No position yet</span>
                  )}
                </div>
              </td>

              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3 text-gray-400" />
                  <span>{formatDate(user.createdAt)}</span>
                </div>
              </td>

              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                <button
                  onClick={() => onViewProfile(user.id)}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 transition-colors p-1 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                  title="View profile"
                >
                  <Eye className="w-4 h-4" />
                </button>

                {onOpenUserStats && (
                  <button
                    onClick={() => onOpenUserStats(user)}
                    className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300 transition-colors p-1 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                    title="Activity statistics"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                )}

                {canManageUser(user.id) && (
                  <button
                    onClick={() => onChangePosition(user)}
                    className="text-orange-600 dark:text-orange-400 hover:text-orange-900 dark:hover:text-orange-300 transition-colors p-1 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded"
                    title="Change position"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
