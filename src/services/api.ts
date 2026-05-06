import axios, { AxiosError, AxiosInstance } from 'axios';
import { ENV } from '@/config/env';
import { storage } from '@/utils/storage';
import { router } from 'expo-router';

const api: AxiosInstance = axios.create({
  baseURL: ENV.API_URL,
  timeout: 60000,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await storage.clearAll();
      router.replace('/(auth)/login');
    }
    return Promise.reject(error);
  }
);

export default api;