import React from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { ToastNotification } from '../features/notifications';
import { useProfileStore } from '../features/profile';
import { useNavigationActions, ErrorBoundary, clearAllApplicationData } from '../shared';
import { LogOut } from "lucide-react";
import { useAuthStore } from "../features/auth";

type MainLayoutVariant = 'default' | 'messages';

interface MainLayoutProps {
  children: React.ReactNode;
  variant?: MainLayoutVariant;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children, variant = 'default' }) => {
  const { user, fetchProfile } = useProfileStore();
  const { logout, accessToken } = useAuthStore();
  const { handleGoToLogin } = useNavigationActions();
  const [showLogoutModal, setShowLogoutModal] = React.useState(false);

  const userName = user?.fullName || 'User';
  const userAvatar = user?.avatar;
  const userEmail = user?.email || 'No email available';

  // Ensure current user's profile is loaded into store when app/page loads
  React.useEffect(() => {
    if (accessToken && !user) {
      fetchProfile().catch(() => { });
    }
  }, [accessToken]);

  const confirmLogout = async () => {
    try {
      // Call logout API to invalidate session on server
      await logout();
    } catch (error) {
      console.error('Logout API call failed:', error);
    }

    // Clear all application data (stores, caches, storage)
    await clearAllApplicationData();

    setShowLogoutModal(false);
    handleGoToLogin();
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const isMessageVariant = variant === 'messages';

  return (
    <div className={`min-h-screen relative overflow-x-hidden ${isMessageVariant
      ? 'bg-gradient-to-br from-purple-50 via-red-50 to-green-50 dark:from-purple-950 dark:via-gray-900 dark:to-green-950 flex flex-col h-screen overflow-hidden'
      : 'bg-gradient-to-br from-purple-50 via-white to-purple-50 dark:from-purple-950 dark:via-gray-900 dark:to-purple-950'
      }`}>
      {/* Background accents */}
      <div className="absolute -left-32 -top-32 w-72 h-72 bg-purple-200 dark:bg-purple-900 rounded-full blur-[96px] opacity-50 dark:opacity-30 pointer-events-none z-0" />
      <div className="absolute -right-24 top-10 w-64 h-64 bg-purple-300 dark:bg-purple-800 rounded-full blur-[96px] opacity-40 dark:opacity-20 pointer-events-none z-0" />
      <div className="absolute -right-36 -bottom-30 w-96 h-96 bg-purple-200 dark:bg-purple-900 rounded-full blur-[110px] opacity-40 dark:opacity-20 pointer-events-none z-0" />

      {/* Fixed Top Navbar */}
      <Navbar
        userName={userName}
        userAvatar={userAvatar}
        userEmail={userEmail}
        setShowLogoutModal={setShowLogoutModal}
      />

      {/* Main Layout Container - messages: full màn hình dưới navbar */}
      <div className={`relative z-10 ${isMessageVariant
        ? 'flex min-h-0 flex-1 flex-col overflow-hidden'
        : 'pt-[4.7rem] pb-8 sm:pb-10 lg:pb-12'
        }`}>
        <div className={`${isMessageVariant
          ? 'flex h-full w-full flex-1 flex-col overflow-hidden px-0 pt-[4.2rem]'
          : 'mx-auto max-w-[120rem] px-4 sm:px-6 lg:px-8 xl:px-10'
          }`}>
          {/* Main Content Area */}
          <div className={`w-full ${isMessageVariant
            ? 'flex min-h-0 flex-1 flex-col'
            : 'grid grid-cols-1 gap-0 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr] lg:gap-8 xl:gap-10 items-start'
            }`}>
            {/* Left Sidebar - Hidden on mobile, shown on desktop */}
            {!isMessageVariant && (
              <aside className="hidden lg:block sticky top-[calc(4.7rem+1rem)] self-start">
                <div className="w-full">
                  <ErrorBoundary>
                    <Sidebar />
                  </ErrorBoundary>
                </div>
              </aside>
            )}

            {/* Main Content */}
            <main className={`flex-1 min-w-0 w-full flex flex-col ${isMessageVariant
              ? 'items-stretch h-full overflow-hidden'
              : 'items-start'
              }`}>
              <div className={`w-full ${isMessageVariant
                ? 'max-w-none mx-0 flex-1 flex h-full overflow-hidden'
                : ''
                }`}>
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl dark:shadow-purple-900/20 p-6 m-4 max-w-sm w-full animate-slideUp">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                <LogOut className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 text-center mb-2">
              Confirm sign out
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-center mb-6">
              Are you sure you want to sign out of FlowX?
            </p>

            <div className="flex space-x-3">
              <button
                onClick={cancelLogout}
                className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg font-medium transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 px-4 py-2 text-white bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 rounded-lg font-medium transition-colors duration-200"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <ToastNotification />
    </div>
  );
}; 
