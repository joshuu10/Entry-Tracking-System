import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import type { Badge, BadgeFilters, BadgeTemplate, BadgeTemplateCreatePayload } from '../api/types';
import { unwrapPayload } from './helpers';

export const badgesService = {
  async getBadges(filters?: BadgeFilters): Promise<Badge[]> {
    const response = await apiClient.get<Badge[]>(API_ENDPOINTS.badges, { params: filters });
    return unwrapPayload<Badge[]>(response.data);
  },
  async getTemplates(): Promise<BadgeTemplate[]> {
    const response = await apiClient.get<BadgeTemplate[]>(API_ENDPOINTS.badgeTemplates);
    return unwrapPayload<BadgeTemplate[]>(response.data);
  },
  async createTemplate(payload: BadgeTemplateCreatePayload): Promise<BadgeTemplate> {
    const response = await apiClient.post<BadgeTemplate>(API_ENDPOINTS.badgeTemplates, payload);
    return unwrapPayload<BadgeTemplate>(response.data);
  },
  async updateTemplate(id: number, payload: BadgeTemplateCreatePayload): Promise<BadgeTemplate> {
    const response = await apiClient.put<BadgeTemplate>(`${API_ENDPOINTS.badgeTemplates}/${id}`, payload);
    return unwrapPayload<BadgeTemplate>(response.data);
  },
  async deleteTemplate(id: number): Promise<void> {
    await apiClient.delete(`${API_ENDPOINTS.badgeTemplates}/${id}`);
  },
  async uploadTemplateLogo(file: File): Promise<{ path: string; url: string }> {
    const formData = new FormData();
    formData.append('logo', file);
    const response = await apiClient.post<{ path: string; url: string }>(`${API_ENDPOINTS.badgeTemplates}/logo`, formData);
    return unwrapPayload<{ path: string; url: string }>(response.data);
  },
  async generateBadge(memberId: number, templateId: number): Promise<Badge> {
    const response = await apiClient.post<Badge>(`${API_ENDPOINTS.members}/${memberId}/badges/generate`, {
      template_id: templateId,
    });
    return unwrapPayload<Badge>(response.data);
  },
  async printMemberBadge(memberId: number, templateId: number): Promise<Blob> {
    const response = await apiClient.post(`${API_ENDPOINTS.badges}/print-member`, {
      member_id: memberId,
      template_id: templateId,
    }, { responseType: 'blob' });
    return response.data as Blob;
  },
  async bulkPrintByGroup(payload: {
    template_id: number;
    scope: 'department' | 'position';
    scope_id: number;
  }): Promise<Blob> {
    const response = await apiClient.post(`${API_ENDPOINTS.badges}/bulk-print-by-group`, payload, {
      responseType: 'blob',
    });
    return response.data as Blob;
  },
};
