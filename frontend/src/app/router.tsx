import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/widgets/layout/AppLayout';
import { LoginPage } from '@/pages/login/LoginPage';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { AnalyticsPage } from '@/pages/analytics/AnalyticsPage';
import { UsersPage } from '@/pages/users/UsersPage';
import { BuildingsPage } from '@/pages/buildings/BuildingsPage';
import { EventsPage } from '@/pages/events/EventsPage';
import { AuditPage } from '@/pages/audit/AuditPage';
import { ROUTES } from '@/shared/config/constants';
import { isAuthenticated } from '@/features/auth/model';

function ProtectedRoute({ children }: { children: React.ReactElement }) {
  return isAuthenticated() ? children : <Navigate to={ROUTES.login} replace />;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path={ROUTES.dashboard} element={<DashboardPage />} />
        <Route path={ROUTES.analytics} element={<AnalyticsPage />} />
        <Route path={ROUTES.users} element={<UsersPage />} />
        <Route path={ROUTES.buildings} element={<BuildingsPage />} />
        <Route path={ROUTES.events} element={<EventsPage />} />
        <Route path={ROUTES.audit} element={<AuditPage />} />
      </Route>
      <Route path="*" element={<Navigate to={ROUTES.dashboard} replace />} />
    </Routes>
  );
}
