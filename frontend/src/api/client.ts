import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const TOKEN_STORAGE_KEY = 'temuin_access_token';

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(
  handler: UnauthorizedHandler | null,
): void {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? '';
      const isLoginRequest = /\/auth\/login(?:$|\?)/.test(requestUrl);
      const authHeader =
        error.config?.headers?.Authorization ??
        error.config?.headers?.authorization;
      const hadToken =
        Boolean(authHeader) ||
        Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));

      if (!isLoginRequest && hadToken) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        unauthorizedHandler?.();
      }
    }
    return Promise.reject(error);
  },
);

interface BackendErrorPayload {
  message?: string | string[];
}

export function extractApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (axios.isAxiosError<BackendErrorPayload>(error)) {
    const rawMessage = error.response?.data?.message;
    if (Array.isArray(rawMessage) && rawMessage.length > 0) {
      return rawMessage.join(', ');
    }
    if (typeof rawMessage === 'string' && rawMessage.trim().length > 0) {
      return rawMessage;
    }
  }
  return fallback;
}

/**
 * Mengubah path relatif foto dari backend (mis. "/uploads/abc.jpg")
 * menjadi URL penuh ke server backend.
 */
export function resolveAssetUrl(
  imageUrl: string | null | undefined,
): string | null {
  if (!imageUrl) {
    return null;
  }
  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }
  const serverOrigin = API_BASE_URL.replace(/\/api\/?$/, '');
  return `${serverOrigin}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}
