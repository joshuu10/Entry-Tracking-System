import type { UserRole } from '../api/types';

export const APP_NAME = 'Entry Tracking System';
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8000/api';
export const AUTH_STORAGE_KEY = 'entry-tracking.auth';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  accountant: 'Accountant',
};

export const ROLE_HOME: Record<UserRole, string> = {
  super_admin: '/dashboard/super-admin',
  admin: '/dashboard/admin',
  accountant: '/dashboard/accountant',
};

export const STATUS_COLORS = {
  active: 'success',
  inactive: 'default',
  suspended: 'error',
  visitor: 'warning',
  pending: 'warning',
  expired: 'error',
  revoked: 'default',
  granted: 'success',
  denied: 'error',
  duplicate: 'warning',
} as const;
