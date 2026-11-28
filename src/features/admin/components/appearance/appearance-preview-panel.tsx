'use client';

import { useState } from 'react';
import { Eye, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { EditableAppearanceSection, SiteSettingsMap } from '@/types/site-settings';
import { HomePreviewSection } from './appearance-preview-home-sections';
import {
  BannersPreviewSection,
  BrandPreviewSection,
  ContactPreviewSection,
  LegalPreviewSection,
} from './appearance-preview-sections';

interface AppearancePreviewPanelProps {
  activeTab: EditableAppearanceSection;
  settings: SiteSettingsMap;
}

// Scrollable sticky live preview panel showing 100% of edited CMS content, icons, and colors
export function AppearancePreviewPanel({ activeTab, settings }: AppearancePreviewPanelProps) {
  const [darkPreview, setDarkPreview] = useState(false);

  return (
    <Card className="xl:sticky xl:top-20 overflow-hidden border-border">
      <CardHeader className="py-3.5 px-4 border-b border-border flex flex-row items-center justify-between space-y-0 bg-muted/30">
        <div className="flex items-center gap-2">
          <Eye className="size-4 text-primary" />
          <CardTitle className="text-sm font-bold">Xem trước trực tiếp</CardTitle>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setDarkPreview((v) => !v)}
          className="h-8 gap-1.5 text-xs"
        >
          {darkPreview ? (
            <Moon className="size-3.5 text-indigo-400" />
          ) : (
            <Sun className="size-3.5 text-amber-500" />
          )}
          <span>{darkPreview ? 'Nền Tối' : 'Nền Sáng'}</span>
        </Button>
      </CardHeader>

      <CardContent
        data-testid="appearance-preview-scroll-body"
        className={cn(
          'p-4 transition-colors space-y-4 max-h-[calc(100vh-10rem)] overflow-y-auto',
          darkPreview ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900',
        )}
      >
        {activeTab === 'brand' && (
          <BrandPreviewSection brand={settings.brand} darkPreview={darkPreview} />
        )}

        {activeTab === 'banners' && (
          <BannersPreviewSection banners={settings.banners} darkPreview={darkPreview} />
        )}

        {activeTab === 'home' && (
          <HomePreviewSection home={settings.home} darkPreview={darkPreview} />
        )}

        {activeTab === 'contact' && (
          <ContactPreviewSection contact={settings.contact} darkPreview={darkPreview} />
        )}

        {(activeTab === 'terms' || activeTab === 'privacy') && (
          <LegalPreviewSection
            doc={activeTab === 'terms' ? settings.terms : settings.privacy}
            darkPreview={darkPreview}
          />
        )}
      </CardContent>
    </Card>
  );
}
