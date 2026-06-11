import { DashboardOverview } from '../../components/dashboard/DashboardOverview';

export function AccountantDashboardPage() {
  return (
    <DashboardOverview
      role="accountant"
      title="Dashboard"
      subtitle="Scan statistics, trends, and recent activity for reporting."
    />
  );
}
