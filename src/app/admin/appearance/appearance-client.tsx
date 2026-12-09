'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Home,
  Image as ImageIcon,
  MapPin,
  Palette,
  Shield,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import useSWR from 'swr';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppearancePreviewPanel } from '@/features/admin/components/appearance/appearance-preview-panel';
import { BannersSettingsTab } from '@/features/admin/components/appearance/banners-settings-tab';
import { BrandSettingsTab } from '@/features/admin/components/appearance/brand-settings-tab';
import { ContactSettingsTab } from '@/features/admin/components/appearance/contact-settings-tab';
import { HomeSettingsTab } from '@/features/admin/components/appearance/home-settings-tab';
import { LegalSettingsTab } from '@/features/admin/components/appearance/legal-settings-tab';
import { adminSettingsService } from '@/features/site-settings/services/admin-settings.service';
import { mergeSiteSettings } from '@/features/site-settings/utils/site-settings-defaults';
import { cn } from '@/lib/utils';
import type { EditableAppearanceSection, SiteSettingsMap } from '@/types/site-settings';

const APPEARANCE_TABS: {
  value: EditableAppearanceSection;
  label: string;
  icon: typeof Palette;
  activeClass: string;
}[] = [
  {
    value: 'brand',
    label: 'Thương hiệu',
    icon: Sparkles,
    activeClass:
      'data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-sm',
  },
  {
    value: 'banners',
    label: 'Banners',
    icon: ImageIcon,
    activeClass:
      'data-[state=active]:bg-cyan-600 data-[state=active]:text-white data-[state=active]:shadow-sm',
  },
  {
    value: 'home',
    label: 'Trang chủ',
    icon: Home,
    activeClass:
      'data-[state=active]:bg-violet-600 data-[state=active]:text-white data-[state=active]:shadow-sm',
  },
  {
    value: 'contact',
    label: 'Liên hệ & MXH',
    icon: MapPin,
    activeClass:
      'data-[state=active]:bg-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-sm',
  },
  {
    value: 'terms',
    label: 'Điều khoản',
    icon: FileText,
    activeClass:
      'data-[state=active]:bg-amber-600 data-[state=active]:text-white data-[state=active]:shadow-sm',
  },
  {
    value: 'privacy',
    label: 'Bảo mật',
    icon: Shield,
    activeClass:
      'data-[state=active]:bg-rose-600 data-[state=active]:text-white data-[state=active]:shadow-sm',
  },
];

// Admin CMS controller orchestrating 6 colored appearance tabs paired with a Live Preview panel
export function AppearanceClient({ initialTab }: { initialTab?: string } = {}) {
  const router = useRouter();
  const resolvedInitialTab: EditableAppearanceSection =
    initialTab && APPEARANCE_TABS.some((t) => t.value === initialTab)
      ? (initialTab as EditableAppearanceSection)
      : 'brand';
  const [activeTab, setActiveTab] = useState<EditableAppearanceSection>(resolvedInitialTab);
  const [savingSection, setSavingSection] = useState<EditableAppearanceSection | null>(null);
  const [resettingSection, setResettingSection] = useState<EditableAppearanceSection | null>(null);
  const [draftOverrides, setDraftOverrides] = useState<Partial<SiteSettingsMap>>({});

  const {
    data: records,
    isLoading,
    mutate,
  } = useSWR('admin/settings', () => adminSettingsService.getAllRecords());

  const { settingsMap, versionMap } = useMemo(() => {
    const raw: Partial<SiteSettingsMap> = {};
    const versions: Record<string, string> = {};
    if (records) {
      for (const rec of records) {
        (raw as Record<string, unknown>)[rec.key] = rec.value;
        versions[rec.key] = rec.updatedAt;
      }
    }
    return {
      settingsMap: mergeSiteSettings({ ...raw, ...draftOverrides }),
      versionMap: versions,
    };
  }, [draftOverrides, records]);

  const handleDraftChange = <K extends EditableAppearanceSection>(
    section: K,
    val: SiteSettingsMap[K],
  ) => {
    setDraftOverrides((prev) => ({ ...prev, [section]: val }));
  };

  const handleSave = async <K extends EditableAppearanceSection>(
    section: K,
    value: SiteSettingsMap[K],
  ) => {
    setSavingSection(section);
    try {
      await adminSettingsService.updateSection(section, value);
      setDraftOverrides((prev) => {
        const next = { ...prev };
        delete next[section];
        return next;
      });
      await mutate();
      router.refresh();
      toast.success('Đã lưu cấu hình giao diện và cập nhật trang công khai');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Lưu cấu hình thất bại');
    } finally {
      setSavingSection(null);
    }
  };

  const handleReset = async (section: EditableAppearanceSection) => {
    setResettingSection(section);
    try {
      await adminSettingsService.resetSection(section);
      setDraftOverrides((prev) => {
        const next = { ...prev };
        delete next[section];
        return next;
      });
      await mutate();
      router.refresh();
      toast.success('Đã khôi phục cấu hình mặc định');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Khôi phục mặc định thất bại');
    } finally {
      setResettingSection(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
          <Palette className="size-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Quản lý Giao diện &amp; Nội dung CMS
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Chỉnh sửa trực tiếp thương hiệu, banner, nội dung trang chủ, mạng xã hội, bản đồ và pháp
            lý.
          </p>
        </div>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      ) : (
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as EditableAppearanceSection)}
          className="space-y-5"
        >
          <TabsList className="flex flex-wrap h-auto gap-2 bg-muted/60 p-2 rounded-2xl justify-start border border-border">
            {APPEARANCE_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={cn(
                    'gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer',
                    tab.activeClass,
                  )}
                >
                  <Icon className="size-4" />
                  <span>{tab.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-7">
              <TabsContent value="brand" className="mt-0">
                <BrandSettingsTab
                  key={`brand-${versionMap.brand || 'init'}`}
                  initialValue={settingsMap.brand}
                  isSaving={savingSection === 'brand'}
                  isResetting={resettingSection === 'brand'}
                  onDraftChange={(val) => handleDraftChange('brand', val)}
                  onSave={(val) => handleSave('brand', val)}
                  onReset={() => handleReset('brand')}
                />
              </TabsContent>

              <TabsContent value="banners" className="mt-0">
                <BannersSettingsTab
                  key={`banners-${versionMap.banners || 'init'}`}
                  initialValue={settingsMap.banners}
                  isSaving={savingSection === 'banners'}
                  isResetting={resettingSection === 'banners'}
                  onDraftChange={(val) => handleDraftChange('banners', val)}
                  onSave={(val) => handleSave('banners', val)}
                  onReset={() => handleReset('banners')}
                />
              </TabsContent>

              <TabsContent value="home" className="mt-0">
                <HomeSettingsTab
                  key={`home-${versionMap.home || 'init'}`}
                  initialValue={settingsMap.home}
                  isSaving={savingSection === 'home'}
                  isResetting={resettingSection === 'home'}
                  onDraftChange={(val) => handleDraftChange('home', val)}
                  onSave={(val) => handleSave('home', val)}
                  onReset={() => handleReset('home')}
                />
              </TabsContent>

              <TabsContent value="contact" className="mt-0">
                <ContactSettingsTab
                  key={`contact-${versionMap.contact || 'init'}`}
                  initialValue={settingsMap.contact}
                  isSaving={savingSection === 'contact'}
                  isResetting={resettingSection === 'contact'}
                  onDraftChange={(val) => handleDraftChange('contact', val)}
                  onSave={(val) => handleSave('contact', val)}
                  onReset={() => handleReset('contact')}
                />
              </TabsContent>

              <TabsContent value="terms" className="mt-0">
                <LegalSettingsTab
                  key={`terms-${versionMap.terms || 'init'}`}
                  section="terms"
                  initialValue={settingsMap.terms}
                  isSaving={savingSection === 'terms'}
                  isResetting={resettingSection === 'terms'}
                  onDraftChange={(val) => handleDraftChange('terms', val)}
                  onSave={(val) => handleSave('terms', val)}
                  onReset={() => handleReset('terms')}
                />
              </TabsContent>

              <TabsContent value="privacy" className="mt-0">
                <LegalSettingsTab
                  key={`privacy-${versionMap.privacy || 'init'}`}
                  section="privacy"
                  initialValue={settingsMap.privacy}
                  isSaving={savingSection === 'privacy'}
                  isResetting={resettingSection === 'privacy'}
                  onDraftChange={(val) => handleDraftChange('privacy', val)}
                  onSave={(val) => handleSave('privacy', val)}
                  onReset={() => handleReset('privacy')}
                />
              </TabsContent>
            </div>

            <div className="xl:col-span-5">
              <AppearancePreviewPanel activeTab={activeTab} settings={settingsMap} />
            </div>
          </div>
        </Tabs>
      )}
    </div>
  );
}
