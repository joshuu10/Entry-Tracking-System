import { apiClient } from '../api/client';
import type { Member, ReportChartFilters, ReportChartsData, ReportFilters, ReportsData, ScanLog } from '../api/types';
import { unwrapPayload } from './helpers';

export const reportsService = {
  async getReports(filters: ReportFilters): Promise<ReportsData> {
    const response = await apiClient.get<ReportsData>('/reports/scans', { params: filters });
    return unwrapPayload<ReportsData>(response.data);
  },
  async getScanLogs(filters?: Partial<ReportFilters>): Promise<ScanLog[]> {
    const response = await apiClient.get<ScanLog[]>('/reports/scans', { params: filters });
    return unwrapPayload<ScanLog[]>(response.data);
  },
  async getMemberReport(filters?: Partial<ReportFilters>): Promise<Member[]> {
    const response = await apiClient.get<Member[]>('/reports/members', { params: filters });
    return unwrapPayload<Member[]>(response.data);
  },
  async getCharts(filters?: ReportChartFilters): Promise<ReportChartsData> {
    const response = await apiClient.get<ReportChartsData>('/reports/charts', { params: filters });
    return unwrapPayload<ReportChartsData>(response.data);
  },
};
