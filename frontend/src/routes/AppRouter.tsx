import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';

import { AppShell } from '../components/layout/AppShell';
import { AuthLayout } from '../pages/auth/AuthLayout';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { BadgesWorkspacePage } from '../pages/badges/BadgesWorkspacePage';
import { AccountantDashboardPage } from '../pages/dashboards/AccountantDashboardPage';
import { AdminDashboardPage } from '../pages/dashboards/AdminDashboardPage';
import { SuperAdminDashboardPage } from '../pages/dashboards/SuperAdminDashboardPage';
import { MembersPage } from '../pages/management/MembersPage';
import { OrganizationSettingsPage } from '../pages/management/OrganizationSettingsPage';
import { SettingsPage } from '../pages/management/SettingsPage';
import { UsersPage } from '../pages/management/UsersPage';
import { ProfilePage } from '../pages/profile/ProfilePage';
import { ReportsPage } from '../pages/reports/ReportsPage';
import { ScanningPage } from '../pages/scanning/ScanningPage';
import { NotFoundPage } from '../pages/shared/NotFoundPage';
import { ProtectedRoute, RoleGuard, RootRedirect } from './RouteGuards';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />

        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route
            element={
              <AppShell>
                <Outlet />
              </AppShell>
            }
          >
            <Route path="/profile" element={<ProfilePage />} />

            <Route element={<RoleGuard roles={['super_admin', 'admin']} />}>
              <Route path="/dashboard" element={<Navigate to="/dashboard/admin" replace />} />
              <Route path="/dashboard/admin" element={<AdminDashboardPage />} />
              <Route path="/management/members" element={<MembersPage />} />
              <Route path="/management/org-settings" element={<OrganizationSettingsPage />} />
              <Route path="/badges" element={<BadgesWorkspacePage />} />
              <Route path="/scanner" element={<ScanningPage />} />
              <Route path="/management/settings" element={<SettingsPage />} />
            </Route>

            <Route element={<RoleGuard roles={['super_admin']} />}>
              <Route path="/dashboard/super-admin" element={<SuperAdminDashboardPage />} />
              <Route path="/management/users" element={<UsersPage />} />
            </Route>

            <Route element={<RoleGuard roles={['super_admin', 'admin', 'accountant']} />}>
              <Route path="/reports" element={<ReportsPage />} />
            </Route>

            <Route element={<RoleGuard roles={['accountant']} />}>
              <Route path="/dashboard/accountant" element={<AccountantDashboardPage />} />
            </Route>

            <Route path="/management/departments" element={<Navigate to="/management/org-settings" replace />} />
            <Route path="/management/positions" element={<Navigate to="/management/org-settings" replace />} />
            <Route path="/management/scan-points" element={<Navigate to="/management/org-settings" replace />} />
            <Route path="/management/scan-limits" element={<Navigate to="/management/org-settings" replace />} />
            <Route path="/badges/templates" element={<Navigate to="/badges" replace />} />
            <Route path="/badges/designer" element={<Navigate to="/badges" replace />} />
            <Route path="/badges/preview" element={<Navigate to="/badges" replace />} />
            <Route path="/badges/printing" element={<Navigate to="/badges" replace />} />
            <Route path="/badges/bulk" element={<Navigate to="/badges" replace />} />
            <Route path="/scanner/result" element={<Navigate to="/scanner" replace />} />
            <Route path="/scanner/history" element={<Navigate to="/scanner" replace />} />
            <Route path="/reports/dashboard" element={<Navigate to="/reports" replace />} />
            <Route path="/reports/scans" element={<Navigate to="/reports" replace />} />
            <Route path="/reports/members" element={<Navigate to="/reports" replace />} />
            <Route path="/reports/export" element={<Navigate to="/reports" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
