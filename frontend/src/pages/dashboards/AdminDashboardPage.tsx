import { DashboardOverview } from '../../components/dashboard/DashboardOverview';

export function AdminDashboardPage() {
  return (
    <DashboardOverview
      role="admin"
      title="Dashboard"
      subtitle="Operational overview for daily entry tracking and scan monitoring."
    />
  );
}
