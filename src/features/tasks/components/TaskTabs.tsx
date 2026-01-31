import React from 'react';

type TabType = 'all' | 'my-tasks' | 'assigned';

interface TaskTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const TaskTabs: React.FC<TaskTabsProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { key: 'all' as const, label: 'All tasks', description: 'View all tasks in the system' },
    { key: 'my-tasks' as const, label: 'My tasks', description: 'Tasks assigned to me' },
    { key: 'assigned' as const, label: 'Tasks I assigned', description: 'Tasks I created/assigned' }
  ];

  return (
    <div className="theme-card mb-8 overflow-hidden">
      <div className="theme-divider">
        <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`${activeTab === tab.key
                ? 'border-purple-500 dark:border-purple-400 text-purple-600 dark:text-purple-400 font-semibold'
                : 'border-transparent theme-text-tertiary hover:theme-text-secondary hover:border-gray-300 dark:hover:border-gray-600 font-medium'
                } whitespace-nowrap py-4 px-1 border-b-2 text-sm transition-all duration-300 ease-in-out relative group`}
            >
              <span className="relative z-10">{tab.label}</span>
              {activeTab === tab.key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-400 via-purple-500 to-purple-600 animate-pulse"></span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="px-6 py-4 bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/10 dark:to-blue-900/10">
        <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">
          {tabs.find(tab => tab.key === activeTab)?.description}
        </p>
      </div>
    </div>
  );
};
