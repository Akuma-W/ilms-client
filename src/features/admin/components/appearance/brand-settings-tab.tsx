'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { BrandSetting } from '@/types/site-settings';
import { AppearanceActionBar } from './appearance-action-bar';
import { AppearanceImageField } from './appearance-image-field';

interface BrandSettingsTabProps {
  initialValue: BrandSetting;
  isSaving: boolean;
  isResetting: boolean;
  onDraftChange?: (val: BrandSetting) => void;
  onSave: (val: BrandSetting) => void;
  onReset: () => void;
}

// Edits global brand identity (name, fullName, slogan, introduction, copyright, and logo)
export function BrandSettingsTab({
  initialValue,
  isSaving,
  isResetting,
  onDraftChange,
  onSave,
  onReset,
}: BrandSettingsTabProps) {
  const [form, setForm] = useState<BrandSetting>(initialValue);

  const updateForm = (patch: Partial<BrandSetting>) => {
    const next = { ...form, ...patch };
    setForm(next);
    onDraftChange?.(next);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nhận diện thương hiệu &amp; Logo</CardTitle>
        <CardDescription>
          Thay đổi tên hiển thị, khẩu hiệu, mô tả chân trang, bản quyền và logo trên Header/Footer.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="brand-name">Tên thương hiệu ngắn</Label>
            <Input
              id="brand-name"
              value={form.name}
              onChange={(e) => updateForm({ name: e.target.value })}
              placeholder="KEIVerse"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="brand-fullName">Tên đầy đủ</Label>
            <Input
              id="brand-fullName"
              value={form.fullName}
              onChange={(e) => updateForm({ fullName: e.target.value })}
              placeholder="KEIVerse - Nền tảng học tập thông minh"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="brand-slogan">Slogan</Label>
          <Input
            id="brand-slogan"
            value={form.slogan}
            onChange={(e) => updateForm({ slogan: e.target.value })}
            placeholder="Kết nối tri thức. Khám phá hành trình học tập!"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="brand-intro">Đoạn giới thiệu ở Footer</Label>
          <Textarea
            id="brand-intro"
            rows={3}
            value={form.introduction}
            onChange={(e) => updateForm({ introduction: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="brand-copyright">Dòng mô tả bản quyền Footer</Label>
          <Input
            id="brand-copyright"
            value={form.copyrightText || ''}
            onChange={(e) => updateForm({ copyrightText: e.target.value })}
            placeholder="Nền tảng học tập trực tuyến thông minh."
          />
        </div>

        <AppearanceImageField
          label="Logo hệ thống"
          value={form.logo}
          fallback="/images/logo.svg"
          onChange={(logo) => updateForm({ logo })}
          previewClassName="h-20 w-20"
        />

        <AppearanceActionBar
          previewHref="/"
          previewLabel="Xem Trang chủ"
          isSaving={isSaving}
          isResetting={isResetting}
          onSave={() => onSave(form)}
          onReset={onReset}
        />
      </CardContent>
    </Card>
  );
}
