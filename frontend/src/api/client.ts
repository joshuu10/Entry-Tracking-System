import axios from 'axios';

import { AUTH_STORAGE_KEY, API_BASE_URL } from '../utils/constants';
import { readStorageItem } from '../utils/storage';

type PersistedAuth = {
  token: string | null;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const auth = readStorageItem<PersistedAuth>(AUTH_STORAGE_KEY);

  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }

  return config;
});
