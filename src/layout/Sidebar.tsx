import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProfileStore } from '../features/profile';
import { useProjectStore } from '../features/projects';
import {
  Users,
  Newspaper,
  CalendarCheck,
  ChevronDown,
  Plus,
  LayoutGrid,
  BarChart3,
  PieChart,
  MessageCircle
} from 'lucide-react';
import { useAuthorization, safeFilter, safeSlice, safeMap } from "../shared";
import { getInitials, getAvatarGradient } from "../shared/utils/avatar";

export const Sidebar: React.FC = () => {
  const { user } = useProfileStore();
  const { isGlobalManager, isProjectMember } = useAuthorization();
  const [showAllProjects, setShowAllProjects] = useState(false);

  // project from store
  const { myProjects } = useProjectStore();

  const userName = user?.fullName || 'Người dùng';
  const userAvatar = user?.avatar;

  // Filter projects based on access permissions using safe array operations
  const projects = safeFilter(myProjects, project => {
    if (isGlobalManager()) return true;
    return isProjectMember(Number(project.id));
  });

  const displayedProjects = showAllProjects ? projects : safeSlice(projects, 0, 5);

  const navItemClass =
    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-900 dark:text-gray-100 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/80';
  const iconWrapperClass = 'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg';
  const iconClass = 'h-5 w-5';

  return (
    <div className="w-full rounded-xl border border-gray-200/80 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900/95">
      <div className="flex flex-col gap-1">
        {/* Profile Section */}
        <Link
          to="/profile"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/80"
        >
          <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full ${userAvatar ? '' : `bg-gradient-to-br ${getAvatarGradient(user?.id ?? 'sidebar')}`}`}>
            {userAvatar ? (
              <img src={userAvatar} alt={userName} className="h-full w-full object-cover" />
            ) : (
              <span className="text-sm font-semibold text-white">
                {getInitials(userName)}
              </span>
            )}
          </div>
          <span className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {userName}
          </span>
        </Link>

        {/* Manager Only Section */}
        {isGlobalManager() && (
          <div className="mt-4 pb-1">
            <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Quản lý
            </div>
          </div>
        )}

        {/* Main Navigation */}
        <div className="flex flex-col gap-0.5">
          <Link to="/messages" className={navItemClass}>
            <div className={`${iconWrapperClass} bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400`}>
              <MessageCircle className={iconClass} />
            </div>
            <span>Messages</span>
          </Link>
          <Link to="/users" className={navItemClass}>
            <div className={`${iconWrapperClass} bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300`}>
              <Users className={iconClass} />
            </div>
            <span>Nhân sự</span>
          </Link>
          <Link to="/newsfeed" className={navItemClass}>
            <div className={`${iconWrapperClass} bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300`}>
              <Newspaper className={iconClass} />
            </div>
            <span>Newsfeed</span>
          </Link>
          <Link to="/tasks" className={navItemClass}>
            <div className={`${iconWrapperClass} bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400`}>
              <CalendarCheck className={iconClass} />
            </div>
            <span>Task</span>
          </Link>
        </div>

        {/* Projects Section */}
        <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
          <div className="flex items-center justify-between gap-2 px-3 py-1.5">
            <Link
              to="/projects"
              className="text-sm font-semibold text-gray-900 dark:text-gray-100 hover:underline"
            >
              Dự án của bạn
            </Link>
            <button
              onClick={() => setShowAllProjects(!showAllProjects)}
              className={`flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-[transform,colors] hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-300 ${showAllProjects ? 'rotate-180' : ''}`}
              aria-label={showAllProjects ? 'Thu gọn' : 'Mở rộng'}
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-1 flex flex-col gap-0.5">
            {safeMap(displayedProjects, (project) => (
              <Link
                key={project.id}
                to={`/project/${project.id}`}
                className={navItemClass}
              >
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-semibold text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                  {(project.name || 'P').split(' ').map((w) => w.charAt(0)).join('').substring(0, 2)}
                </div>
                <span className="truncate">{project.name}</span>
              </Link>
            ))}

            {!showAllProjects && projects.length > 5 && (
              <button type="button" onClick={() => setShowAllProjects(true)} className={navItemClass}>
                <div className={`${iconWrapperClass} bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400`}>
                  <Plus className={iconClass} />
                </div>
                <span>Xem thêm {projects.length - 5} dự án</span>
              </button>
            )}

            <Link to="/projects" className={navItemClass}>
              <div className={`${iconWrapperClass} bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400`}>
                <LayoutGrid className={iconClass} />
              </div>
              <span>Tất cả dự án</span>
            </Link>
          </div>
        </div>

        {/* Manager Only Tools */}
        {isGlobalManager() && (
          <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
            <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Công cụ quản lý
            </div>
            <div className="mt-1 flex flex-col gap-0.5">
              <Link to="/reports" className={navItemClass}>
                <div className={`${iconWrapperClass} bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400`}>
                  <BarChart3 className={iconClass} />
                </div>
                <span>Báo cáo</span>
              </Link>
              <Link to="/analytics" className={navItemClass}>
                <div className={`${iconWrapperClass} bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300`}>
                  <PieChart className={iconClass} />
                </div>
                <span>Phân tích</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 