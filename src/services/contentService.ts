import api from './api';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}

const handle = async <T>(req: Promise<any>): Promise<ApiResponse<T>> => {
  try {
    const res = await req;
    return { success: true, data: res.data };
  } catch (err: any) {
    return {
      success: false,
      message:
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        'Request failed',
    };
  }
};

export const contentService = {
  getById: (id: number | string) => handle(api.get(`/api/content/${id}`)),
  getByVersion: (id: number | string, version: number) =>
    handle(api.get(`/api/content/${id}/version/${version}`)),
  create: (payload: any) => handle(api.post('/api/content/', payload)),
  update: (id: number | string, payload: any) =>
    handle(api.put(`/api/content/${id}`, payload)),
 async updateStatus(id: number, payload: Record<string, string>) {
  try {
    const { data } = await api.put(`/api/content/status/${id}`, payload);
    return { success: true, data };
  } catch (e: any) {
    return {
      success: false,
      message: e?.response?.data?.message || 'Failed to update status',
    };
  }
},
};