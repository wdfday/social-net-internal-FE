import React, { useState } from 'react';
import { X, MessageCircle, Users, Hash } from 'lucide-react';
import { UserRoleSelector } from '../../../shared';
import { useConversationStore } from '../stores/conversation-store';
import type { ConversationCreateRequest } from '../types';
import type { UserResponse } from '../../users';
import type { RoleDefault } from '../../../shared';

interface UserWithRole {
  user: UserResponse;
  role: RoleDefault;
}

interface GroupChatCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export const GroupChatCreateModal: React.FC<GroupChatCreateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onError
}) => {
  const { createConversation } = useConversationStore();
  
  const [formData, setFormData] = useState({
    name: ''
  });
  
  const [selectedMembers, setSelectedMembers] = useState<UserWithRole[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle member selection from UserRoleSelector
  const handleMembersChange = (usersWithRoles: UserWithRole[]) => {
    setSelectedMembers(usersWithRoles);
  };

  // Handle form submission
  const handleSubmit = async () => {
    // Validation
    if (!formData.name.trim()) {
      onError('Please enter a group chat name');
      return;
    }

    if (selectedMembers.length === 0) {
      onError('Please select at least one member');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Create conversation request - all members default to "Member" role
      const request: ConversationCreateRequest = {
        name: formData.name.trim(),
        conversationType: 'GROUP',
        members: selectedMembers.map(({ user }) => ({
          userId: user.id,
          role: 'Member'
        }))
      };

      // Set all members to "Member" role by default
      const membersWithRole = selectedMembers.map(({ user }) => ({
        userId: user.id,
        role: 'Member'
      }));

      console.log('[GroupChatCreateModal] Creating conversation with request:', request);
      const createdConversation = await createConversation(request);
      console.log('[GroupChatCreateModal] Create result:', createdConversation);
      
      if (createdConversation) {
        console.log('[GroupChatCreateModal] Success! Closing modal...');
        // Reset form first
        setFormData({ name: '' });
        setSelectedMembers([]);
        
        // Close modal
        onClose();
        
        // Show success message
        onSuccess(`Group chat "${formData.name}" created with ${selectedMembers.length + 1} members!`);
        
        // Small delay to ensure WebSocket event is processed
        setTimeout(() => {
          console.log('[GroupChatCreateModal] Group created successfully:', createdConversation);
        }, 100);
      } else {
        console.error('[GroupChatCreateModal] Failed - createdConversation is undefined');
        onError('Unable to create group chat. Please try again.');
      }
    } catch (err) {
      console.error('Failed to create group chat:', err);
      onError('Unable to create group chat. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle modal close
  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
      // Reset form
      setFormData({ name: '' });
      setSelectedMembers([]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Create Group Chat</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Add members and start chatting</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5 text-gray-400 dark:text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="space-y-5">
            {/* Group Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Group Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Hash className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ name: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Enter group name..."
                  disabled={isSubmitting}
                  autoFocus
                />
              </div>
            </div>

            {/* Member Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Members <span className="text-red-500">*</span>
              </label>
              <UserRoleSelector
                selectedUsers={selectedMembers}
                onUsersChange={handleMembersChange}
                placeholder="Search and add members..."
                maxHeight="240px"
                disabled={isSubmitting}
                showSearch={true}
                size="md"
                layout="compact"
                showUserDetails={false}
                showRoleSelector={false}
                defaultRole="MEMBER"
                className="w-full"
              />
            </div>

            {/* Selected Members Count */}
            {selectedMembers.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Users className="w-4 h-4" />
                <span>{selectedMembers.length + 1} members (including you)</span>
              </div>
            )}

            {/* Group Info */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-100 dark:border-blue-900/30">
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 space-y-1.5">
                  <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100">Group Chat Info</h4>
                  <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                    <li><strong>You will be the Admin</strong> of this group</li>
                    <li>Groups can have up to 100 members</li>
                    <li>All members can send messages</li>
                    <li>Only admins can add/remove members</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 px-4 py-2.5 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg border border-gray-300 dark:border-gray-600 transition-colors disabled:opacity-50"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isSubmitting || !formData.name.trim() || selectedMembers.length === 0}
            className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Creating...
              </>
            ) : (
              <>
                <MessageCircle className="w-4 h-4" />
                Create Group
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
