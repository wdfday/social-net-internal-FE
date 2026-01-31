import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, User, Check, Users } from 'lucide-react';
import type { UserResponse } from '../../features/users';
import { userService } from '../../features/users';
import { useProfileStore } from '../../features/profile';

interface UserSelectorProps {
  selectedUsers: UserResponse[];
  onUsersChange: (users: UserResponse[]) => void;
  // Optional: provide a pre-filtered list of users to display (skips fetching)
  usersOverride?: UserResponse[];
  placeholder?: string;
  multiple?: boolean;
  maxHeight?: string;
  disabled?: boolean;
  showSearch?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  layout?: 'compact' | 'spacious' | 'wide';
  showUserDetails?: boolean;
}

export const UserSelector: React.FC<UserSelectorProps> = ({
  selectedUsers,
  onUsersChange,
  usersOverride,
  placeholder = "Select users...",
  multiple = true,
  maxHeight = "200px",
  disabled = false,
  showSearch = true,
  className = "",
  size = "md",
  layout = "compact",
  showUserDetails = true
}) => {
  const { user: currentUser } = useProfileStore();
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch users from user service when no override is provided
  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await userService.getAllUsers(0, 100); // Get first 100 users

      if (response && response.code === 200 && response.data) {
        // Handle paginated response
        const usersData = response.data.content || response.data;
        const usersArray = Array.isArray(usersData) ? usersData : [];
        setUsers(usersArray);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError('Unable to load user list');
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load users when component mounts
  useEffect(() => {
    if (usersOverride && Array.isArray(usersOverride)) {
      setUsers(usersOverride);
      return;
    }
    fetchUsers();
  }, []);

  // Keep local users in sync when override changes
  useEffect(() => {
    if (usersOverride && Array.isArray(usersOverride)) {
      setUsers(usersOverride);
    }
  }, [usersOverride]);

  // Filter users based on search term and exclude current user
  const filteredUsers = useMemo(() => {
    let filtered = users;
    
    // Exclude current user from the list
    if (currentUser?.id) {
      filtered = filtered.filter(user => user.id !== currentUser.id);
    }
    
    // Apply search filter
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        user.fullName?.toLowerCase().includes(searchLower) ||
        user.email?.toLowerCase().includes(searchLower) ||
        user.phoneNumber?.toLowerCase().includes(searchLower)
      );
    }
    
    return filtered;
  }, [users, searchTerm, currentUser?.id]);

  // Handle user selection
  const handleUserToggle = (user: UserResponse) => {
    if (disabled) return;

    if (multiple) {
      const isSelected = selectedUsers.some(u => u.id === user.id);
      if (isSelected) {
        onUsersChange(selectedUsers.filter(u => u.id !== user.id));
      } else {
        onUsersChange([...selectedUsers, user]);
      }
    } else {
      onUsersChange([user]);
      setIsOpen(false);
    }
  };

  // Handle removing selected user
  const handleRemoveUser = (userId: string | number) => {
    if (disabled) return;
    onUsersChange(selectedUsers.filter(u => u.id !== userId));
  };

  // Handle input click
  const handleInputClick = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // Get user initials for avatar
  const getUserInitials = (user: UserResponse) => {
    if (user.fullName) {
      const names = user.fullName.split(' ');
      if (names.length >= 2) {
        return (names[0][0] + names[names.length - 1][0]).toUpperCase();
      }
      return user.fullName.substring(0, 2).toUpperCase();
    }
    return user.email?.substring(0, 2).toUpperCase() || 'U';
  };

  // Get user display name
  const getUserDisplayName = (user: UserResponse) => {
    return user.fullName || user.email || `User ${user.id}`;
  };

  // Get size classes
  const getSizeClasses = () => {
    const sizeMap = {
      sm: {
        input: 'min-h-[32px] text-sm',
        avatar: 'w-6 h-6 text-xs',
        text: 'text-sm',
        padding: 'p-2'
      },
      md: {
        input: 'min-h-[40px] text-sm',
        avatar: 'w-8 h-8 text-sm',
        text: 'text-sm',
        padding: 'p-3'
      },
      lg: {
        input: 'min-h-[48px] text-base',
        avatar: 'w-10 h-10 text-base',
        text: 'text-base',
        padding: 'p-4'
      },
      xl: {
        input: 'min-h-[56px] text-lg',
        avatar: 'w-12 h-12 text-lg',
        text: 'text-lg',
        padding: 'p-5'
      }
    };
    return sizeMap[size];
  };

  // Get layout classes
  const getLayoutClasses = () => {
    const layoutMap = {
      compact: {
        container: 'max-w-md',
        dropdown: 'max-w-md',
        item: 'p-2',
        spacing: 'space-y-1'
      },
      spacious: {
        container: 'max-w-lg',
        dropdown: 'max-w-lg',
        item: 'p-3',
        spacing: 'space-y-2'
      },
      wide: {
        container: 'max-w-2xl',
        dropdown: 'max-w-2xl',
        item: 'p-4',
        spacing: 'space-y-3'
      }
    };
    return layoutMap[layout];
  };

  const sizeClasses = getSizeClasses();
  const layoutClasses = getLayoutClasses();

  return (
    <div className={`relative ${layoutClasses.container} ${className}`}>
      {/* Search Input - Always Visible */}
      {showSearch && (
        <div className="mb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => setIsOpen(true)}
              placeholder="Search by name, email..."
              disabled={disabled}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
          </div>
        </div>
      )}

      {/* Selected Users Display */}
      <div
        className={`${sizeClasses.input} border-2 border-gray-300 dark:border-gray-600 rounded-xl ${sizeClasses.padding} cursor-pointer bg-white dark:bg-gray-800 hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-200 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={handleInputClick}
      >
        {selectedUsers.length === 0 ? (
          <div className="flex items-center text-gray-500 dark:text-gray-400">
            <User className="w-5 h-5 mr-2" />
            <span className={sizeClasses.text}>{placeholder}</span>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedUsers.map(user => (
              <div
                key={user.id}
                className={`flex items-center bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900 dark:to-cyan-900 text-blue-800 dark:text-blue-100 px-3 py-2 rounded-lg shadow-sm ${sizeClasses.text}`}
              >
                <div className={`${sizeClasses.avatar} bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mr-2 shadow-md`}>
                  <span className="text-xs font-bold text-white">
                    {getUserInitials(user)}
                  </span>
                </div>
                <span className="mr-2 font-medium">{getUserDisplayName(user)}</span>
                {!disabled && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveUser(user.id);
                    }}
                    className="hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full p-1 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && !disabled && (
        <div className={`absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-xl shadow-2xl ${layoutClasses.dropdown} animate-in fade-in slide-in-from-top-2 duration-200`}>

          {/* Users List */}
          <div style={{ maxHeight }} className="overflow-y-auto">
            {isLoading ? (
              <div className={`${sizeClasses.padding} text-center text-gray-500 dark:text-gray-400`}>
                <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent mx-auto mb-2"></div>
                <span className={sizeClasses.text}>Loading users...</span>
              </div>
            ) : error ? (
              <div className={`${sizeClasses.padding} text-center text-red-500 dark:text-red-400`}>
                <span className={sizeClasses.text}>❌ {error}</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className={`${sizeClasses.padding} text-center text-gray-500 dark:text-gray-400`}>
                <span className={sizeClasses.text}>
                  {searchTerm ? '🔍 No users found matching your search' : '👥 No users available'}
                </span>
              </div>
            ) : (
              <div className={`py-2 ${layoutClasses.spacing}`}>
                {filteredUsers.map(user => {
                  const isSelected = selectedUsers.some(u => u.id === user.id);

                  return (
                    <div
                      key={user.id}
                      className={`flex items-center ${layoutClasses.item} hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer transition-all duration-200 rounded-lg mx-2 ${
                        isSelected ? 'bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-300 dark:border-blue-700' : 'border-2 border-transparent'
                      }`}
                      onClick={() => handleUserToggle(user)}
                    >
                      {/* Avatar */}
                      <div className={`${sizeClasses.avatar} ${
                        isSelected 
                          ? 'bg-gradient-to-br from-blue-500 to-cyan-500' 
                          : 'bg-gradient-to-br from-gray-400 to-gray-500'
                      } rounded-full flex items-center justify-center mr-3 shadow-md`}>
                        <span className="font-bold text-white">
                          {getUserInitials(user)}
                        </span>
                      </div>

                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className={`${sizeClasses.text} font-semibold text-gray-900 dark:text-gray-100 truncate`}>
                            {getUserDisplayName(user)}
                          </p>
                          {isSelected && (
                            <div className="flex-shrink-0 ml-2">
                              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                <Check className="w-4 h-4 text-white" />
                              </div>
                            </div>
                          )}
                        </div>
                        {showUserDetails && (
                          <>
                            <p className="text-xs text-gray-600 dark:text-gray-400 truncate mt-0.5">
                              {user.email}
                            </p>
                            {user.phoneNumber && (
                              <p className="text-xs text-gray-500 dark:text-gray-500 truncate">
                                📱 {user.phoneNumber}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {selectedUsers.length > 0 && (
            <div className={`border-t-2 border-gray-200 dark:border-gray-700 ${sizeClasses.padding} bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-750`}>
              <div className={`flex items-center justify-between ${sizeClasses.text} text-gray-700 dark:text-gray-300`}>
                <span className="flex items-center font-medium">
                  <Users className="w-4 h-4 mr-2 text-blue-600 dark:text-blue-400" />
                  Đã chọn {selectedUsers.length} người dùng
                </span>
                {multiple && (
                  <button
                    onClick={() => onUsersChange([])}
                    className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium hover:underline transition-colors"
                  >
                    Xóa tất cả
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};
