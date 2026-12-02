import { createContext, useCallback, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import api, { clearToken, getToken, setToken } from '../services/api';
import type { Role, User } from '../types';

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}
export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: Exclude<Role, 'ADMIN'>;
}
interface AuthResponse {
  user: User;
  token: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  setUser: Dispatch<SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    api.get<{ user: User }>('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('renteasy:logout', onLogout);
    return () => window.removeEventListener('renteasy:logout', onLogout);
  }, []);

  const login = useCallback(async ({ email, password, remember }: LoginPayload) => {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password, remember: Boolean(remember) });
    setToken(data.token, Boolean(remember));
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    setToken(data.token, false);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

/** For pages behind ProtectedRoute, where a user is guaranteed to exist */
export const useRequiredUser = (): User => {
  const { user } = useAuth();
  if (!user) throw new Error('useRequiredUser must be used on an authenticated route');
  return user;
};
