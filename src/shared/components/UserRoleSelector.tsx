import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, User, Check, Users, Crown } from 'lucide-react';
import type { UserResponse } from '../../features/users';
import { userService } from '../../features/users';
import { useProfileStore } from '../../features/profile';
import type { RoleDefault } from '../types';

interface UserWithRole {
  user: UserResponse;
  role: RoleDefault;
}

interface UserRoleSelectorProps {
  selectedUsers: UserWithRole[];
  onUsersChange: (users: UserWithRole[]) => void;
  placeholder?: string;
  maxHeight?: string;
  disabled?: boolean;
  showSearch?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  layout?: 'compact' | 'spacious' | 'wide';
  showUserDetails?: boolean;
}

export const UserRoleSelector: React.FC<UserRoleSelectorProps> = ({
  selectedUsers,
  onUsersChange,
  placeholder = "Select members and roles...",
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
  const [pendingUser, setPendingUser] = useState<UserResponse | null>(null);

  // Fetch users from user service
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
    fetchUsers();
  }, []);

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

  // Handle user selection with role
  const handleUserWithRoleSelect = (user: UserResponse, role: RoleDefault) => {
    if (disabled) return;

    const isAlreadySelected = selectedUsers.some(u => u.user.id === user.id);
    
    if (isAlreadySelected) {
      // Update role if user already selected
      const updatedUsers = selectedUsers.map(u => 
        u.user.id === user.id ? { ...u, role } : u
      );
      onUsersChange(updatedUsers);
    } else {
      // Add new user with role
      onUsersChange([...selectedUsers, { user, role }]);
    }
    
    setPendingUser(null);
  };

  // Handle user toggle (for role selection)
  const handleUserToggle = (user: UserResponse) => {
    if (disabled) return;

    const isSelected = selectedUsers.some(u => u.user.id === user.id);
    
    if (isSelected) {
      // Remove user
      onUsersChange(selectedUsers.filter(u => u.user.id !== user.id));
    } else {
      // Show role selection
      setPendingUser(user);
    }
  };

  // Handle removing selected user
  const handleRemoveUser = (userId: string | number) => {
    if (disabled) return;
    onUsersChange(selectedUsers.filter(u => u.user.id !== userId));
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

  // Get role text
  const getRoleText = (role: RoleDefault) => {
    const roleMap: Record<RoleDefault, string> = {
      'MANAGER': 'Management',
      'MEMBER': 'Members',
      'USER': 'User'
    };
    return roleMap[role] || role;
  };

  // Get role icon
  const getRoleIcon = (role: RoleDefault) => {
    return role === 'MANAGER' ? Crown : User;
  };

  // Get role color
  const getRoleColor = (role: RoleDefault) => {
    const colorMap: Record<RoleDefault, string> = {
      'MANAGER': 'text-yellow-600 bg-yellow-50 border-yellow-200',
      'MEMBER': 'text-blue-600 bg-blue-50 border-blue-200',
      'USER': 'text-gray-600 bg-gray-50 border-gray-200'
    };
    return colorMap[role] || 'text-gray-600 bg-gray-50 border-gray-200';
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
      {/* Selected Users Display */}
      <div 
        className={`${sizeClasses.input} border border-gray-300 rounded-md ${sizeClasses.padding} cursor-pointer bg-white hover:border-gray-400 transition-colors`}
        onClick={handleInputClick}
      >
        {selectedUsers.length === 0 ? (
          <div className="flex items-center text-gray-500">
            <Users className={`w-4 h-4 mr-2`} />
            <span className={sizeClasses.text}>{placeholder}</span>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedUsers.map(({ user, role }) => (
              <div
                key={user.id}
                className={`flex items-center ${getRoleColor(role)} px-3 py-2 rounded-md ${sizeClasses.text} border`}
              >
                <div className={`${sizeClasses.avatar} bg-white rounded-full flex items-center justify-center mr-2`}>
                  <span className="text-xs font-medium text-blue-700">
                    {getUserInitials(user)}
                  </span>
                </div>
                <span className="mr-2">{getUserDisplayName(user)}</span>
                <span className="mr-2 text-xs">({getRoleText(role)})</span>
                {!disabled && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveUser(user.id);
                    }}
                    className="hover:bg-white hover:bg-opacity-50 rounded-full p-1"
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
        <div className={`absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg ${layoutClasses.dropdown}`}>
          {/* Search Input */}
          {showSearch && (
            <div className={`${sizeClasses.padding} border-b border-gray-200`}>
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4`} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  placeholder="Search by name, email..."
                  className={`w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${sizeClasses.text}`}
                />
              </div>
            </div>
          )}

          {/* Users List */}
          <div className={`max-h-[${maxHeight}] overflow-y-auto`}>
            {isLoading ? (
              <div className={`${sizeClasses.padding} text-center text-gray-500`}>
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <span className={sizeClasses.text}>Loading...</span>
              </div>
            ) : error ? (
              <div className={`${sizeClasses.padding} text-center text-red-500`}>
                <span className={sizeClasses.text}>{error}</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className={`${sizeClasses.padding} text-center text-gray-500`}>
                <span className={sizeClasses.text}>
                  {searchTerm ? 'No users found' : 'No users found'}
                </span>
              </div>
            ) : (
              <div className={`py-1 ${layoutClasses.spacing}`}>
                {filteredUsers.map(user => {
                  const isSelected = selectedUsers.some(u => u.user.id === user.id);
                  const selectedUserRole = selectedUsers.find(u => u.user.id === user.id)?.role;
                  
                  return (
                    <div key={user.id}>
                      {/* User Item */}
                      <div
                        className={`flex items-center ${layoutClasses.item} hover:bg-gray-50 cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50' : ''
                        }`}
                        onClick={() => handleUserToggle(user)}
                      >
                        {/* Avatar */}
                        <div className={`${sizeClasses.avatar} bg-blue-100 rounded-full flex items-center justify-center mr-3`}>
                          <span className={`font-medium text-blue-600`}>
                            {getUserInitials(user)}
                          </span>
                        </div>

                        {/* User Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center">
                            <p className={`${sizeClasses.text} font-medium text-gray-900 truncate`}>
                              {getUserDisplayName(user)}
                            </p>
                            {isSelected && (
                              <div className="ml-2 flex items-center space-x-1">
                                <Check className="w-4 h-4 text-blue-600" />
                                <span className={`${getRoleColor(selectedUserRole || 'MEMBER')} px-2 py-1 rounded-md text-xs font-medium`}>
                                  {getRoleText(selectedUserRole || 'MEMBER')}
                                </span>
                              </div>
                            )}
                          </div>
                          {showUserDetails && (
                            <>
                              <p className={`text-xs text-gray-500 truncate`}>
                                {user.email}
                              </p>
                              {user.phoneNumber && (
                                <p className={`text-xs text-gray-400 truncate`}>
                                  {user.phoneNumber}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {/* Role Selection for Pending User */}
                      {pendingUser && pendingUser.id === user.id && (
                        <div className={`${layoutClasses.item} bg-blue-50 border-t border-blue-200`}>
                          <div className="flex items-center space-x-2">
                            <span className={`${sizeClasses.text} font-medium text-gray-700`}>Chọn vai trò:</span>
                            <div className="flex space-x-2">
                              {(['MEMBER', 'MANAGER'] as RoleDefault[]).map(role => {
                                const RoleIcon = getRoleIcon(role);
                                return (
                                  <button
                                    key={role}
                                    onClick={() => handleUserWithRoleSelect(user, role)}
                                    className={`flex items-center space-x-1 px-3 py-2 rounded-md border text-xs font-medium transition-colors ${getRoleColor(role)} hover:opacity-80`}
                                  >
                                    <RoleIcon className="w-3 h-3" />
                                    <span>{getRoleText(role)}</span>
                                  </button>
                                );
                              })}
                            </div>
                            <button
                              onClick={() => setPendingUser(null)}
                              className="text-gray-400 hover:text-gray-600 ml-2"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {selectedUsers.length > 0 && (
            <div className={`border-t border-gray-200 ${sizeClasses.padding} bg-gray-50`}>
              <div className={`flex items-center justify-between ${sizeClasses.text} text-gray-600`}>
                <span className="flex items-center">
                  <Users className="w-3 h-3 mr-1" />
                  Đã chọn {selectedUsers.length} thành viên
                </span>
                <button
                  onClick={() => onUsersChange([])}
                  className="text-red-500 hover:text-red-700"
                >
                  Delete tất cả
                </button>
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
