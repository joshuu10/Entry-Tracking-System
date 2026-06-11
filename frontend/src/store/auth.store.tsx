import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { AuthUser, LoginPayload, UserRole } from '../api/types';
import { authService } from '../services/auth.service';
import { AuthContext, type AuthContextValue } from './auth.context';
import { AUTH_STORAGE_KEY } from '../utils/constants';
import { readStorageItem, removeStorageItem, writeStorageItem } from '../utils/storage';

type PersistedAuth = { token: string | null; user: AuthUser | null };

export function AuthProvider({ children }: { children: ReactNode }) {
  const persisted = readStorageItem<PersistedAuth>(AUTH_STORAGE_KEY);
  const [user, setUser] = useState<AuthUser | null>(persisted?.user ?? null);
  const [token, setToken] = useState<string | null>(persisted?.token ?? null);
  const [isBootstrapping, setIsBootstrapping] = useState(Boolean(persisted?.token));

  useEffect(() => {
    if (!persisted?.token) return;
    authService
      .getCurrentUser()
      .then((nextUser) => {
        setUser(nextUser);
        writeStorageItem(AUTH_STORAGE_KEY, { token: persisted.token, user: nextUser });
      })
      .catch(() => {
        setToken(null);
        setUser(null);
        removeStorageItem(AUTH_STORAGE_KEY);
      })
      .finally(() => setIsBootstrapping(false));
  }, [persisted?.token]);

  const login = useCallback(async (payload: LoginPayload) => {
    const result = await authService.login(payload);
    setToken(result.token);
    setUser(result.user);
    writeStorageItem(AUTH_STORAGE_KEY, { token: result.token, user: result.user });
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
    removeStorageItem(AUTH_STORAGE_KEY);
  }, []);

  const updateSessionUser = useCallback(
    (nextUser: AuthUser) => {
      setUser(nextUser);
      if (token) {
        writeStorageItem(AUTH_STORAGE_KEY, { token, user: nextUser });
      }
    },
    [token],
  );

  const hasRole = useCallback(
    (...roles: UserRole[]) => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user],
  );

  const hasPermission = useCallback(
    (...permissions: string[]) => {
      if (!user) return false;
      return permissions.every((permission) => user.permissions?.includes(permission));
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isBootstrapping,
      login,
      logout,
      updateSessionUser,
      hasRole,
      hasPermission,
    }),
    [hasPermission, hasRole, isBootstrapping, login, logout, token, updateSessionUser, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
