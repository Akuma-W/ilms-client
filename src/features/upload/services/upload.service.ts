import { clientApiClient } from '@/lib/api/client-api-client';
import type { UploadManyResult, UploadResponse, UploadResult } from '@/types/upload';

interface StorageUploadResponse {
  path: string;
  url: string;
  fileUrl?: string;
  key?: string;
}

// Maps storage upload response into standardized UploadResponse payload
function mapUploadPayload(payload: StorageUploadResponse): UploadResponse {
  return {
    url: payload.url || payload.fileUrl || '',
    key: payload.path || payload.key || '',
  };
}

// Universal file upload service communicating with MinIO storage controller
export const uploadService = {
  // Uploads a single file via FormData to the specified storage folder
  async uploadFile(formData: FormData, folder: string = 'general'): Promise<UploadResult> {
    try {
      const res = await clientApiClient<StorageUploadResponse>(
        `/storage/upload?folder=${encodeURIComponent(folder)}`,
        {
          method: 'POST',
          body: formData,
        },
      );

      if (res.success === false || !res.data) {
        return {
          success: false,
          message: res.message || 'Tải lên tệp thất bại',
          data: null,
        };
      }

      return {
        success: true,
        data: mapUploadPayload(res.data),
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Tải lên tệp thất bại',
        data: null,
      };
    }
  },

  // Uploads multiple files in a single multipart request
  async uploadFiles(files: File[], folder: string = 'general'): Promise<UploadManyResult> {
    try {
      const formData = new FormData();
      for (const file of files) {
        formData.append('files', file);
      }

      const res = await clientApiClient<StorageUploadResponse[]>(
        `/storage/upload-many?folder=${encodeURIComponent(folder)}`,
        {
          method: 'POST',
          body: formData,
        },
      );

      if (res.success === false || !res.data) {
        return {
          success: false,
          message: res.message || 'Tải lên tệp thất bại',
          data: [],
        };
      }

      const list = Array.isArray(res.data)
        ? res.data
        : (Object.values(res.data) as StorageUploadResponse[]);

      return {
        success: true,
        data: list.map(mapUploadPayload),
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Tải lên tệp thất bại',
        data: [],
      };
    }
  },
};
