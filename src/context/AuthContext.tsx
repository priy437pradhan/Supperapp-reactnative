import React, { createContext, useEffect, useState, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import { storage } from '@/utils/storage';
import { authService } from '@/services/authService';
import { User } from '@/types/auth';
import { ROLE } from '@/utils/constants';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (
    username: string,
    password: string
  ) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue>({} as AuthContextValue);

const decodeUser = (token: string): User | null => {
  try {
    const decoded = jwtDecode<any>(token);
    return {
      user_id: decoded?.user_id ?? '0',
      email: decoded?.email ?? '',
      name: decoded?.name ?? '',
      phone: decoded?.phone ?? '',
      role_id: decoded?.role_id ?? '',
      role_name: decoded?.role_name ?? '',
      role_data: decoded?.role_data ?? {},
    };
  } catch (e) {
    console.error('Failed to decode token', e);
    return null;
  }
};

const isNetworkError = (err: any) => {
  if (typeof err === 'object' && err?.message) {
    const msg = err.message.toLowerCase();
    if (
      msg.includes('network') ||
      msg.includes('timeout') ||
      msg.includes('fetch')
    ) {
      return true;
    }
  }
  return false;
};

const getErrorMessage = (
  err: any,
  authResult?: { success: boolean; status?: number; message?: string }
) => {
  if (isNetworkError(err)) {
    return 'Network issue detected. Please check your internet connection and try again.';
  }
  if (authResult && !authResult.success) {
    if (authResult.status === 401)
      return 'Invalid credentials. Please check your User ID and password.';
    if (authResult.status === 403) return 'Access denied. Please contact support.';
    if (authResult.status === 429)
      return 'Too many login attempts. Please try again later.';
    if (authResult.status && authResult.status >= 500)
      return 'Server error. Please try again later.';
    return (
      authResult.message ||
      'Invalid credentials. Please check your User ID and password.'
    );
  }
  return 'Login failed. Please try again.';
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount: try to restore session from storage
  useEffect(() => {
    (async () => {
      try {
        const token = await storage.getToken(); // already returns null if expired
        if (token) {
          const decoded = decodeUser(token);
          if (decoded) setUser(decoded);
          else await storage.clearAll();
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    if (!username.trim() || !password.trim()) {
      return { success: false, message: 'User ID and Password are required.' };
    }

    try {
      const res = await authService.login(username, password);

      if (!res.success || !res.data?.access_token) {
        return { success: false, message: getErrorMessage(null, res) };
      }

      const decoded = decodeUser(res.data.access_token);
      if (!decoded) {
        return { success: false, message: 'Invalid token received from server.' };
      }

      // Stringer-only: block all other roles client-side
      if (decoded.role_name !== ROLE.STRINGER) {
        return {
          success: false,
          message: 'This app is only for stringers. Please use the web portal.',
        };
      }

      await storage.setToken(res.data.access_token);
      setUser(decoded);
      return { success: true };
    } catch (err: any) {
      return { success: false, message: getErrorMessage(err) };
    }
  }, []);

  const logout = useCallback(async () => {
    await storage.clearAll();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};