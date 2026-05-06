import  api  from './api';

export interface AddCommentPayload {
  content_id: number;
  comment_text: string;
  comment_to?: number; // optional: user_id this comment is directed to
}

export const commentService = {
  async add(payload: AddCommentPayload) {
    try {
      const { data } = await api.post('/api/comment/add', payload);
      return { success: true, data };
    } catch (e: any) {
      return {
        success: false,
        message: e?.response?.data?.message || 'Failed to add comment',
      };
    }
  },

  async getByContentId(contentId: number) {
    try {
      const { data } = await api.get(`/api/comment/${contentId}`);
      return { success: true, data: data?.data || [] };
    } catch (e: any) {
      return {
        success: false,
        data: [],
        message: e?.response?.data?.message || 'Failed to fetch comments',
      };
    }
  },
};

export default commentService;