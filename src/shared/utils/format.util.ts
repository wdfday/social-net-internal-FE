/**
 * Consolidated formatting utilities
 */
import type { RoleDefault } from "../types";

export const formatTimeAgo = (date: string | Date) => {
    // Handle invalid/null dates
    if (!date) {
        console.warn('[formatTimeAgo] Invalid date:', date);
        return 'Just now';
    }

    const now = new Date();
    const messageDate = typeof date === 'string' ? new Date(date) : date;

    // Check if date is valid
    if (isNaN(messageDate.getTime())) {
        console.warn('[formatTimeAgo] Invalid date format:', date);
        return 'Just now';
    }

    const diff = now.getTime() - messageDate.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) {
        return 'Just now';
    } else if (minutes < 60) {
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (hours < 24) {
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (days < 7) {
        return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
        return messageDate.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
};

export const formatDate = (dateString?: string | Date | null) => {
    if (!dateString) return 'Not specified';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN');
    } catch {
        return 'Invalid date';
    }
};

export const formatDateLong = (dateString: string | undefined) => {
    if (!dateString) return 'Not updated';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch {
        return 'Invalid date';
    }
};

// ===== STATUS UTILITIES =====

export const getTaskStatusColor = (status: string) => {
    switch (status) {
        case 'TO_DO': return 'bg-gray-100 text-gray-800';
        case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800';
        case 'COMPLETED': return 'bg-green-100 text-green-800';
        case 'CANCELLED': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

export const getTaskStatusText = (status: string) => {
    switch (status) {
        case 'TO_DO': return 'To do';
        case 'IN_PROGRESS': return 'In progress';
        case 'COMPLETED': return 'Completed';
        case 'CANCELLED': return 'Cancelled';
        default: return status;
    }
};


export const getProjectStatusColor = (status: string) => {
    switch (status) {
        case 'NOT_STARTED': return 'bg-gray-100 text-gray-800';
        case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800';
        case 'COMPLETED': return 'bg-green-100 text-green-800';
        case 'ON_HOLD': return 'bg-yellow-100 text-yellow-800';
        case 'CANCELLED': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

export const getProjectStatusText = (status: string) => {
    switch (status) {
        case 'NOT_STARTED': return 'To do';
        case 'IN_PROGRESS': return 'In progress';
        case 'COMPLETED': return 'Completed';
        case 'ON_HOLD': return 'Pause';
        case 'CANCELLED': return 'Cancelled';
        default: return status;
    }
};

// Generic status utilities for backward compatibility
export const getStatusColor = (status: string | null | undefined, type?: 'task' | 'user' | 'project') => {
    if (!status) return 'bg-gray-100 text-gray-800';

    // Use specific function based on type
    if (type === 'task') return getTaskStatusColor(status);
    if (type === 'user') return getUserStatusColor(status);
    if (type === 'project') return getProjectStatusColor(status);

    // Fallback for generic status handling
    switch (status.toLowerCase()) {
        case 'active': return 'bg-green-100 text-green-800';
        case 'inactive': return 'bg-red-100 text-red-800';
        case 'pending': return 'bg-yellow-100 text-yellow-800';
        case 'blocked': return 'bg-red-100 text-red-800';
        case 'deleted': return 'bg-gray-100 text-gray-800';
        case 'to_do': return 'bg-gray-100 text-gray-800';
        case 'in_progress': return 'bg-blue-100 text-blue-800';
        case 'completed': return 'bg-green-100 text-green-800';
        case 'cancelled': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

export const getStatusText = (status: string, type?: 'task' | 'user' | 'project') => {
    // Use specific function based on type
    if (type === 'task') return getTaskStatusText(status);
    if (type === 'user') return getUserStatusText(status);
    if (type === 'project') return getProjectStatusText(status);

    // Fallback for generic status handling
    const statusMap: { [key: string]: string } = {
        'NOT_STARTED': 'To do',
        'TO_DO': 'To do',
        'IN_PROGRESS': 'In progress',
        'COMPLETED': 'Completed',
        'ON_HOLD': 'Pause',
        'CANCELLED': 'Cancelled',
        'ACTIVE': 'Active',
        'INACTIVE': 'Inactive',
        'SUSPENDED': 'On hold',
        'pending': 'Pending approval',
        'blocked': 'Locked',
        'deleted': 'Deleted'
    };
    return statusMap[status] || status;
};

// ===== PRIORITY UTILITIES =====

export const getTaskPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
        case 'low': return 'text-green-600';
        case 'medium': return 'text-yellow-600';
        case 'high': return 'text-red-600';
        default: return 'text-gray-600';
    }
};

export const getTaskPriorityText = (priority: string) => {
    switch (priority?.toLowerCase()) {
        case 'low': return 'Low';
        case 'medium': return 'Medium';
        case 'high': return 'Cao';
        default: return priority || 'Not specified';
    }
};

export const getProjectPriorityColor = (priority: string) => {
    switch (priority) {
        case 'LOW': return 'bg-green-100 text-green-800';
        case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
        case 'HIGH': return 'bg-orange-100 text-orange-800';
        case 'URGENT': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

export const getProjectPriorityText = (priority: string) => {
    switch (priority) {
        case 'LOW': return 'Low';
        case 'MEDIUM': return 'Medium';
        case 'HIGH': return 'Cao';
        case 'URGENT': return 'Urgent';
        default: return priority;
    }
};

// Generic priority utilities
export const getPriorityColor = (priority: string, type?: 'task' | 'project') => {
    if (type === 'task') return getTaskPriorityColor(priority);
    if (type === 'project') return getProjectPriorityColor(priority);

    // Fallback for both formats
    const colors = {
        high: 'text-red-600 bg-red-100',
        HIGH: 'bg-red-100 text-red-800',
        medium: 'text-yellow-600 bg-yellow-100',
        MEDIUM: 'bg-yellow-100 text-yellow-800',
        low: 'text-green-600 bg-green-100',
        LOW: 'bg-green-100 text-green-800',
        URGENT: 'bg-red-100 text-red-800'
    };
    return colors[priority as keyof typeof colors] || colors.medium;
};

export const getPriorityText = (priority: string, type?: 'task' | 'project') => {
    if (type === 'task') return getTaskPriorityText(priority);
    if (type === 'project') return getProjectPriorityText(priority);

    const priorityMap: { [key: string]: string } = {
        'HIGH': 'Cao',
        'MEDIUM': 'Medium',
        'LOW': 'Low',
        'URGENT': 'Urgent',
        'high': 'Cao',
        'medium': 'Medium',
        'low': 'Low'
    };
    return priorityMap[priority] || priority;
};

// ===== COLOR UTILITIES =====

export const getStatColor = (color: string) => {
    const colors = {
        blue: 'from-blue-500 to-blue-600',
        green: 'from-green-500 to-green-600',
        orange: 'from-orange-500 to-orange-600',
        purple: 'from-purple-500 to-purple-600'
    };
    return colors[color as keyof typeof colors] || colors.blue;
};

export const getAvatarGradient = (name: string) => {
    const gradients = [
        'from-blue-500 to-purple-600',
        'from-green-500 to-teal-600',
        'from-yellow-500 to-orange-600',
        'from-pink-500 to-rose-600',
        'from-indigo-500 to-blue-600',
        'from-red-500 to-pink-600'
    ];
    const index = name.charCodeAt(0) % gradients.length;
    return gradients[index];
};

// ===== FILE UTILITIES =====

export const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return '🖼️';
    if (file.type.startsWith('video/')) return '🎬';
    if (file.type.includes('pdf')) return '📄';
    if (file.type.includes('document') || file.type.includes('msword')) return '📝';
    if (file.type.includes('spreadsheet') || file.type.includes('excel')) return '📊';
    if (file.type.includes('zip') || file.type.includes('rar')) return '📦';
    return '📁';
};

// ===== REACTION UTILITIES =====

export const getReactionIcon = (type: string): string => {
    switch (type.toUpperCase()) {
        case 'LIKE': return '👍';
        case 'LOVE': return '❤️';
        case 'HAHA': return '😂';
        case 'WOW': return '😮';
        case 'SAD': return '😢';
        case 'ANGRY': return '😠';
        default: return '👍';
    }
};

export const formatReactionText = (type: string, count: number): string => {
    const reactions = {
        LIKE: 'like',
        LOVE: 'love',
        HAHA: 'laugh',
        WOW: 'surprised',
        SAD: 'sad',
        ANGRY: 'angry'
    };

    return reactions[type.toUpperCase() as keyof typeof reactions] || type;
};

export const normalizeReactionCounts = (reactionCounts: any): Record<string, number> => {
    if (!reactionCounts) return {};

    // Handle both enum keys and string keys
    const normalized: Record<string, number> = {};
    Object.entries(reactionCounts).forEach(([key, value]) => {
        // Convert enum keys (e.g., "ReactionType.LIKE") to string keys (e.g., "LIKE")
        const normalizedKey = key.includes('.') ? key.split('.').pop() || key : key;
        normalized[normalizedKey.toUpperCase()] = Number(value) || 0;
    });

    return normalized;
};



export const getRoleText = (role: RoleDefault) => {
    const roleMap: Record<RoleDefault, string> = {
        'MANAGER': 'Management',
        'MEMBER': 'Members',
        'USER': 'User'
    };
    return roleMap[role] || role;
};

export const getRoleColor = (role: RoleDefault) => {
    const colorMap: Record<RoleDefault, string> = {
        'MANAGER': 'bg-yellow-100 text-yellow-800 border-yellow-200',
        'MEMBER': 'bg-blue-100 text-blue-800 border-blue-200',
        'USER': 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colorMap[role] || 'bg-gray-100 text-gray-800 border-gray-200';
};
