import React from 'react';
import { Inbox, Search, Database, FileText, Users, Calendar } from 'lucide-react';

export interface EmptyStateProps {
  icon?: 'inbox' | 'search' | 'database' | 'document' | 'users' | 'calendar' | React.ReactNode;
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'inbox',
  title = 'No data',
  description = 'There is no data to display yet.',
  actionText,
  onAction,
  size = 'md',
  className = ''
}) => {
  const sizeClasses = {
    sm: {
      container: 'py-6',
      icon: 'w-8 h-8',
      title: 'text-lg',
      description: 'text-sm',
      button: 'px-3 py-1.5 text-sm'
    },
    md: {
      container: 'py-12',
      icon: 'w-12 h-12',
      title: 'text-xl',
      description: 'text-base',
      button: 'px-4 py-2 text-base'
    },
    lg: {
      container: 'py-16',
      icon: 'w-16 h-16',
      title: 'text-2xl',
      description: 'text-lg',
      button: 'px-6 py-3 text-lg'
    }
  };

  const currentSize = sizeClasses[size];

  const renderIcon = () => {
    if (React.isValidElement(icon)) {
      return icon;
    }

    const iconProps = {
      className: `${currentSize.icon} text-gray-400 dark:text-gray-500 mx-auto`
    };

    switch (icon) {
      case 'search':
        return <Search {...iconProps} />;
      case 'database':
        return <Database {...iconProps} />;
      case 'document':
        return <FileText {...iconProps} />;
      case 'users':
        return <Users {...iconProps} />;
      case 'calendar':
        return <Calendar {...iconProps} />;
      default:
        return <Inbox {...iconProps} />;
    }
  };

  return (
    <div className={`text-center ${currentSize.container} ${className}`}>
      <div className="max-w-md mx-auto">
        {renderIcon()}

        <h3 className={`mt-4 font-semibold text-gray-900 dark:text-gray-100 ${currentSize.title}`}>
          {title}
        </h3>

        <p className={`mt-2 text-gray-500 dark:text-gray-400 ${currentSize.description}`}>
          {description}
        </p>

        {actionText && onAction && (
          <button
            onClick={onAction}
            className={`
              mt-6 inline-flex items-center justify-center
              bg-primary-600 text-white font-medium rounded-md
              hover:bg-primary-700 focus:outline-none focus:ring-2 
              focus:ring-offset-2 focus:ring-primary-500
              transition-colors duration-200
              ${currentSize.button}
            `}
          >
            {actionText}
          </button>
        )}
      </div>
    </div>
  );
};

