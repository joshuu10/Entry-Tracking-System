import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import type { Member, MemberFilters } from '../api/types';
import { unwrapPayload } from './helpers';

type MemberMutationPayload = Pick<
  Member,
  'full_name' | 'email' | 'phone' | 'department_id' | 'position_id' | 'status'
>;

export const membersService = {
  async getMembers(filters?: MemberFilters): Promise<Member[]> {
    const response = await apiClient.get<Member[]>(API_ENDPOINTS.members, { params: filters });
    return unwrapPayload<Member[]>(response.data);
  },

  async createMember(payload: MemberMutationPayload): Promise<Member> {
    const response = await apiClient.post<Member>(API_ENDPOINTS.members, payload);
    return unwrapPayload<Member>(response.data);
  },

  async updateMember(memberId: number, payload: Partial<MemberMutationPayload>): Promise<Member> {
    const response = await apiClient.put<Member>(`${API_ENDPOINTS.members}/${memberId}`, payload);
    return unwrapPayload<Member>(response.data);
  },
  async deleteMember(memberId: number): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.members}/${memberId}`);
  },
};
