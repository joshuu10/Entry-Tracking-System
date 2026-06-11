import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import type { UserRecord } from '../api/types';
import { unwrapPayload } from './helpers';

export const usersService = {
  async getUsers(search?: string): Promise<UserRecord[]> {
    const response = await apiClient.get<UserRecord[]>(API_ENDPOINTS.users, {
      params: search ? { search } : undefined,
    });
    return unwrapPayload<UserRecord[]>(response.data);
  },
  async createUser(payload: Pick<UserRecord, 'name' | 'email' | 'role'> & { status: 'active' | 'inactive'; password: string; phone?: string }): Promise<UserRecord> {
    const response = await apiClient.post<UserRecord>(API_ENDPOINTS.users, payload);
    return unwrapPayload<UserRecord>(response.data);
  },
  async updateUser(userId: number, payload: Pick<UserRecord, 'name' | 'email' | 'role'> & { status: 'active' | 'inactive'; password?: string; phone?: string }): Promise<UserRecord> {
    const response = await apiClient.put<UserRecord>(`${API_ENDPOINTS.users}/${userId}`, payload);
    return unwrapPayload<UserRecord>(response.data);
  },
  async deleteUser(userId: number): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.users}/${userId}`);
  },
};
