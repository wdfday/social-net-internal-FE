/**
 * User Statistics Component
 * Displays count of users with different metrics
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Users, UserCheck, Clock, TrendingUp } from 'lucide-react';
import type { UserResponse } from '../types';

interface UserStatsProps {
  users: UserResponse[];
  isLoading?: boolean;
}

export const UserStats: React.FC<UserStatsProps> = ({
  users,
  isLoading = false
}) => {
  const { t } = useTranslation();
  const totalUsers = users.length;
  const usersWithPosition = users.filter(user => user.position).length;
  const usersWithPhone = users.filter(user => user.phoneNumber).length;
  const recentUsers = users.filter(user => {
    const createdDate = new Date(user.createdAt);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return createdDate >= thirtyDaysAgo;
  }).length;

  const stats = [
    {
      title: t('user.totalPersonnel'),
      value: totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    {
      title: t('user.position'),
      value: usersWithPosition,
      icon: UserCheck,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    {
      title: t('user.phoneNumber'),
      value: usersWithPhone,
      icon: Clock,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600'
    },
    {
      title: 'New (30 days)',
      value: recentUsers,
      icon: TrendingUp,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600'
    }
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 animate-pulse transition-colors duration-300 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-800 rounded-xl"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-20 mb-2"></div>
                <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-12"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className="bg-white dark:bg-gray-900 rounded-xl shadow-sm p-6 hover:shadow-md transition-all duration-300 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 ${stat.bgColor} dark:bg-opacity-10 rounded-xl flex items-center justify-center`}>
                <Icon className={`w-6 h-6 ${stat.textColor} dark:text-opacity-90`} />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
