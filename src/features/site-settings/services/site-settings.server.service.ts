import { serverApiClient } from '@/lib/api/server-api-client';
import type { SiteSettingsMap } from '@/types/site-settings';
import { mergeSiteSettings } from '../utils/site-settings-defaults';

export const siteSettingsServerService = {
  // Fetches all public CMS appearance sections on the server with safe static fallbacks
  async getAll(): Promise<SiteSettingsMap> {
    const result = await serverApiClient<Partial<SiteSettingsMap>>('/site-settings', {
      ignoreAuthError: true,
      next: { revalidate: 30 },
    });
    return mergeSiteSettings(result.data);
  },
};
