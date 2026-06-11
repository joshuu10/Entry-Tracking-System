import { DashboardOverview } from '../../components/dashboard/DashboardOverview';

export function SuperAdminDashboardPage() {
  return (
    <DashboardOverview
      role="super_admin"
      title="Dashboard"
      subtitle="Full system operational overview with live scan analytics."
    />
  );
}
