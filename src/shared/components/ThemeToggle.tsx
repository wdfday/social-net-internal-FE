import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-300 group overflow-hidden"
      title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      aria-label="Toggle theme"
    >
      {/* Sun icon for light mode */}
      <Sun
        className={`absolute w-5 h-5 sm:w-6 sm:h-6 text-amber-500 transition-all duration-300 transform ${
          theme === 'light'
            ? 'rotate-0 scale-100 opacity-100'
            : 'rotate-90 scale-0 opacity-0'
        }`}
      />

      {/* Moon icon for dark mode */}
      <Moon
        className={`absolute w-5 h-5 sm:w-6 sm:h-6 text-purple-400 transition-all duration-300 transform ${
          theme === 'dark'
            ? 'rotate-0 scale-100 opacity-100'
            : '-rotate-90 scale-0 opacity-0'
        }`}
      />
    </button>
  );
};
