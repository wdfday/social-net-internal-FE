import React, { useState } from 'react';
import { Search, Users, ChevronDown, FileText, Settings, Bell, X, UserPlus, Info, Edit2, Shield, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { UserAvatar } from '../../../shared';
import { useUserPresence } from '../../../shared';
import type { ConversationResponse } from '../types';
import { AddMembersModal } from './AddMembersModal';
import { EditMemberModal } from './EditMemberModal';
import { useConversationFiles } from '../hooks';

interface Member {
    id: string;
    userId: string;
    role: string;
    nickname?: string;
}

interface MemberUser {
    id: string;
    fullName: string;
    avatar?: string;
    position?: string;
}

interface ConversationDetailsDrawerProps {
    conversation: ConversationResponse | null;
    isOpen: boolean;
    onClose: () => void;
    members: Member[];
    membersLoading: boolean;
    memberUsers: Map<string, MemberUser>;
    currentUserId: string | null;
    currentUserFullName?: string;
    onRemoveMember: (memberId: string) => void;
    onLeaveGroup: (memberId: string) => void;
    onAddMember: (userId: string) => Promise<void>;
    onUpdateMember?: (memberId: string, data: { role?: string; nickname?: string }) => Promise<void>;
}

export const ConversationDetailsDrawer: React.FC<ConversationDetailsDrawerProps> = ({
    conversation,
    isOpen,
    onClose,
    members,
    membersLoading,
    memberUsers,
    currentUserId,
    currentUserFullName,
    onRemoveMember,
    onLeaveGroup,
    onAddMember,
    onUpdateMember
}) => {
    const navigate = useNavigate();
    const { isUserOnline } = useUserPresence();
    const [showAddMembersModal, setShowAddMembersModal] = useState(false);
    const [editingMember, setEditingMember] = useState<Member | null>(null);
    
    const [expandedSections, setExpandedSections] = useState({
        members: true,
        media: false,
        privacy: false
    });
    
    // Fetch conversation files
    const { files, isLoading: filesLoading, hasMore, loadMore } = useConversationFiles({
        conversationId: conversation?.id || null,
        enabled: isOpen && expandedSections.media
    });



    if (!isOpen || !conversation) return null;

    // Get display name for conversation
    const getConversationDisplayName = (conv: ConversationResponse) => {
        if (conv.conversationType === 'DIRECT' && currentUserFullName) {
            const names = conv.name.split(' & ');
            if (names.length === 2) {
                return names[0] === currentUserFullName ? names[1] : names[0];
            }
        }
        return conv.name;
    };

    // For DIRECT conversations, find the other user from members prop
    const otherMember = conversation.conversationType === 'DIRECT'
        ? members.find(m => String(m.userId) !== currentUserId)
        : null;
    const otherUserId = otherMember?.userId;
    const isOtherUserOnline = otherUserId ? isUserOnline(otherUserId) : false;

    // Check if current user is admin
    const currentMember = members.find(m => String(m.userId) === currentUserId);
    const isCurrentUserAdmin = currentMember?.role === 'Admin';

    return (
        <div className="w-full xl:w-80 flex-shrink-0 h-full bg-white dark:bg-gray-800 rounded-none sm:rounded-xl xl:rounded-2xl shadow-none sm:shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col transition-all duration-300 ease-in-out">
            {/* Header with Avatar and Name */}
            <div className="px-4 sm:px-5 py-5 sm:py-6 flex flex-col items-center border-b border-gray-200 dark:border-gray-700 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
                <div
                    className={`relative mb-4 ${conversation.conversationType === 'DIRECT' ? 'cursor-pointer group' : ''}`}
                    onClick={() => {
                        if (conversation.conversationType === 'DIRECT' && otherUserId) {
                            navigate(`/profile/${otherUserId}`);
                        }
                    }}
                >
                    <UserAvatar
                        user={{
                            id: otherUserId || conversation.id,
                            fullName: getConversationDisplayName(conversation),
                            avatar: conversation.avatar
                        }}
                        size="xl"
                        showOnlineStatus={conversation.conversationType === 'DIRECT' && !!otherUserId}
                        clickable={conversation.conversationType === 'DIRECT'}
                    />
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-1 text-center">
                    {getConversationDisplayName(conversation)}
                </h2>
                {conversation.conversationType === 'DIRECT' && (
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                        <span className={`inline-block w-2 h-2 rounded-full ${isOtherUserOnline ? 'bg-green-500' : 'bg-gray-500'}`}></span>
                        {isOtherUserOnline ? 'Active now' : 'Offline'}
                    </p>
                )}
                {conversation.conversationType === 'GROUP' && (
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                        {members.length} members
                    </p>
                )}

                {/* Search button */}
                <button className="mt-4 w-full bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg py-2.5 px-4 flex items-center justify-center gap-2 transition-all duration-200 border border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md">
                    <Search className="w-4 h-4" />
                    <span className="text-sm font-medium">Search in conversation</span>
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
                {/* Members Section (for GROUP) or Profile Button (for DIRECT) */}
                {conversation.conversationType === 'GROUP' ? (
                    <div className="border-b border-slate-200/50 dark:border-slate-700/50">
                        <button
                            onClick={() => setExpandedSections(prev => ({ ...prev, members: !prev.members }))}
                            className="w-full px-4 sm:px-5 py-4 flex items-center justify-between hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 rounded-lg"
                        >
                            <div className="flex items-center gap-2">
                                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Members</span>
                                <span className="text-xs text-gray-600 dark:text-gray-300">({members.length})</span>
                            </div>
                            <ChevronDown
                                className={`w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${expandedSections.members ? 'rotate-180' : ''}`}
                            />
                        </button>
                        {expandedSections.members && (
                            <div className="px-4 sm:px-5 pb-4 space-y-2 max-h-96 overflow-y-auto">
                                {membersLoading ? (
                                    <div className="text-sm text-gray-600 dark:text-gray-300 text-center py-4">Loading members...</div>
                                ) : members.length === 0 ? (
                                    <div className="text-sm text-gray-600 dark:text-gray-300 text-center py-4">No members</div>
                                ) : (
                                    members.map(m => {
                                        const memberUser = memberUsers.get(m.userId);
                                        const isMemberOnline = isUserOnline(m.userId);
                                        const isCurrentUserMember = String(m.userId) === currentUserId;

                                        return (
                                            <div
                                                key={m.id}
                                                onClick={() => !isCurrentUserMember && navigate(`/profile/${m.userId}`)}
                                                className={`flex items-center justify-between rounded-lg border bg-white dark:bg-gray-800 p-3 transition-all duration-200 ${!isCurrentUserMember
                                                        ? 'border-gray-200 dark:border-gray-700 cursor-pointer hover:border-purple-300 dark:hover:border-purple-500 hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 dark:hover:from-purple-900/10 dark:hover:to-blue-900/10 hover:shadow-md'
                                                        : 'border-gray-200 dark:border-gray-700'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    <div className="relative flex-shrink-0">
                                                        <UserAvatar
                                                            user={{
                                                                id: m.userId,
                                                                fullName: memberUser?.fullName || m.nickname || 'Unknown User',
                                                                avatar: memberUser?.avatar
                                                            }}
                                                            size="md"
                                                            showOnlineStatus={true}
                                                            clickable={!isCurrentUserMember}
                                                        />
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                                                {m.nickname || memberUser?.fullName || 'Unknown User'}
                                                            </span>
                                                            {isCurrentUserMember && (
                                                                <span className="text-xs px-2 py-0.5 rounded-md bg-blue-500 dark:bg-blue-600 text-white font-medium">
                                                                    You
                                                                </span>
                                                            )}
                                                            {!isCurrentUserMember && isMemberOnline && (
                                                                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2 mt-0.5">
                                                            <span className={`text-xs px-2 py-0.5 rounded-md font-medium flex items-center gap-1 ${
                                                                m.role === 'Admin' 
                                                                    ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                                                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                                                            }`}>
                                                                {m.role === 'Admin' ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                                                                {m.role}
                                                            </span>
                                                            {memberUser?.position && (
                                                                <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                                                    {memberUser.position}
                                                                </span>
                                                            )}
                                                            {m.nickname && memberUser?.fullName && (
                                                                <span className="text-xs text-gray-400 dark:text-gray-500 truncate">
                                                                    ({memberUser.fullName})
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {/* Edit button - show for admin or self */}
                                                    {(isCurrentUserAdmin || isCurrentUserMember) && onUpdateMember && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setEditingMember(m);
                                                            }}
                                                            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-2.5 py-1.5 rounded-lg bg-blue-50/60 dark:bg-blue-900/20 hover:bg-blue-100/70 dark:hover:bg-blue-900/30 transition-all duration-200 active:scale-95 flex items-center gap-1"
                                                            title={isCurrentUserAdmin ? "Edit member" : "Edit nickname"}
                                                        >
                                                            <Edit2 className="w-3 h-3" />
                                                            Edit
                                                        </button>
                                                    )}

                                                    {/* Remove button - show for admin on non-admin members */}
                                                    {!isCurrentUserMember && isCurrentUserAdmin && m.role !== 'Admin' && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                if (window.confirm(`Remove ${m.nickname || memberUser?.fullName || 'this member'} from the group?`)) {
                                                                    onRemoveMember(m.id);
                                                                }
                                                            }}
                                                            className="text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 px-2.5 py-1.5 rounded-lg bg-red-50/60 dark:bg-red-900/20 hover:bg-red-100/70 dark:hover:bg-red-900/30 transition-all duration-200 active:scale-95"
                                                            title="Remove member"
                                                        >
                                                            Remove
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <button 
                                    onClick={() => setShowAddMembersModal(true)}
                                    className="w-full mt-3 text-left py-2.5 px-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors duration-200 flex items-center gap-3 border border-slate-200/60 dark:border-slate-700/60"
                                >
                                    <UserPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">Add members</span>
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="px-4 sm:px-5 py-3 border-b border-slate-200/50 dark:border-slate-700/50">
                        <button
                            onClick={() => {
                                if (otherUserId) {
                                    navigate(`/profile/${otherUserId}`);
                                }
                            }}
                            disabled={!otherUserId}
                            className="w-full text-left py-2.5 px-3 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors duration-200 flex items-center gap-3 border border-blue-200/60 dark:border-blue-700/60 bg-blue-50/30 dark:bg-blue-900/10 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">View profile</span>
                        </button>
                    </div>
                )}

                {/* Media & Files Section */}
                <div className="border-b border-slate-200/50 dark:border-slate-700/50">
                    <button
                        onClick={() => setExpandedSections(prev => ({ ...prev, media: !prev.media }))}
                        className="w-full px-4 sm:px-5 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200"
                    >
                        <div className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Media & Files</span>
                            {files.length > 0 && (
                                <span className="text-xs text-gray-600 dark:text-gray-300">({files.length})</span>
                            )}
                        </div>
                        <ChevronDown
                            className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${expandedSections.media ? 'rotate-180' : ''}`}
                        />
                    </button>
                    {expandedSections.media && (
                        <div className="px-4 sm:px-5 pb-4">
                            {filesLoading && files.length === 0 ? (
                                <div className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                                    Loading files...
                                </div>
                            ) : files.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">No media files yet</p>
                            ) : (
                                <div className="space-y-3">
                                    {/* Grid layout for files */}
                                    <div className="grid grid-cols-3 gap-2">
                                        {files.map((file) => (
                                            <a
                                                key={file.id}
                                                href={file.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group relative aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700 hover:ring-2 hover:ring-purple-500 dark:hover:ring-purple-400 transition-all duration-200"
                                            >
                                                {file.type?.startsWith('image/') ? (
                                                    <img
                                                        src={file.url}
                                                        alt={file.name}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                                                    />
                                                ) : file.type?.startsWith('video/') ? (
                                                    <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-600">
                                                        <svg className="w-8 h-8 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                                            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                                                        </svg>
                                                    </div>
                                                ) : (
                                                    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-200 dark:bg-gray-600 p-2">
                                                        <svg className="w-6 h-6 text-gray-500 dark:text-gray-400 mb-1" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                                                        </svg>
                                                        <span className="text-[10px] text-gray-600 dark:text-gray-300 font-medium text-center truncate w-full px-1">
                                                            {file.name.split('.').pop()?.toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}
                                                {/* Hover overlay */}
                                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                                                    <svg className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                    </svg>
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                    {hasMore && (
                                        <button
                                            onClick={loadMore}
                                            disabled={filesLoading}
                                            className="w-full py-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium disabled:opacity-50 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors duration-200"
                                        >
                                            {filesLoading ? 'Loading...' : 'Load more'}
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Privacy & Settings Section */}
                <div className="border-b border-slate-200/50 dark:border-slate-700/50">
                    <button
                        onClick={() => setExpandedSections(prev => ({ ...prev, privacy: !prev.privacy }))}
                        className="w-full px-4 sm:px-5 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-200"
                    >
                        <div className="flex items-center gap-2">
                            <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Privacy & Settings</span>
                        </div>
                        <ChevronDown
                            className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${expandedSections.privacy ? 'rotate-180' : ''}`}
                        />
                    </button>
                    {expandedSections.privacy && (
                        <div className="px-4 sm:px-5 pb-4 space-y-2">
                            <button className="w-full text-left py-2.5 px-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors duration-200 flex items-center gap-3">
                                <Bell className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                                <span className="text-sm text-gray-700 dark:text-gray-300">Mute notifications</span>
                            </button>
                            {conversation.conversationType === 'GROUP' && (
                                <button
                                    onClick={() => {
                                        const me = members.find(cm => String(cm.userId) === currentUserId);
                                        if (me && window.confirm('Are you sure you want to leave this group?')) {
                                            onLeaveGroup(me.id);
                                        }
                                    }}
                                    className="w-full text-left py-2.5 px-3 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200 flex items-center gap-3"
                                >
                                    <X className="w-4 h-4 text-red-600 dark:text-red-400" />
                                    <span className="text-sm text-red-600 dark:text-red-400 font-medium">Leave group</span>
                                </button>
                            )}
                            <button className="w-full text-left py-2.5 px-3 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200 flex items-center gap-3">
                                <X className="w-4 h-4 text-red-600 dark:text-red-400" />
                                <span className="text-sm text-red-600 dark:text-red-400">Block</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Members Modal */}
            {conversation && (
                <AddMembersModal
                    isOpen={showAddMembersModal}
                    onClose={() => setShowAddMembersModal(false)}
                    existingMemberIds={members.map(m => m.userId)}
                    onAddMember={async (userId) => {
                        await onAddMember(userId);
                        setShowAddMembersModal(false);
                    }}
                />
            )}

            {/* Edit Member Modal */}
            {editingMember && onUpdateMember && (
                <EditMemberModal
                    isOpen={true}
                    onClose={() => setEditingMember(null)}
                    member={editingMember}
                    memberUser={memberUsers.get(editingMember.userId)}
                    isAdmin={isCurrentUserAdmin}
                    isSelf={String(editingMember.userId) === currentUserId}
                    onUpdate={async (data) => {
                        await onUpdateMember(editingMember.id, data);
                        setEditingMember(null);
                    }}
                />
            )}
        </div>
    );
};
