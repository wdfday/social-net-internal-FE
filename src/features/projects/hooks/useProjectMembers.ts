import { useState, useCallback, useEffect } from 'react';
import { useProjectMemberStore } from '../stores';
import { userCacheService } from '../../users/services/user-cache.service';
import { userService } from '../../users';
import type { ProjectMemberCreateRequest } from '../types';
import type { RoleDefault, MemberStatus } from '../../../shared';
import type { UserResponse } from '../../users';

interface UseProjectMembersOptions {
    projectId?: string;
    autoFetch?: boolean;
}

export const useProjectMembers = ({ projectId, autoFetch = true }: UseProjectMembersOptions = {}) => {
    const {
        members,
        isLoading,
        error,
        getMembersByProject,
        createProjectMember,
        updateMemberRole,
        updateMemberStatus,
        deleteProjectMember,
        clearMembers
    } = useProjectMemberStore();

    const [localError, setLocalError] = useState<string | null>(null);
    const [memberProfiles, setMemberProfiles] = useState<Record<string, UserResponse | null>>({});
    const [isLoadingProfiles, setIsLoadingProfiles] = useState(false);

    // Load member profiles whenever members change
    useEffect(() => {
        const loadMemberProfiles = async () => {
            if (members.length === 0) {
                setMemberProfiles({});
                return;
            }

            setIsLoadingProfiles(true);
            const ids = Array.from(new Set(members.map(m => String(m.userId)).filter(Boolean)));

            if (ids.length === 0) {
                setIsLoadingProfiles(false);
                return;
            }

            try {
                // Try to get from cache first
                const resultMap = await userCacheService.getUsersByIds(ids);
                const asObject: Record<string, UserResponse | null> = {};

                ids.forEach(id => {
                    asObject[id] = resultMap.get(id) || null;
                });

                // Identify missing users
                const missingIds = ids.filter(id => !asObject[id]);

                if (missingIds.length > 0) {
                    // Fetch missing users individually as fallback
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
                        if (user) {
                            asObject[id] = user;
                            // Update cache
                            userCacheService.updateUserInCache(user);
                        }
                    });
                }

                setMemberProfiles(asObject);
            } catch (err) {
                console.error('Failed to load member profiles:', err);
                // Fallback: try to fetch all individually
                try {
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
                } catch (fallbackErr) {
                    console.error('Fallback profile loading failed:', fallbackErr);
                }
            } finally {
                setIsLoadingProfiles(false);
            }
        };

        loadMemberProfiles();
    }, [members]);

    // Fetch members for a project
    const fetchMembers = useCallback(async (id: string) => {
        try {
            setLocalError(null);
            await getMembersByProject(id);
        } catch (error: any) {
            setLocalError(error.message || 'Failed to fetch members');
        }
    }, [getMembersByProject]);

    // Add member
    const addMember = useCallback(async (request: ProjectMemberCreateRequest) => {
        try {
            setLocalError(null);
            const result = await createProjectMember(request);
            return result;
        } catch (error: any) {
            setLocalError(error.message || 'Failed to add member');
            throw error;
        }
    }, [createProjectMember]);

    // Update role
    const changeMemberRole = useCallback(async (memberId: string, role: RoleDefault) => {
        try {
            setLocalError(null);
            const result = await updateMemberRole(memberId, role);
            return result;
        } catch (error: any) {
            setLocalError(error.message || 'Failed to update member role');
            throw error;
        }
    }, [updateMemberRole]);

    // Update status
    const changeMemberStatus = useCallback(async (memberId: string, status: MemberStatus) => {
        try {
            setLocalError(null);
            const result = await updateMemberStatus(memberId, status);
            return result;
        } catch (error: any) {
            setLocalError(error.message || 'Failed to update member status');
            throw error;
        }
    }, [updateMemberStatus]);

    // Remove member
    const removeMember = useCallback(async (memberId: string) => {
        try {
            setLocalError(null);
            const success = await deleteProjectMember(memberId);
            return success;
        } catch (error: any) {
            setLocalError(error.message || 'Failed to remove member');
            throw error;
        }
    }, [deleteProjectMember]);

    // Auto-fetch when projectId changes
    useEffect(() => {
        if (projectId && autoFetch) {
            // projectId is already a string (UUID), no conversion needed
            fetchMembers(projectId);
        }
    }, [projectId, autoFetch, fetchMembers]);

    return {
        members,
        memberProfiles,
        isLoading: isLoading || isLoadingProfiles,
        error: error || localError,
        fetchMembers,
        addMember,
        changeMemberRole,
        changeMemberStatus,
        removeMember,
        clearMembers
    };
};
