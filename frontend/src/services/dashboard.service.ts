import { apiClient } from '../api/client';
import type { DashboardSummary } from '../api/types';
import { unwrapPayload } from './helpers';

export const dashboardService = {
  async getOverview(): Promise<DashboardSummary> {
    const response = await apiClient.get<DashboardSummary>('/reports/dashboard');
    return unwrapPayload<DashboardSummary>(response.data);
  },
};
