import { create as createAxiosClient } from 'axios';

export const apiClient = createAxiosClient({
  baseURL: import.meta.env.VITE_API_BASE_URL || undefined,
});
