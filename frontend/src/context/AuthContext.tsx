import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  getMeApi,
  loginApi,
  logoutApi,
  registerApi,
  type LoginPayload,
  type RegisterPayload,
} from '../api/auth';
import { setUnauthorizedHandler, TOKEN_STORAGE_KEY } from '../api/client';
import type { User } from '../types';
import { isAdmin as checkIsAdmin } from '../utils/auth';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const FOCUS_REFRESH_COOLDOWN_MS = 15_000;

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)),
  );
  const lastRefreshRef = useRef<number>(0);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const logout = useCallback(() => {
    const hasToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
    if (hasToken) {
      void logoutApi().catch(() => undefined);
    }
    clearSession();
  }, [clearSession]);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      lastRefreshRef.current = Date.now();
      const me = await getMeApi();
      setUser(me);
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    function handleStorageChange(event: StorageEvent) {
      if (event.key !== TOKEN_STORAGE_KEY) return;
      if (!event.newValue) {
        setUser(null);
      } else {
        void refreshUser();
      }
    }

    function handleWindowFocus() {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) return;
      if (Date.now() - lastRefreshRef.current < FOCUS_REFRESH_COOLDOWN_MS) {
        return;
      }
      void refreshUser();
    }

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleWindowFocus);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [refreshUser]);

  const login = useCallback(async (payload: LoginPayload): Promise<User> => {
    const res = await loginApi(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken);
    lastRefreshRef.current = Date.now();
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<User> => {
      const res = await registerApi(payload);
      localStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken);
      lastRefreshRef.current = Date.now();
      setUser(res.user);
      return res.user;
    },
    [],
  );

  const isAdmin = useMemo(() => checkIsAdmin(user), [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdmin,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isAdmin, isLoading, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam <AuthProvider>');
  }
  return ctx;
}
