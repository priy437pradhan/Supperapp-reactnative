import api from './api';

const safeArray = (data: any): any[] => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

export const lookupService = {
  async getPriorities() {
    const { data } = await api.get('/api/priority/');
    return safeArray(data);
  },
  async getLocations() {
    const { data } = await api.get('/api/location/');
    return safeArray(data);
  },
  async getTags() {
    const { data } = await api.get('/api/tag/');
    return safeArray(data);
  },
  async getContentTypes() {
    const { data } = await api.get('/api/content_type/');
    return safeArray(data);
  },
};