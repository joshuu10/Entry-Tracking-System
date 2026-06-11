import axios from 'axios';

import type { ApiErrorPayload } from '../api/types';

export function getValidationErrors(error: unknown): string[] {
  if (!axios.isAxiosError<ApiErrorPayload>(error) || !error.response?.data?.errors) {
    return [];
  }
  return Object.values(error.response.data.errors).flat();
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const validation = getValidationErrors(error);
    if (validation.length) {
      return validation.join(' ');
    }
    return error.response?.data?.message || error.message || fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export function isNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}
