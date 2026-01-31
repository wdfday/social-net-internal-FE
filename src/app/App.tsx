import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Shared components
import { ErrorBoundary, ThemeProvider } from '../shared';

// Auth feature
import { LoginPage, ResetPasswordPage, AuthChecker, GoogleAuthCallback, useAuthStore } from '../features/auth';

// Dashboard feature
import { DashboardPage } from '../features/dashboard';
import { MessagesPageSimple } from '../features/chat';

// Tasks feature  
import { TaskPage, TaskDetailPage } from '../features/tasks';

// Profile feature
import { ProfilePage } from '../features/profile';

// Posts feature
import { PostListPage, PostDetailPage } from '../features/posts';

// Projects feature
import { ProjectDetailPage, ProjectListPage } from '../features/projects';

// Users feature
import { UserListPage } from '../features/users';

// Layout
import { MainLayout } from '../layout';


// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

// Public Route Component (redirect to newsfeed if already authenticated)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" replace />;
};

export const App = () => {
  return (
    <ThemeProvider>
      <Router>
        <AuthChecker>
          <Routes>
            {/* Public routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />
            <Route
              path="/reset-password"
              element={
                <PublicRoute>
                  <ResetPasswordPage />
                </PublicRoute>
              }
            />
            <Route
              path="/auth/google/callback"
              element={<GoogleAuthCallback />}
            />

            {/* Protected routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ErrorBoundary>
                      <DashboardPage />
                    </ErrorBoundary>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/newsfeed"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ErrorBoundary>
                      <PostListPage />
                    </ErrorBoundary>
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/posts/:postId"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ErrorBoundary>
                      <PostDetailPage />
                    </ErrorBoundary>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ProjectListPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <UserListPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/project/:projectId"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ProjectDetailPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/tasks"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <TaskPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tasks/:taskId"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <TaskDetailPage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <ProtectedRoute>
                  <MainLayout variant="messages">
                    <ErrorBoundary>
                      <MessagesPageSimple />
                    </ErrorBoundary>
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ProfilePage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile/:userId"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <ProfilePage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthChecker>
      </Router>
    </ThemeProvider>
  );
}


