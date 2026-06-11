import { apiClient } from '../api/client';
import { API_ENDPOINTS } from '../api/endpoints';
import type {
  AuthResponse,
  AuthUser,
  ForgotPasswordPayload,
  LoginPayload,
  ResetPasswordPayload,
  UpdatePasswordPayload,
  UpdateProfilePayload,
} from '../api/types';
import { unwrapPayload } from './helpers';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(API_ENDPOINTS.auth.login, payload);
    const result = unwrapPayload<AuthResponse>(response.data);

    // Backward-compatible normalization when backend returns JsonResource wrappers.
    if (result.user && typeof result.user === 'object' && 'data' in (result.user as object)) {
      return {
        ...result,
        user: (result.user as unknown as { data: AuthUser }).data,
      };
    }

    return result;
  },

  async logout(): Promise<void> {
    await apiClient.post(API_ENDPOINTS.auth.logout);
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
    await apiClient.post(API_ENDPOINTS.auth.forgotPassword, payload);
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<void> {
    await apiClient.post(API_ENDPOINTS.auth.resetPassword, payload);
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiClient.get<AuthUser>(API_ENDPOINTS.auth.me);
    return unwrapPayload<AuthUser>(response.data);
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
    const response = await apiClient.put<AuthUser>(API_ENDPOINTS.auth.profile, payload);
    return unwrapPayload<AuthUser>(response.data);
  },

  async updatePassword(payload: UpdatePasswordPayload): Promise<void> {
    await apiClient.put(API_ENDPOINTS.auth.password, payload);
  },
};
