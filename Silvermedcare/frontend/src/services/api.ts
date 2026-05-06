import axios from 'axios';

const normalizedBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: normalizedBaseUrl || undefined,
  timeout: 30000,
});

export const apiPath = (path: string) => (normalizedBaseUrl ? path : path);

export const apiBaseUrl = normalizedBaseUrl;
