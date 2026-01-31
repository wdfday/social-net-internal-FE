/**
 * User utility functions
 * Common operations for user data processing
 */

import type { UserResponse } from '../types';

/**
 * Format date for Vietnamese locale
 */
export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

/**
 * Format date and time for Vietnamese locale
 */
export const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Get user display name with fallback
 */
export const getUserDisplayName = (user: UserResponse | null | undefined): string => {
  if (!user) return 'Unknown user';
  return user.fullName || user.email || 'Unknown user';
};

/**
 * Check if user has complete profile
 */
export const hasCompleteProfile = (user: UserResponse): boolean => {
  return !!(
    user.fullName &&
    user.email &&
    user.phoneNumber &&
    user.position
  );
};

/**
 * Get user profile completion percentage
 */
export const getProfileCompletion = (user: UserResponse): number => {
  const fields = [
    user.fullName,
    user.email,
    user.phoneNumber,
    user.position,
    user.avatar,
    user.bio
  ];
  
  const completedFields = fields.filter(field => field && field.trim()).length;
  return Math.round((completedFields / fields.length) * 100);
};

/**
 * Filter users by search term
 */
export const filterUsers = (users: UserResponse[], searchTerm: string): UserResponse[] => {
  if (!searchTerm.trim()) return users;
  
  const term = searchTerm.toLowerCase();
  return users.filter(user => 
    user.fullName?.toLowerCase().includes(term) ||
    user.email?.toLowerCase().includes(term) ||
    user.position?.toLowerCase().includes(term) ||
    user.phoneNumber?.includes(term)
  );
};

/**
 * Sort users by various criteria
 */
export const sortUsers = (users: UserResponse[], sortBy: 'name' | 'email' | 'createdAt' | 'position', order: 'asc' | 'desc' = 'asc'): UserResponse[] => {
  const sorted = [...users].sort((a, b) => {
    let valueA: string | undefined;
    let valueB: string | undefined;
    
    switch (sortBy) {
      case 'name':
        valueA = a.fullName;
        valueB = b.fullName;
        break;
      case 'email':
        valueA = a.email;
        valueB = b.email;
        break;
      case 'position':
        valueA = a.position;
        valueB = b.position;
        break;
      case 'createdAt':
        valueA = a.createdAt;
        valueB = b.createdAt;
        break;
      default:
        return 0;
    }
    
    // Handle undefined values
    if (!valueA && !valueB) return 0;
    if (!valueA) return order === 'asc' ? 1 : -1;
    if (!valueB) return order === 'asc' ? -1 : 1;
    
    const comparison = valueA.localeCompare(valueB, 'vi-VN');
    return order === 'asc' ? comparison : -comparison;
  });
  
  return sorted;
};

/**
 * Get user statistics
 */
export const getUserStats = (users: UserResponse[]) => {
  const total = users.length;
  const withPosition = users.filter(user => user.position).length;
  const withPhone = users.filter(user => user.phoneNumber).length;
  const withAvatar = users.filter(user => user.avatar).length;
  
  // Users created in last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentUsers = users.filter(user => {
    const createdDate = new Date(user.createdAt);
    return createdDate >= thirtyDaysAgo;
  }).length;
  
  return {
    total,
    withPosition,
    withPhone,
    withAvatar,
    recentUsers,
    completionRate: total > 0 ? Math.round((withPosition / total) * 100) : 0
  };
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate phone number format (Vietnamese)
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^(\+84|84|0)(3[2-9]|5[689]|7[06-9]|8[1-689]|9[0-46-9])[0-9]{7}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Format phone number for display
 */
export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('84')) {
    return `+84 ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`;
  } else if (cleaned.startsWith('0')) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  }
  return phone;
};
