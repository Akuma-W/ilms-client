'use client';

import { createContext, useContext } from 'react';
import type { SiteSettingsMap } from '@/types/site-settings';
import { DEFAULT_SITE_SETTINGS } from '../utils/site-settings-defaults';

const SiteSettingsContext = createContext<SiteSettingsMap>(DEFAULT_SITE_SETTINGS);

// Provides hydrated CMS site appearance settings across public layout and client components
export function SiteSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: SiteSettingsMap;
  children: React.ReactNode;
}) {
  return (
    <SiteSettingsContext.Provider value={initialSettings}>{children}</SiteSettingsContext.Provider>
  );
}

// Reads hydrated CMS site settings with built-in fallback
export function useSiteSettings(): SiteSettingsMap {
  return useContext(SiteSettingsContext);
}
