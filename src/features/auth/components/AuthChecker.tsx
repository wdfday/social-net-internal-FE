import React, { useEffect } from 'react';
import { useAuthStore } from '../stores';
import { useNotificationStore } from '../../notifications';
import { useProfileStore } from '../../profile';
import { useProjectStore } from '../../projects';
import { userPresenceService } from '../../users';

interface AuthCheckerProps {
  children: React.ReactNode;
}

export const AuthChecker: React.FC<AuthCheckerProps> = ({ children }) => {
  const { checkAuthStatus, isLoading, isAuthenticated, accessToken, fetchUserRoles } = useAuthStore();
  const { connectWebSocket, disconnectWebSocket, reset: resetNotifications } = useNotificationStore();
  const { fetchProfile } = useProfileStore();
  const { fetchMyProjects } = useProjectStore();

  // Load user data in background without blocking UI  
  const loadUserDataInBackground = async () => {
    try {
      // Step 1: Load user roles first (most important for authorization)
      await fetchUserRoles();
      
      // Step 2: Load profile
      await fetchProfile();
      
      // Step 3: Load projects
      // Small delay to avoid overwhelming the server
      setTimeout(async () => {
        try {
          await fetchMyProjects();
        } catch (error) {
          console.error('Error loading secondary data:', error);
        }
      }, 1000); // Longer delay for AuthChecker to avoid conflict with login
      
    } catch (error) {
      console.error('Error loading user data:', error);
      // Continue anyway - user can still use the app
    }
  };

  useEffect(() => {
    checkAuthStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle WebSocket connection and data loading based on authentication status
  useEffect(() => {
    if (isAuthenticated && accessToken) {
      console.log('[AuthChecker] 🔐 User authenticated, setting up WebSocket...');
      
      // Request notification permission
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
      
      // Disconnect first to avoid multiple connections
      disconnectWebSocket();
      
      // Connect to WebSocket
      console.log('[AuthChecker] 🔌 Connecting WebSocket with token...');
      connectWebSocket(accessToken);
      
      // Initialize user presence service after WebSocket connection
      setTimeout(() => {
        console.log('[AuthChecker] 👤 Initializing user presence service...');
        userPresenceService.init();
      }, 1000);

      // Load user data in background after authentication
      loadUserDataInBackground();
    } else {
      console.log('[AuthChecker] 🔓 User not authenticated, disconnecting...');
      // Disconnect WebSocket and reset notifications when not authenticated
      disconnectWebSocket();
      resetNotifications();
      
      // Cleanup user presence service
      userPresenceService.cleanup();
    }

    // Cleanup on unmount
    return () => {
      console.log('[AuthChecker] 🧹 Cleaning up on unmount...');
      disconnectWebSocket();
      userPresenceService.cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, accessToken]);

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-cyan-50">
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-200 via-violet-200 to-pink-200 rounded-xl flex items-center justify-center shadow-lg">
              <img src="/flowx.svg" alt="FlowX Logo" className="w-12 h-12" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">FlowX</h1>
          <div className="flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
          <p className="text-gray-600 mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}; 