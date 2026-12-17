import React from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useUiStore } from '../store/useUiStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
  landing: React.ReactNode;
}

/**
 * Container guard routing between Landing, Auth fallback, and protected Workspace
 * based on Zustand state without react-router-dom.
 * @param props ProtectedRoute children, auth fallback, and landing view.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  fallback,
  landing
}) => {
  const user = useAuthStore((state) => state.user);
  const activeView = useUiStore((state) => state.activeView);

  if (activeView === 'landing') {
    return <>{landing}</>;
  }

  if (activeView === 'auth' || !user) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
