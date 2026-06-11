import { createContext } from 'react';

import type { AuthUser, LoginPayload, UserRole } from '../api/types';

export type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  updateSessionUser: (user: AuthUser) => void;
  hasRole: (...roles: UserRole[]) => boolean;
  hasPermission: (...permissions: string[]) => boolean;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
