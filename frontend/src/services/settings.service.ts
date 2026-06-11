import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import type { OrganizationSettings } from '../api/types';
import { unwrapPayload } from './helpers';

type OrganizationApiPayload = {
  organization_name: string;
  org_code?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  timezone?: string | null;
};

function toApiPayload(form: OrganizationSettings): OrganizationApiPayload {
  return {
    organization_name: form.org_name.trim(),
    org_code: form.org_code?.trim() || null,
    address: form.address?.trim() || null,
    phone: form.contact_phone?.trim() || null,
    email: form.contact_email?.trim() || null,
    website: form.website?.trim() || null,
    timezone: form.timezone || 'Africa/Dar_es_Salaam',
  };
}

function fromApi(data: Record<string, unknown>): OrganizationSettings {
  return {
    org_name: String(data.organization_name ?? data.org_name ?? ''),
    org_code: String(data.org_code ?? ''),
    contact_email: String(data.email ?? data.contact_email ?? ''),
    contact_phone: String(data.phone ?? data.contact_phone ?? ''),
    address: String(data.address ?? ''),
    timezone: String(data.timezone ?? 'Africa/Dar_es_Salaam'),
    website: data.website ? String(data.website) : undefined,
  };
}

export const settingsService = {
  async getOrganization(): Promise<OrganizationSettings> {
    const response = await apiClient.get<Record<string, unknown>>(API_ENDPOINTS.organizationSettings);
    return fromApi(unwrapPayload<Record<string, unknown>>(response.data));
  },
  async updateOrganization(payload: OrganizationSettings): Promise<OrganizationSettings> {
    const response = await apiClient.put<Record<string, unknown>>(API_ENDPOINTS.organizationSettings, toApiPayload(payload));
    return fromApi(unwrapPayload<Record<string, unknown>>(response.data));
  },
};
