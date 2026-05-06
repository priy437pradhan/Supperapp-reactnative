import api from './api';
import { encodePayload } from '@/utils/encodeUtils';

export interface LoginResponse {
  success: boolean;
  message?: string;
  status?: number;
  data?: { access_token: string };
}

export const authService = {
  async login(username: string, password: string): Promise<LoginResponse> {
    try {
      const payload = { username: username.trim(), password };
      const encoded = encodePayload(payload);

      const { data, status } = await api.post(
        '/api/auth/login',
        { data: encoded },
        { headers: { 'Content-Type': 'application/json' } }
      );

      return {
        success: !!data?.access_token,
        status,
        data: data?.access_token ? { access_token: data.access_token } : undefined,
      };
    } catch (err: any) {
      return {
        success: false,
        status: err?.response?.status,
        message: err?.response?.data?.detail || err?.response?.data?.message,
      };
    }
  },

  async logout() {
    try {
      await api.post('/api/auth/logout', {});
    } catch {
      // ignore
    }
  },
};