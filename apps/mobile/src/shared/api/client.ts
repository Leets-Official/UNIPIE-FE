import { create as createAxiosClient } from 'axios';

export const apiClient = createAxiosClient({
  baseURL: process.env.EXPO_PUBLIC_API_BASE_URL || undefined,
});
