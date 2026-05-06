import api from './api';
import { ENV } from '@/config/env';
export interface PresignedResponse {
  url: string;
  fields: Record<string, string>;
}

export const uploadService = {
  async getPresignedUrl(fileName: string, fileType: string): Promise<PresignedResponse> {
    const { data } = await api.post('/api/common/generate-presigned-url', {
      file_name: fileName,
      file_type: fileType,
    });
    return data;
  },

  /**
   * Upload a local file to S3 using its presigned POST.
   * In RN we pass `{ uri, name, type }` instead of a browser File object.
   */
  async uploadToS3(
    presigned: PresignedResponse,
    file: { uri: string; name: string; type: string },
    onProgress?: (percent: number) => void
  ): Promise<string> {
    const form = new FormData();
    Object.entries(presigned.fields).forEach(([k, v]) => {
      form.append(k, v as string);
    });
    // RN-specific: append a file descriptor
    form.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as any);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', presigned.url);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status === 204 || xhr.status === 201 || xhr.status === 200) {
          resolve(presigned.fields.key);
        } else {
          reject(new Error(`Upload failed: ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Upload network error'));
      xhr.send(form);
    });
  },

 async getDownloadUrl(path: string): Promise<string> {
  try {
    const { data } = await api.post('/api/s3/download-url', { key: path });
    return data?.url || `${ENV.CDN_URL}/${path}`;
  } catch {
    // Fallback: just use CDN URL
    return `${ENV.CDN_URL}/${path}`;
  }
}
};