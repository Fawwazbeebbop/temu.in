import { readApiBaseUrl } from './api-url';

export const API_BASE_URL = readApiBaseUrl(import.meta.env.VITE_API_URL);
