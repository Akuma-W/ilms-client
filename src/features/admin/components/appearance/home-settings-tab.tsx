'use client';

import { useState } from 'react';
import { Accordion } from '@/components/ui/accordion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { HomeSetting } from '@/types/site-settings';
import { AppearanceActionBar } from './appearance-action-bar';
import { HomeAboutAccordion } from './home-about-accordion';
import { HomeFeaturesAccordion } from './home-features-accordion';
import { HomeStepsAccordion } from './home-steps-accordion';

interface HomeSettingsTabProps {
  initialValue: HomeSetting;
  isSaving: boolean;
  isResetting: boolean;
  onDraftChange?: (val: HomeSetting) => void;
  onSave: (val: HomeSetting) => void;
  onReset: () => void;
}

// Edits Home Features cards, About Us showcase, and 5-Step Onboarding flow cleanly
export function HomeSettingsTab({
  initialValue,
  isSaving,
  isResetting,
  onDraftChange,
  onSave,
  onReset,
}: HomeSettingsTabProps) {
  const [form, setForm] = useState<HomeSetting>(initialValue);

  const commit = (next: HomeSetting) => {
    setForm(next);
    onDraftChange?.(next);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nội dung Trang chủ</CardTitle>
        <CardDescription>
          Quản lý Chức năng cốt lõi, Khối Giới thiệu (Về chúng tôi) và Quy trình học tập 5 bước.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Accordion type="multiple" defaultValue={['features']} className="space-y-3">
          <HomeFeaturesAccordion form={form} onChange={commit} />
          <HomeAboutAccordion form={form} onChange={commit} />
          <HomeStepsAccordion form={form} onChange={commit} />
        </Accordion>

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
