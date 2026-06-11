import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import type { ScanLog, ScanRequestPayload, ScanResponse, ScanSettings } from '../api/types';
import { unwrapPayload } from './helpers';

export const scanService = {
  async submitScan(payload: ScanRequestPayload): Promise<ScanResponse> {
    const response = await apiClient.post<ScanResponse>('/scans/record', payload);
    return unwrapPayload<ScanResponse>(response.data);
  },
  async getRecentScans(): Promise<ScanLog[]> {
    const response = await apiClient.get<ScanLog[]>('/scans/history');
    return unwrapPayload<ScanLog[]>(response.data);
  },
  async getSettings(): Promise<ScanSettings[]> {
    const response = await apiClient.get<ScanSettings[]>(API_ENDPOINTS.scanSettings);
    return unwrapPayload<ScanSettings[]>(response.data);
  },
  async createSetting(payload: Omit<ScanSettings, 'id'>): Promise<ScanSettings> {
    const response = await apiClient.post<ScanSettings>(API_ENDPOINTS.scanSettings, payload);
    return unwrapPayload<ScanSettings>(response.data);
  },
  async updateSetting(id: number, payload: Omit<ScanSettings, 'id'>): Promise<ScanSettings> {
    const response = await apiClient.put<ScanSettings>(`${API_ENDPOINTS.scanSettings}/${id}`, payload);
    return unwrapPayload<ScanSettings>(response.data);
  },
  async deleteSetting(id: number): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.scanSettings}/${id}`);
  },
};
