import type { ProjectResponse } from '../types';
import type { ProjectStatus, PriorityLevel } from '../../../shared';

/**
 * Calculate project progress based on status
 */
export const calculateProjectProgress = (project: ProjectResponse): number => {
  switch (project.status) {
    case 'NOT_STARTED':
      return 0;
    case 'IN_PROGRESS':
      // Calculate based on dates if available
      if (project.startDate && project.endDate) {
        const start = new Date(project.startDate);
        const end = new Date(project.endDate);
        const now = new Date();
        
        const totalDuration = end.getTime() - start.getTime();
        const elapsed = now.getTime() - start.getTime();
        
        if (totalDuration <= 0) return 50;
        
        const progress = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
        return Math.round(progress);
      }
      return 50; // Default for in-progress without dates
    case 'COMPLETED':
      return 100;
    case 'ON_HOLD':
      return 25; // Assume some progress was made
    case 'CANCELLED':
      return 0;
    default:
      return 0;
  }
};

/**
 * Check if project is overdue
 */
export const isProjectOverdue = (project: ProjectResponse): boolean => {
  if (!project.endDate || project.status === 'COMPLETED') {
    return false;
  }
  
  const endDate = new Date(project.endDate);
  const now = new Date();
  
  return endDate < now && project.status !== 'COMPLETED';
};

/**
 * Get days until project deadline
 */
export const getDaysUntilDeadline = (project: ProjectResponse): number | null => {
  if (!project.endDate) {
    return null;
  }
  
  const endDate = new Date(project.endDate);
  const now = new Date();
  const diffTime = endDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

/**
 * Get project duration in days
 */
export const getProjectDuration = (project: ProjectResponse): number | null => {
  if (!project.startDate || !project.endDate) {
    return null;
  }
  
  const start = new Date(project.startDate);
  const end = new Date(project.endDate);
  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return Math.max(0, diffDays);
};

/**
 * Check if project is active (started but not completed)
 */
export const isProjectActive = (project: ProjectResponse): boolean => {
  return project.status === 'IN_PROGRESS';
};

/**
 * Check if project is completed
 */
export const isProjectCompleted = (project: ProjectResponse): boolean => {
  return project.status === 'COMPLETED';
};

/**
 * Check if project is cancelled
 */
export const isProjectCancelled = (project: ProjectResponse): boolean => {
  return project.status === 'CANCELLED';
};

/**
 * Get project status priority for sorting
 */
export const getProjectStatusPriority = (status: ProjectStatus): number => {
  const priorities = {
    'IN_PROGRESS': 1,
    'NOT_STARTED': 2,
    'ON_HOLD': 3,
    'COMPLETED': 4,
    'CANCELLED': 5
  };
  
  return priorities[status] || 6;
};

/**
 * Get project priority weight for sorting
 */
export const getProjectPriorityWeight = (priority: PriorityLevel): number => {
  const weights = {
    'URGENT': 1,
    'CRITICAL': 2,
    'HIGH': 3,
    'MEDIUM': 4,
    'LOW': 5
  };
  
  return weights[priority] || 6;
};

/**
 * Format project duration
 */
export const formatProjectDuration = (days: number): string => {
  if (days === 0) return 'Same day';
  if (days === 1) return '1 day';
  if (days < 7) return `${days} days`;
  if (days < 30) return `${Math.round(days / 7)} weeks`;
  if (days < 365) return `${Math.round(days / 30)} months`;
  return `${Math.round(days / 365)} years`;
};

/**
 * Get project urgency level
 */
export const getProjectUrgency = (project: ProjectResponse): 'low' | 'medium' | 'high' | 'critical' => {
  const daysUntilDeadline = getDaysUntilDeadline(project);
  const isOverdue = isProjectOverdue(project);
  
  if (isOverdue) return 'critical';
  if (!daysUntilDeadline) return 'low';
  
  if (daysUntilDeadline <= 3) return 'critical';
  if (daysUntilDeadline <= 7) return 'high';
  if (daysUntilDeadline <= 14) return 'medium';
  return 'low';
};

/**
 * Sort projects by priority and urgency
 */
export const sortProjectsByPriority = (projects: ProjectResponse[]): ProjectResponse[] => {
  return [...projects].sort((a, b) => {
    // First by status (active projects first)
    const statusDiff = getProjectStatusPriority(a.status) - getProjectStatusPriority(b.status);
    if (statusDiff !== 0) return statusDiff;
    
    // Then by priority
    const priorityDiff = getProjectPriorityWeight(a.priority) - getProjectPriorityWeight(b.priority);
    if (priorityDiff !== 0) return priorityDiff;
    
    // Finally by deadline (soonest first)
    const aDays = getDaysUntilDeadline(a);
    const bDays = getDaysUntilDeadline(b);
    
    if (aDays === null && bDays === null) return 0;
    if (aDays === null) return 1;
    if (bDays === null) return -1;
    
    return aDays - bDays;
  });
};

/**
 * Get project statistics
 */
export const getProjectStats = (projects: ProjectResponse[]) => {
  const stats = {
    total: projects.length,
    notStarted: 0,
    inProgress: 0,
    completed: 0,
    onHold: 0,
    cancelled: 0,
    overdue: 0,
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
    urgent: 0
  };
  
  projects.forEach(project => {
    // Count by status
    stats[project.status.toLowerCase() as keyof typeof stats]++;
    
    // Count by priority
    stats[project.priority.toLowerCase() as keyof typeof stats]++;
    
    // Count overdue
    if (isProjectOverdue(project)) {
      stats.overdue++;
    }
  });
  
  return stats;
};

/**
 * Filter projects by multiple criteria
 */
export const filterProjects = (
  projects: ProjectResponse[],
  filters: {
    searchTerm?: string;
    status?: ProjectStatus | 'all';
    priority?: PriorityLevel | 'all';
    overdue?: boolean;
    active?: boolean;
  }
): ProjectResponse[] => {
  return projects.filter(project => {
    // Search term filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const matchesName = project.name.toLowerCase().includes(searchLower);
      const matchesDescription = project.description?.toLowerCase().includes(searchLower);
      
      if (!matchesName && !matchesDescription) {
        return false;
      }
    }
    
    // Status filter
    if (filters.status && filters.status !== 'all') {
      if (project.status !== filters.status) {
        return false;
      }
    }
    
    // Priority filter
    if (filters.priority && filters.priority !== 'all') {
      if (project.priority !== filters.priority) {
        return false;
      }
    }
    
    // Overdue filter
    if (filters.overdue !== undefined) {
      const isOverdue = isProjectOverdue(project);
      if (filters.overdue !== isOverdue) {
        return false;
      }
    }
    
    // Active filter
    if (filters.active !== undefined) {
      const isActive = isProjectActive(project);
      if (filters.active !== isActive) {
        return false;
      }
    }
    
    return true;
  });
};

