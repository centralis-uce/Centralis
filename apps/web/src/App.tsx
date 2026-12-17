import React from 'react';
import { AppShell } from './components/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { StudyWorkspacePage } from './pages/StudyWorkspacePage';

/**
 * Root component. Intentionally stateless: no useState here, so no state
 * update can re-render the whole tree. View selection lives in Zustand.
 */
export const App: React.FC = () => {
  return (
    <AppShell>
      <ProtectedRoute landing={<LandingPage />} fallback={<AuthPage />}>
        <StudyWorkspacePage />
      </ProtectedRoute>
    </AppShell>
  );
};

export default App;
