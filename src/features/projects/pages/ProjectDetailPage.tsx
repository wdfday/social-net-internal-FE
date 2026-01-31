import React from 'react';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProfileStore } from '../../profile';
import { useProjectStore } from '../stores';
import {
  useNavigationActions, useAuthorization,
  UserAvatar, UserName,
  ToastContainer, Loading, ErrorDisplay,
  formatDate, formatDateLong, getRoleText, getRoleColor,
  safeFind, safeLength
} from '../../../shared';
import { LayoutDashboard, ChevronRight, Edit, Plus, X, Building, Loader2, Check, Users, Trash2 } from 'lucide-react';
import { TaskSection } from '../../tasks';
import { BackgroundModal } from '../../profile';
import { PostList, PostCreateForm } from '../../posts';
import { projectService, projectMemberService } from '../services';
import { userService } from '../../users';
import { userCacheService } from '../../users/services/user-cache.service';
import { ProjectAboutSection } from '../components';
import type { ToastProps, RoleDefault } from '../../../shared';
import type { ProjectResponse, ProjectMemberResponse } from '../types';
import type { UserResponse } from '../../users';

export const ProjectDetailPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { handleProfileClick, navigate } = useNavigationActions();
  const { user } = useProfileStore();
  const { isProjectManager } = useAuthorization();
  const { /* myProjects, fetchMyProjects */ } = useProjectStore();
  const [activeTab, setActiveTab] = useState<'members' | 'tasks' | 'about' | 'posts'>('members');

  // States for real data
  const [projectData, setProjectData] = useState<ProjectResponse | null>(null);
  const [members, setMembers] = useState<ProjectMemberResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Toast states
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const addToast = (message: string, type: ToastProps['type'] = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  // Background update states
  const [showBackgroundModal, setShowBackgroundModal] = useState(false);




  // Add member modal states
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<UserResponse[]>([]);
  const [memberProfiles, setMemberProfiles] = useState<Record<string, UserResponse | null>>({});
  type SelectedUserRole = { userId: string; role: RoleDefault };
  const [selectedUsers, setSelectedUsers] = useState<SelectedUserRole[]>([]);
  const [selectedRole, setSelectedRole] = useState<RoleDefault>('MEMBER'); // default role for new selections
  const [deletingMember, setDeletingMember] = useState<Record<string, boolean>>({});

  // Role change states
  const [changingRole, setChangingRole] = useState<{ [memberId: string]: boolean }>({});

  const projectIdString = projectId || '';

  // Early return if no valid project ID
  if (!projectIdString) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Invalid project ID</h2>
          <Link to="/projects" className="text-blue-600 hover:text-blue-800">
            Về danh sách dự án
          </Link>
        </div>
      </div>
    );
  }

  // Load project data
  useEffect(() => {
    const loadData = async () => {
      if (!projectIdString) {
        setError('Invalid project ID');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Always fetch fresh data from API to avoid stale data
        const [projectResponse, membersResponse] = await Promise.all([
          projectService.getProjectById(projectIdString),
          projectMemberService.getMembersByProjectId(projectIdString)
        ]);

        // Handle project data
        if (projectResponse.code === 200 && projectResponse.data) {
          setProjectData(projectResponse.data);
        } else {
          setError('Unable to load project information');
        }

        // Handle members data
        if (membersResponse.code === 200 && membersResponse.data) {
          setMembers(membersResponse.data);
        }

      } catch (error: unknown) {
        console.error('Failed to load project data:', error);
        setError('Unable to load project data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    // Only load when projectId changes
    loadData();
  }, [projectIdString]); // ✅ FIXED: Only depend on projectIdString

  // Fetch member user profiles into cache/store and local map when members change
  useEffect(() => {
    const loadMemberProfiles = async () => {
      if (members.length === 0) {
        setMemberProfiles({});
        return;
      }
      const ids = Array.from(new Set(members.map(m => m.userId).filter(Boolean)));
      if (ids.length === 0) return;
      try {
        const resultMap = await userCacheService.getUsersByIds(ids);
        const asObject: Record<string, UserResponse | null> = {};
        ids.forEach(id => {
          asObject[id] = resultMap.get(id) || null;
        });

        // Fallback for any missing users: fetch individually via userService
        const missingIds = ids.filter(id => !asObject[id]);
        if (missingIds.length > 0) {
          const fetched = await Promise.all(
            missingIds.map(async (id) => {
              try {
                const res = await userService.getUserById(id);
                return { id, user: res.data || null };
              } catch {
                return { id, user: null };
              }
            })
          );
          fetched.forEach(({ id, user }) => {
            asObject[id] = user;
          });
        }

        setMemberProfiles(asObject);
      } catch {
        // Hard fallback: fetch all individually
        const fetched = await Promise.all(
          ids.map(async (id) => {
            try {
              const res = await userService.getUserById(id);
              return { id, user: res.data || null };
            } catch {
              return { id, user: null };
            }
          })
        );
        const asObject: Record<string, UserResponse | null> = {};
        fetched.forEach(({ id, user }) => {
          asObject[id] = user;
        });
        setMemberProfiles(asObject);
      }
    };
    void loadMemberProfiles();
  }, [members]);

  // Update project data when store changes (removed to prevent infinite loops)
  // The main useEffect above will handle fresh data loading

  // Handle view profile
  const handleViewProfile = (userId: number | string) => {
    if (String(userId) === String(user?.id || '')) {
      handleProfileClick();
    } else {
      handleProfileClick(Number(userId));
    }
  };

  const handleDeleteMember = async (memberId: string) => {
    if (!window.confirm('Are you sure you want to remove this member from the project?')) return;
    setDeletingMember(prev => ({ ...prev, [memberId]: true }));
    try {
      const res = await projectMemberService.deleteProjectMember(memberId);
      if (res.code === 200) {
        setMembers(prev => prev.filter(m => m.id !== memberId));
        addToast('Member removed from project', 'success');
      } else {
        addToast(res.message || 'Unable to remove member', 'error');
      }
    } catch (e) {
      addToast('Unable to remove member. Please try again.', 'error');
    } finally {
      setDeletingMember(prev => ({ ...prev, [memberId]: false }));
    }
  };


  // Background handlers
  const handleBackgroundUpdate = async () => {
    if (!projectData) return;

    // Refresh project data - backend will auto-sync through events
    const updatedProject = await projectService.getProjectById(projectData.id);
    if (updatedProject.data) {
      setProjectData(updatedProject.data);
    }
  };

  const handleToastSuccess = (message: string) => {
    addToast(message, 'success');
  };

  const handleToastError = (message: string) => {
    addToast(message, 'error');
  };

  const handleProjectUpdate = async () => {
    // Refresh project data
    const updatedProject = await projectService.getProjectById(projectIdString);
    if (updatedProject.data) {
      setProjectData(updatedProject.data);
    }
  };



  // Handle add member modal
  const handleOpenAddMemberModal = async () => {
    try {
      // Get all users
      const usersResponse = await userService.getAllUsers(0, 1000);
      if (usersResponse.code === 200 && usersResponse.data) {
        const allUsers = usersResponse.data.content || [];
        // Filter out users who are already members
        const existingMemberIds = members.map(member => member.userId).filter(Boolean);
        const filteredUsers = allUsers.filter((user: UserResponse) => !existingMemberIds.includes(user.id));
        setAvailableUsers(filteredUsers);
      }
      setShowAddMemberModal(true);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      addToast('Unable to load user list', 'error');
    }
  };

  const handleAddMembers = async () => {
    if (selectedUsers.length === 0) {
      addToast('Please select at least one member', 'error');
      return;
    }

    setIsAddingMember(true);
    try {
      // Add each selected user with their chosen role
      const addPromises = selectedUsers.map(sel =>
        projectMemberService.createProjectMember({
          projectId: projectIdString,
          userId: sel.userId,
          role: sel.role,
          status: 'ACTIVE'
        })
      );

      await Promise.all(addPromises);

      // Refresh members list
      const membersResponse = await projectMemberService.getMembersByProjectId(projectIdString);
      if (membersResponse.code === 200 && membersResponse.data) {
        setMembers(membersResponse.data);
      }

      // Reset form and close modal
      setSelectedUsers([]);
      setSelectedRole('MEMBER');
      setShowAddMemberModal(false);

      addToast('Members added successfully!', 'success');
    } catch (error: unknown) {
      console.error('Failed to add members:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unable to add members. Please try again.';
      addToast(errorMessage, 'error');
    } finally {
      setIsAddingMember(false);
    }
  };

  const handleCloseAddMemberModal = () => {
    setShowAddMemberModal(false);
    setSelectedUsers([]);
    setSelectedRole('MEMBER');
    setAvailableUsers([]);
  };

  const handleUserToggle = (userId: string) => {
    setSelectedUsers(prev => {
      const exists = prev.find(s => s.userId === userId);
      if (exists) {
        return prev.filter(s => s.userId !== userId);
      }
      return [...prev, { userId, role: selectedRole }];
    });
  };

  const handleSelectedRoleChange = (userId: string, role: RoleDefault) => {
    setSelectedUsers(prev => prev.map(s => s.userId === userId ? { ...s, role } : s));
  };

  const handleMemberRoleChange = async (memberId: string, newRole: RoleDefault) => {
    setChangingRole(prev => ({ ...prev, [memberId]: true }));

    try {
      const response = await projectMemberService.updateMemberRole(memberId, newRole);

      if (response.code === 200) {
        // Update the members list with the new role
        setMembers(prev => prev.map(member =>
          member.id === memberId
            ? { ...member, role: newRole }
            : member
        ));

        const roleText = newRole === 'MANAGER' ? 'Management' : 'Members';
        addToast(`Role changed to ${roleText} successfully!`, 'success');
      } else {
        addToast(response.message || 'Unable to change role', 'error');
      }
    } catch (error: unknown) {
      console.error('Failed to change member role:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unable to change role. Please try again.';
      addToast(errorMessage, 'error');
    } finally {
      setChangingRole(prev => ({ ...prev, [memberId]: false }));
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <Loading
          text="Loading project information..."
          size="lg"
        />
      </div>
    );
  }

  if (error || !projectData) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <ErrorDisplay
          title="Unable to load project information"
          error={error || "The project doesn't exist or you don't have access"}
          onRetry={() => window.location.reload()}
          showRetry={true}
          variant="card"
        />
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/projects')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Quay lại danh sách dự án
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Toast Notification */}
        <ToastContainer
          toasts={toasts}
          onRemoveToast={removeToast}
          position="top-right"
        />
        {/* Breadcrumb */}
        <nav className="flex mb-4" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <Link to="/projects" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600">
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Project
              </Link>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-6 h-6 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">{projectData.name}</span>
              </div>
            </li>
          </ol>
        </nav>

        {/* Project Cover */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden mb-6">
          <div
            className={`relative h-64 ${!projectData.background ? 'bg-gradient-to-r from-blue-500 to-purple-600' : ''}`}
            style={{
              backgroundImage: projectData.background ? `url(${projectData.background})` : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >

            {/* Background Edit Button - only shown if user is manager */}
            {isProjectManager() && (
              <button
                onClick={() => setShowBackgroundModal(true)}
                className="absolute top-4 right-4 bg-white text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-lg flex items-center space-x-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label={projectData.background ? "Change cover photo" : "Add cover photo"}
              >
                <Edit className="w-4 h-4" />
                <span className="text-sm font-medium">{projectData.background ? 'Change cover photo' : 'Add cover photo'}</span>
              </button>
            )}

            {/* Project Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <div className="flex items-end justify-between">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{projectData.name}</h1>
                  <div className="flex items-center space-x-4 text-sm">
                    <span>👥 {members.length} thành viên</span>
                    <span>📅 {projectData.startDate && formatDateLong(projectData.startDate)} - {projectData.endDate && formatDateLong(projectData.endDate)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${projectData.status === 'IN_PROGRESS' ? 'bg-green-500 text-white' :
                    projectData.status === 'COMPLETED' ? 'bg-blue-500 text-white' :
                      'bg-gray-500 text-white'
                    }`}>
                    {projectData.status === 'IN_PROGRESS' ? 'In progress' :
                      projectData.status === 'COMPLETED' ? 'Completed' :
                        projectData.status}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
              {[
                { key: 'members', label: 'Members', icon: '👥' },
                { key: 'tasks', label: 'Tasks', icon: '📋' },
                { key: 'posts', label: 'Discussion', icon: '💬' },
                { key: 'about', label: 'Information', icon: 'ℹ️' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as 'members' | 'tasks' | 'posts' | 'about')}
                  className={`${activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          {/* Members Tab */}
          {activeTab === 'members' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Members dự án</h2>

                {/* Add Member Button - only show if user can manage project */}
                {isProjectManager() && (
                  <button
                    onClick={handleOpenAddMemberModal}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add members</span>
                  </button>
                )}
              </div>

              {members.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-4xl mb-4">👥</div>
                  <p className="text-gray-500 mb-4">Chưa có thành viên nào trong dự án này</p>

                  {/* Add Member Button for empty state */}
                  {isProjectManager(projectIdString) && (
                    <button
                      onClick={handleOpenAddMemberModal}
                      className="inline-flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                    >
                      <Plus className="w-5 h-5" />
                      <span>Add members đầu tiên</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {members.map((member) => {
                    const memberUser = memberProfiles[member.userId] || null;
                    const displayUser = memberUser || { id: member.userId, fullName: `User ${String(member.userId).slice(-6)}` } as any;
                    return (
                      <div key={member.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 flex-1">
                            <div className="flex items-center space-x-3">
                              <UserAvatar
                                user={{ id: displayUser.id, fullName: displayUser.fullName, avatar: displayUser.avatar }}
                                size="lg"
                                clickable={true}
                              />
                              <UserName
                                user={{ id: displayUser.id, fullName: displayUser.fullName }}
                                size="lg"
                                showPosition={false}
                                clickable={true}
                                layout="horizontal"
                              />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                {/* Role Badge with Selector for Managers */}
                                {isProjectManager() ? (
                                  <div className="flex items-center space-x-2">
                                    <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleColor(member.role)}`}>
                                      <span>{getRoleText(member.role)}</span>
                                    </span>
                                    <select
                                      value={member.role}
                                      onChange={(e) => handleMemberRoleChange(member.id, e.target.value as RoleDefault)}
                                      className="text-xs border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-blue-500 focus:border-transparent hover:border-blue-400 transition-colors"
                                      disabled={changingRole[member.id]}
                                      title="Change role"
                                    >
                                      <option value="MEMBER">Members</option>
                                      <option value="MANAGER">Management</option>
                                    </select>
                                    {changingRole[member.id] && (
                                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                                    )}
                                  </div>
                                ) : (
                                  <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleColor(member.role)}`}>
                                    <span>{getRoleText(member.role)}</span>
                                  </span>
                                )}

                              </div>
                              {member.joinDate && (
                                <p className="text-xs text-gray-400">
                                  Tham gia: {formatDate(member.joinDate)}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 ml-4">
                            <button
                              onClick={() => memberUser?.id && handleViewProfile(memberUser.id)}
                              className="text-blue-600 hover:text-blue-900 text-sm font-medium whitespace-nowrap"
                            >
                              Xem profile
                            </button>
                            {isProjectManager() && (
                              <button
                                onClick={() => handleDeleteMember(member.id)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium whitespace-nowrap disabled:opacity-50 flex items-center gap-1"
                                disabled={!!deletingMember?.[member.id]}
                              >
                                {deletingMember?.[member.id] ? (
                                  <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Đang xóa...</span>
                                  </>
                                ) : (
                                  <>
                                    <Trash2 className="w-4 h-4" />
                                    <span>Delete</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tasks Tab */}
          {activeTab === 'tasks' && (
            <TaskSection
              targetType="PROJECT"
              targetId={projectIdString}
              title="Project tasks"
            />
          )}

          {/* Posts Tab */}
          {activeTab === 'posts' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Discussion dự án</h2>
              </div>

              {/* Create Post Form */}
              <div className="bg-gray-50 rounded-lg p-4">
                <PostCreateForm
                  visibility="PROJECT"
                  targetId={projectIdString}
                  placeholder="Share an update, ask a question, or start a discussion..."
                  onSuccess={(message) => addToast(message, 'success')}
                  onError={(message) => addToast(message, 'error')}
                />
              </div>

              {/* Posts List */}
              <PostList
                visibility="PROJECT"
                projectId={projectIdString}
                showCreateForm={false}
                onPostEdit={(_post) => addToast('Post editing coming soon!', 'info')}
                onPostDelete={(_post) => addToast('Post deleted!', 'success')}
                onPostViewDetail={(_post) => addToast('Post details coming soon!', 'info')}
              />
            </div>
          )}

          {/* About Tab */}
          {activeTab === 'about' && (
            <ProjectAboutSection
              projectData={projectData}
              members={members}
              canEdit={isProjectManager()}
              onUpdate={handleProjectUpdate}
              onError={handleToastError}
              onSuccess={handleToastSuccess}
            />
          )}
        </div>

        {/* Background Modal */}
        <BackgroundModal
          isOpen={showBackgroundModal}
          onClose={() => setShowBackgroundModal(false)}
          onSuccess={handleToastSuccess}
          onError={handleToastError}
          title={projectData.background ? 'Change cover photo' : 'Add cover photo'}
          targetId={Number(projectData.id)}
          targetName={projectData.name}
          onBackgroundUpdate={handleBackgroundUpdate}
          targetType="PROJECT"
        />

        {/* Add Member Modal */}
        {showAddMemberModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-0 max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">Add members vào dự án</h3>
                <button
                  onClick={handleCloseAddMemberModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={isAddingMember}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Project Info */}
                {projectData && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center space-x-2">
                      <Building className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium text-blue-900">
                        Add members cho dự án: <span className="font-semibold">{projectData.name}</span>
                      </span>
                    </div>
                  </div>
                )}

                {/* Default role for new selections */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Vai trò mặc định khi chọn mới
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value as RoleDefault)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    disabled={isAddingMember}
                  >
                    <option value="MEMBER">Members</option>
                    <option value="MANAGER">Management</option>
                  </select>
                </div>

                {/* User List */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Chọn người dùng ({selectedUsers.length} đã chọn)
                  </label>

                  {availableUsers.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>All users are already members của dự án</p>
                    </div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg content-scroll">
                      {availableUsers.map((user) => (
                        <div
                          key={user.id}
                          className={`flex items-center p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 cursor-pointer ${selectedUsers.some(s => s.userId === user.id) ? 'bg-green-50 border-green-200' : ''
                            }`}
                          onClick={() => !isAddingMember && handleUserToggle(user.id)}
                        >
                          <div className="flex items-center space-x-3 flex-1">
                            <div className="relative">
                              <input
                                type="checkbox"
                                checked={selectedUsers.some(s => s.userId === user.id)}
                                onChange={() => handleUserToggle(user.id)}
                                onClick={(e) => e.stopPropagation()}
                                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                                disabled={isAddingMember}
                              />
                            </div>
                            <div className="flex items-center space-x-3">
                              <UserAvatar
                                user={{ ...user, id: parseInt(user.id) }}
                                size="md"
                                clickable={false}
                              />
                              <UserName
                                user={{ ...user, id: parseInt(user.id) }}
                                size="md"
                                showEmail={true}
                                clickable={false}
                                layout="horizontal"
                              />
                            </div>
                          </div>
                          {/* Per-user role selector when selected */}
                          {selectedUsers.some(s => s.userId === user.id) && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">Vai trò:</span>
                              <select
                                value={selectedUsers.find(s => s.userId === user.id)?.role || 'MEMBER'}
                                onChange={(e) => handleSelectedRoleChange(user.id, e.target.value as RoleDefault)}
                                onClick={(e) => e.stopPropagation()}
                                onMouseDown={(e) => e.stopPropagation()}
                                className="text-xs border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-green-500 focus:border-transparent"
                              >
                                <option value="MEMBER">Members</option>
                                <option value="MANAGER">Management</option>
                              </select>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Selected Users Summary */}
                {selectedUsers.length > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-green-900">
                        Sẽ thêm {selectedUsers.length} thành viên với vai trò:
                      </span>
                      <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-md text-xs font-medium border ${getRoleColor(selectedRole as RoleDefault)}`}>
                        <span>{getRoleText(selectedRole as RoleDefault)}</span>
                      </span>
                    </div>
                    <div className="text-sm text-green-700">
                      {selectedUsers
                        .map(sel => availableUsers.find(u => u.id === sel.userId)?.fullName || sel.userId)
                        .join(', ')
                      }
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex space-x-3 p-6 bg-gray-50 border-t border-gray-200">
                <button
                  onClick={handleCloseAddMemberModal}
                  className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  disabled={isAddingMember}
                >
                  Hủy
                </button>
                <button
                  onClick={handleAddMembers}
                  disabled={isAddingMember || selectedUsers.length === 0}
                  className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 font-medium"
                >
                  {isAddingMember ? (
                    <div className="flex items-center justify-center">
                      <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                      Đang thêm...
                    </div>
                  ) : (
                    `Add ${selectedUsers.length} members`
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};