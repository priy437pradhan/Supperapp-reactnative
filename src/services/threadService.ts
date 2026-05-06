import  api from './api';

export interface AddThreadPayload {
  content_id: number;
  version_number: number;
  thread_headline: string;
  thread_description: string;
  thread_attachments: Array<{ url: string; mime: string }>;
}

export const threadService = {
  async add(payload: AddThreadPayload) {
    try {
      const { data } = await api.post('/api/thread/add', payload);
      return { success: true, data, message: data?.msg };
    } catch (e: any) {
      return {
        success: false,
        message: e?.response?.data?.message || 'Failed to add thread',
      };
    }
  },
};

export default threadService;