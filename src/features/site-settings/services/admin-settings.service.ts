import { clientApiClient } from '@/lib/api/client-api-client';
import type { SiteSettingRecord, SiteSettingSection, SiteSettingsMap } from '@/types/site-settings';

export const adminSettingsService = {
  // Lists all 8 site setting records for Admin CMS management
  async getAllRecords(): Promise<SiteSettingRecord[]> {
    const res = await clientApiClient<SiteSettingRecord[]>('/admin/settings');
    if (res.success === false || !res.data) {
      throw new Error(res.message || 'Không thể tải cấu hình giao diện');
    }
    return Array.isArray(res.data) ? res.data : Object.values(res.data);
  },

  // Saves changes for a specific appearance section and purges backend cache
  async updateSection<K extends SiteSettingSection>(
    section: K,
    value: SiteSettingsMap[K],
  ): Promise<SiteSettingRecord> {
    const res = await clientApiClient<SiteSettingRecord>(`/admin/settings/${section}`, {
      method: 'PATCH',
      body: JSON.stringify({ value }),
    });
    if (res.success === false || !res.data) {
      throw new Error(res.message || 'Không thể lưu cấu hình giao diện');
    }
    return res.data;
  },

  // Restores a setting section back to built-in system defaults
  async resetSection(section: SiteSettingSection): Promise<SiteSettingRecord> {
    const res = await clientApiClient<SiteSettingRecord>(`/admin/settings/${section}/reset`, {
      method: 'POST',
    });
    if (res.success === false || !res.data) {
      throw new Error(res.message || 'Không thể khôi phục cấu hình mặc định');
    }
    return res.data;
  },
};
