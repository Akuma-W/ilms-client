'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { SocialBrandIcon } from '@/features/site-settings/components/social-brand-icon';
import { DEFAULT_SITE_SETTINGS } from '@/features/site-settings/utils/site-settings-defaults';
import type { ContactSetting, MapLocationItem, SocialLinkItem } from '@/types/site-settings';
import { AppearanceActionBar } from './appearance-action-bar';
import { FeedbackServiceCard } from './feedback-service-card';

interface ContactSettingsTabProps {
  initialValue: ContactSetting;
  isSaving: boolean;
  isResetting: boolean;
  onDraftChange?: (val: ContactSetting) => void;
  onSave: (val: ContactSetting) => void;
  onReset: () => void;
}

const SOCIAL_PLATFORMS = [
  { value: 'facebook', label: 'Facebook' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'github', label: 'GitHub' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'zalo', label: 'Zalo' },
  { value: 'website', label: 'Website khác' },
] as const;

// Edits public contact info, social channels with brand logos, and Google Map presets
export function ContactSettingsTab({
  initialValue,
  isSaving,
  isResetting,
  onDraftChange,
  onSave,
  onReset,
}: ContactSettingsTabProps) {
  const [form, setForm] = useState<ContactSetting>(initialValue);

  const commit = (next: ContactSetting) => {
    setForm(next);
    onDraftChange?.(next);
  };

  const updateLocation = (idx: number, patch: Partial<MapLocationItem>) => {
    commit({
      ...form,
      mapLocations: form.mapLocations.map((loc, i) => (i === idx ? { ...loc, ...patch } : loc)),
    });
  };

  const addLocation = () => {
    const id = `loc-${Date.now()}`;
    commit({
      ...form,
      mapLocations: [
        ...form.mapLocations,
        { id, label: 'Địa điểm mới', query: 'Thành phố Hồ Chí Minh, Việt Nam' },
      ],
    });
  };

  const removeLocation = (idx: number) => {
    const target = form.mapLocations[idx];
    const remaining = form.mapLocations.filter((_, i) => i !== idx);
    commit({
      ...form,
      mapLocations: remaining,
      defaultMapLocationId:
        form.defaultMapLocationId === target?.id
          ? remaining[0]?.id || ''
          : form.defaultMapLocationId,
    });
  };

  const updateSocial = (idx: number, patch: Partial<SocialLinkItem>) => {
    commit({
      ...form,
      socialLinks: form.socialLinks.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    });
  };

  const addSocial = () => {
    commit({
      ...form,
      socialLinks: [
        ...form.socialLinks,
        {
          platform: 'website',
          label: 'Trang thông tin',
          href: 'https://example.edu.vn',
          iconUrl: '',
          enabled: true,
        },
      ],
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Liên hệ, Mạng xã hội &amp; Bản đồ Google Maps</CardTitle>
        <CardDescription>
          Quản lý thông tin liên hệ, các kênh mạng xã hội/website (tự động hiển thị logo ở Footer
          &amp; trang Liên hệ) và danh sách vị trí bản đồ.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Số điện thoại / Hotline</Label>
            <Input
              value={form.phone}
              onChange={(e) => commit({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Email hỗ trợ</Label>
            <Input
              value={form.email}
              onChange={(e) => commit({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Địa chỉ hiển thị</Label>
            <Input
              value={form.address}
              onChange={(e) => commit({ ...form, address: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Giờ làm việc</Label>
            <Input
              value={form.workingTime}
              onChange={(e) => commit({ ...form, workingTime: e.target.value })}
            />
          </div>
        </div>

        {/* Social Media & External Websites */}
        <div className="space-y-3 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-semibold">Mạng xã hội &amp; Website liên kết</Label>
              <p className="text-xs text-muted-foreground">
                Hiển thị kèm logo thương hiệu hoặc logo tùy chỉnh nếu bạn thêm website khác.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSocial}
              className="gap-1.5"
            >
              <Plus className="size-3.5" />
              <span>Thêm kênh</span>
            </Button>
          </div>

          {form.socialLinks.map((item, idx) => (
            <div key={idx} className="p-3 rounded-xl border border-border bg-muted/20 space-y-2.5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                <div className="md:col-span-4 flex items-center gap-2">
                  <SocialBrandIcon
                    platform={item.platform}
                    iconUrl={item.iconUrl}
                    label={item.label}
                  />
                  <Select
                    value={item.platform}
                    onValueChange={(platform) => updateSocial(idx, { platform })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SOCIAL_PLATFORMS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Input
                  className="md:col-span-3"
                  value={item.label || ''}
                  onChange={(e) => updateSocial(idx, { label: e.target.value })}
                  placeholder="Tên hiển thị (VD: Fanpage)"
                />
                <Input
                  className="md:col-span-3"
                  value={item.href}
                  onChange={(e) => updateSocial(idx, { href: e.target.value })}
                  placeholder="https://..."
                />
                <div className="md:col-span-2 flex items-center justify-end gap-2">
                  <Switch
                    checked={item.enabled !== false}
                    onCheckedChange={(enabled) => updateSocial(idx, { enabled })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      commit({
                        ...form,
                        socialLinks: form.socialLinks.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              {item.platform === 'website' && (
                <Input
                  value={item.iconUrl || ''}
                  onChange={(e) => updateSocial(idx, { iconUrl: e.target.value })}
                  placeholder="URL logo website tùy chọn (bỏ trống sẽ dùng icon Globe mặc định)"
                />
              )}
            </div>
          ))}
        </div>

        {/* Google Map Locations */}
        <div className="space-y-3 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <Label className="font-semibold">Điểm ghim bản đồ Google Maps</Label>
              <p className="text-xs text-muted-foreground">
                Chọn 1 vị trí mặc định hiển thị đầu tiên khi người dùng mở trang Liên hệ.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addLocation}
              className="gap-1.5"
            >
              <Plus className="size-3.5" />
              <span>Thêm vị trí</span>
            </Button>
          </div>

          {form.mapLocations.map((loc, idx) => (
            <div
              key={`${loc.id}-${idx}`}
              className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end p-3 rounded-xl border border-border bg-muted/20"
            >
              <div className="md:col-span-3 space-y-1">
                <Label className="text-xs">Nhãn nút chọn</Label>
                <Input
                  value={loc.label}
                  onChange={(e) => updateLocation(idx, { label: e.target.value })}
                />
              </div>
              <div className="md:col-span-6 space-y-1">
                <Label className="text-xs">Từ khóa Google Maps</Label>
                <Input
                  value={loc.query}
                  onChange={(e) => updateLocation(idx, { query: e.target.value })}
                />
              </div>
              <div className="md:col-span-3 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={form.defaultMapLocationId === loc.id ? 'default' : 'outline'}
                  onClick={() => commit({ ...form, defaultMapLocationId: loc.id })}
                >
                  {form.defaultMapLocationId === loc.id ? 'Mặc định' : 'Đặt mặc định'}
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={form.mapLocations.length <= 1}
                  onClick={() => removeLocation(idx)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <FeedbackServiceCard
          value={form.feedbackService ?? DEFAULT_SITE_SETTINGS.contact.feedbackService!}
          onChange={(feedbackService) => commit({ ...form, feedbackService })}
        />

        <AppearanceActionBar
          previewHref="/contact"
          previewLabel="Xem trang Liên hệ"
          isSaving={isSaving}
          isResetting={isResetting}
          onSave={() => onSave(form)}
          onReset={onReset}
        />
      </CardContent>
    </Card>
  );
}
