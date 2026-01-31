import React, { useState, useEffect } from 'react';
import { X, Building, Loader2, Crown, User } from 'lucide-react';
import { useProfileStore } from '../../profile';
import { useAuthorization, UserRoleSelector } from '../../../shared';
import { useProjectStoreEnhanced } from '../stores/project-store-enhanced';
import { userService } from '../../users';
import type { ProjectCreateRequest, ProjectMemberCreateRequest } from '../types';
import type { UserResponse } from '../../users';
import type { ProjectStatus, PriorityLevel, RoleDefault } from '../../../shared';

interface MemberWithRole {
  userId: string;
  role: RoleDefault;
}

interface UserWithRole {
  user: UserResponse;
  role: RoleDefault;
}

interface ProjectFormData {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  priority: PriorityLevel;
  membersWithRoles: MemberWithRole[];
}

interface ProjectCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export const ProjectCreateModal: React.FC<ProjectCreateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onError
}) => {
  const { user } = useProfileStore();
  const { isGlobalManager } = useAuthorization();
  const { createProject } = useProjectStoreEnhanced();

  const [formData, setFormData] = useState<ProjectFormData>({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'NOT_STARTED' as ProjectStatus,
    priority: 'MEDIUM' as PriorityLevel,
    membersWithRoles: []
  });

  const [selectedMembers, setSelectedMembers] = useState<UserWithRole[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load initial data when modal opens
  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      setFormData({
        name: '',
        description: '',
        startDate: '',
        endDate: '',
        status: 'NOT_STARTED' as ProjectStatus,
        priority: 'MEDIUM' as PriorityLevel,
        membersWithRoles: []
      });
      setSelectedMembers([]);
    }
  }, [isOpen]);

  // Handle member selection from UserRoleSelector
  const handleMembersChange = (usersWithRoles: UserWithRole[]) => {
    setSelectedMembers(usersWithRoles);
    
    // Update membersWithRoles to match selected users
    const membersWithRoles = usersWithRoles.map(({ user, role }) => ({
      userId: user.id,
      role
    }));
    
    setFormData(prev => ({
      ...prev,
      membersWithRoles
    }));
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.name.trim()) {
      onError('Please enter a project name');
      return;
    }
    

    try {
      setIsSubmitting(true);
      
      // Create project request with members
      const request: ProjectCreateRequest = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
        status: formData.status,
        priority: formData.priority,
        members: formData.membersWithRoles.map(member => ({
          userId: member.userId,
          role: member.role
        }))
      };

      const createdProject = await createProject(request);
      
      if (createdProject) {
        if (formData.membersWithRoles.length > 0) {
          const roleCount = formData.membersWithRoles.reduce((acc, member) => {
            acc[member.role] = (acc[member.role] || 0) + 1;
            return acc;
          }, {} as Record<RoleDefault, number>);
          
          const roleText = Object.entries(roleCount)
            .map(([role, count]) => `${count} ${getRoleText(role as RoleDefault)}`)
            .join(', ');
          
          onSuccess(`Project created successfully and added ${formData.membersWithRoles.length} members (${roleText})!`);
        } else {
          onSuccess('Project created successfully!');
        }
        
        onClose();
      } else {
        onError('Unable to create project. Please try again.');
      }
    } catch (err) {
      console.error('Failed to create project:', err);
      onError('Unable to create project. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleChange = (userId: string, role: RoleDefault) => {
    // Update selected members
    setSelectedMembers(prev => prev.map(member =>
      String(member.user.id) === userId ? { ...member, role } : member
    ));
    
    // Update form data
    setFormData(prev => ({
      ...prev,
      membersWithRoles: prev.membersWithRoles.map(member =>
        member.userId === userId ? { ...member, role } : member
      )
    }));
  };

  const getRoleText = (role: RoleDefault) => {
    const roleMap: Partial<Record<RoleDefault, string>> = {
      'MANAGER': 'Management',
      'MEMBER': 'Members',
      'USER': 'User'
    };
    return roleMap[role] || role;
  };

  const getRoleIcon = (role: RoleDefault) => {
    return role === 'MANAGER' ? Crown : User;
  };

  const getRoleColor = (role: RoleDefault) => {
    const colorMap: Partial<Record<RoleDefault, string>> = {
      'MANAGER': 'text-yellow-700 dark:text-yellow-300 bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 border-yellow-300 dark:border-yellow-700',
      'MEMBER': 'text-blue-700 dark:text-blue-300 bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 border-blue-300 dark:border-blue-700',
      'USER': 'text-gray-700 dark:text-gray-300 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-750 border-gray-300 dark:border-gray-600'
    };
    return colorMap[role] || 'text-gray-700 dark:text-gray-300 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-750 border-gray-300 dark:border-gray-600';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-800 dark:via-gray-850 dark:to-gray-800 max-w-6xl w-full max-h-[90vh] overflow-y-auto shadow-2xl rounded-3xl border-2 border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-300 flex flex-col">
        {/* Decorative gradient bar */}
        <div className="h-1.5 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 flex-shrink-0" />
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm flex-shrink-0">
          <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent flex items-center gap-2">
            <Building className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            Create New Project
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-xl hover:scale-110 active:scale-95"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content - Two Column Layout */}
        <div className="flex flex-shrink-0">
          {/* Left Column - Form */}
          <div className="flex-1 p-5 overflow-y-auto border-r-2 border-gray-200 dark:border-gray-700">
            <div className="space-y-4">

              {/* Project Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                  📝 Project Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-200 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  placeholder="Enter project name..."
                  disabled={isSubmitting}
                />
              </div>

              {/* Project Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                  📄 Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-200 resize-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  placeholder="Enter project description..."
                  disabled={isSubmitting}
                />
              </div>


              {/* Date Range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                    📅 Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-200"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                    📅 End Date
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-200"
                    disabled={isSubmitting}
                    min={formData.startDate || undefined}
                  />
                </div>
              </div>

              {/* Status and Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                    📊 Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
                    className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-200"
                    disabled={isSubmitting}
                  >
                    <option value="NOT_STARTED">⚪ Not Started</option>
                    <option value="IN_PROGRESS">🔵 In Progress</option>
                    <option value="ON_HOLD">🟡 On Hold</option>
                    <option value="COMPLETED">🟢 Completed</option>
                    <option value="CANCELLED">🔴 Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                    ⚡ Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as PriorityLevel })}
                    className="w-full px-3 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-200"
                    disabled={isSubmitting}
                  >
                    <option value="LOW">🟢 Low</option>
                    <option value="MEDIUM">🟡 Medium</option>
                    <option value="HIGH">🟠 High</option>
                    <option value="URGENT">🔴 Urgent</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Member Selection */}
          <div className="w-[480px] p-5 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-850">
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                  <User className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  Select Members & Roles
                </h3>
                <UserRoleSelector
                  selectedUsers={selectedMembers}
                  onUsersChange={handleMembersChange}
                  placeholder="Find and select members..."
                  maxHeight="250px"
                  disabled={isSubmitting}
                  showSearch={true}
                  size="sm"
                  layout="compact"
                  showUserDetails={true}
                  className="w-full mb-3"
                />
              </div>

              {/* Summary of Selected Members */}
              {selectedMembers.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-xl p-3 border-2 border-purple-200 dark:border-purple-800 shadow-sm">
                  <h4 className="text-xs font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-1.5">
                    <span className="text-purple-600 dark:text-purple-400">✓</span>
                    Selected Members ({selectedMembers.length})
                  </h4>
                  
                  {/* Members List */}
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {selectedMembers.map(({ user, role }) => {
                      const RoleIcon = getRoleIcon(role);
                      
                      return (
                        <div key={user.id} className="flex items-center justify-between p-2 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-750 rounded-lg border border-gray-200 dark:border-gray-600">
                          <div className="flex items-center space-x-2 flex-1 min-w-0">
                            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-md flex-shrink-0">
                              <span className="text-xs font-bold text-white">
                                {user.fullName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || 'U'}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">{user.fullName || user.email}</p>
                              <p className="text-[10px] text-gray-600 dark:text-gray-400 truncate">{user.email}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-1.5 flex-shrink-0">
                            {/* Role Change Button */}
                            <select
                              value={role}
                              onChange={(e) => handleRoleChange(String(user.id), e.target.value as RoleDefault)}
                              className="text-[10px] border-2 border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 min-w-[85px] font-medium transition-all duration-200"
                              disabled={isSubmitting}
                            >
                              <option value="MEMBER">👤 Member</option>
                              <option value="MANAGER">👑 Manager</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Role Summary */}
                  <div className="mt-2 pt-2 border-t-2 border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between text-[10px] text-gray-700 dark:text-gray-300">
                      <span className="font-medium">Total: {selectedMembers.length} members</span>
                      <div className="flex items-center space-x-1.5">
                        {Object.entries(
                          selectedMembers.reduce((acc, { role }) => {
                            acc[role] = (acc[role] || 0) + 1;
                            return acc;
                          }, {} as Record<RoleDefault, number>)
                        ).map(([role, count]) => (
                          <span key={role} className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${getRoleColor(role as RoleDefault)}`}>
                            {count} {getRoleText(role as RoleDefault)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex space-x-3 p-4 bg-gray-50 dark:bg-gray-800 border-t-2 border-gray-200 dark:border-gray-700 flex-shrink-0">
          <button
            onClick={onClose}
            className="flex-1 px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-2 border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 hover:shadow-md transition-all duration-200 font-bold hover:scale-105 active:scale-95"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !formData.name.trim()}
            className="flex-1 px-5 py-2.5 text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 dark:from-purple-700 dark:to-pink-700 dark:hover:from-purple-800 dark:hover:to-pink-800 rounded-xl shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-200 flex items-center justify-center gap-2 font-bold"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin h-4 w-4" />
                <span>Creating...</span>
              </>
            ) : (
              <>
                <span>✓</span>
                <span>Create Project</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}; 