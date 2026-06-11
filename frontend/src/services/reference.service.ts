import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import type { Department, Position, ScanPoint } from '../api/types';
import { unwrapPayload } from './helpers';

type RefPayload = {
  name: string;
  description?: string | null;
  status?: 'active' | 'inactive';
};

export const referenceService = {
  async getDepartments(): Promise<Department[]> {
    const response = await apiClient.get<Department[]>(API_ENDPOINTS.departments);
    return unwrapPayload<Department[]>(response.data);
  },
  async createDepartment(payload: RefPayload): Promise<Department> {
    const response = await apiClient.post<Department>(API_ENDPOINTS.departments, payload);
    return unwrapPayload<Department>(response.data);
  },
  async updateDepartment(id: number, payload: RefPayload): Promise<Department> {
    const response = await apiClient.put<Department>(`${API_ENDPOINTS.departments}/${id}`, payload);
    return unwrapPayload<Department>(response.data);
  },
  async deleteDepartment(id: number): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.departments}/${id}`);
  },
  async getPositions(): Promise<Position[]> {
    const response = await apiClient.get<Position[]>(API_ENDPOINTS.positions);
    return unwrapPayload<Position[]>(response.data);
  },
  async createPosition(payload: RefPayload): Promise<Position> {
    const response = await apiClient.post<Position>(API_ENDPOINTS.positions, payload);
    return unwrapPayload<Position>(response.data);
  },
  async updatePosition(id: number, payload: RefPayload): Promise<Position> {
    const response = await apiClient.put<Position>(`${API_ENDPOINTS.positions}/${id}`, payload);
    return unwrapPayload<Position>(response.data);
  },
  async deletePosition(id: number): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.positions}/${id}`);
  },
  async getScanPoints(): Promise<ScanPoint[]> {
    const response = await apiClient.get<ScanPoint[]>(API_ENDPOINTS.scanPoints);
    return unwrapPayload<ScanPoint[]>(response.data);
  },
  async createScanPoint(payload: RefPayload): Promise<ScanPoint> {
    const response = await apiClient.post<ScanPoint>(API_ENDPOINTS.scanPoints, payload);
    return unwrapPayload<ScanPoint>(response.data);
  },
  async updateScanPoint(id: number, payload: RefPayload): Promise<ScanPoint> {
    const response = await apiClient.put<ScanPoint>(`${API_ENDPOINTS.scanPoints}/${id}`, payload);
    return unwrapPayload<ScanPoint>(response.data);
  },
  async deleteScanPoint(id: number): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.scanPoints}/${id}`);
  },
};
