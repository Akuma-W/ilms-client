'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CmsImage } from '@/features/site-settings/components/cms-image';
import type { BannerSlideItem, BannersSetting } from '@/types/site-settings';
import { AppearanceActionBar } from './appearance-action-bar';
import { AppearanceImageField } from './appearance-image-field';

interface BannersSettingsTabProps {
  initialValue: BannersSetting;
  isSaving: boolean;
  isResetting: boolean;
  onDraftChange?: (val: BannersSetting) => void;
  onSave: (val: BannersSetting) => void;
  onReset: () => void;
}

// Manages homepage Hero Banner Carousel slides inside collapsible accordion panels
export function BannersSettingsTab({
  initialValue,
  isSaving,
  isResetting,
  onDraftChange,
  onSave,
  onReset,
}: BannersSettingsTabProps) {
  const [slides, setSlides] = useState<BannerSlideItem[]>(initialValue.slides);
  const [openKey, setOpenKey] = useState<string>('slide-0');

  const commitSlides = (next: BannerSlideItem[]) => {
    setSlides(next);
    onDraftChange?.({ slides: next });
  };

  const updateSlide = (idx: number, patch: Partial<BannerSlideItem>) => {
    commitSlides(slides.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    const next = [...slides];
    [next[idx], next[target]] = [next[target], next[idx]];
    commitSlides(next);
    setOpenKey(`slide-${target}`);
  };

  const addSlide = () => {
    const nextIdx = slides.length;
    commitSlides([
      ...slides,
      {
        id: String(Date.now()),
        title: 'Tiêu đề Banner mới',
        subtitle: 'Mô tả ngắn gọn tính năng hoặc thông điệp nổi bật.',
        image: '/images/banner-class.png',
        cta: 'Khám phá ngay',
        href: '/classes',
      },
    ]);
    setOpenKey(`slide-${nextIdx}`);
  };

  const removeSlide = (idx: number) => {
    commitSlides(slides.filter((_, i) => i !== idx));
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Banner Carousel Trang chủ ({slides.length})</CardTitle>
          <CardDescription>
            Nhấn vào từng mục slide để thu gọn hoặc mở rộng biểu mẫu chỉnh sửa chi tiết.
          </CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addSlide} className="gap-1.5">
          <Plus className="size-4" />
          <span>Thêm slide</span>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <Accordion
          type="single"
          collapsible
          value={openKey}
          onValueChange={setOpenKey}
          className="space-y-3"
        >
          {slides.map((slide, idx) => (
            <AccordionItem
              key={slide.id || idx}
              value={`slide-${idx}`}
              className="rounded-2xl border border-border bg-muted/20 px-4"
            >
              <div className="flex items-center justify-between gap-2">
                <AccordionTrigger className="flex-1 py-3 hover:no-underline cursor-pointer">
                  <div className="flex items-center gap-3 min-w-0 text-left">
                    <div className="relative h-10 w-16 rounded-lg overflow-hidden border border-border bg-slate-900 shrink-0">
                      <CmsImage
                        src={slide.image}
                        fallback="/images/banner-class.png"
                        alt={slide.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">
                        Slide #{idx + 1}: {slide.title}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {slide.cta} ({slide.href})
                      </p>
                    </div>
                  </div>
                </AccordionTrigger>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={idx === 0}
                    onClick={() => moveSlide(idx, -1)}
                    title="Lên trên"
                  >
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={idx === slides.length - 1}
                    onClick={() => moveSlide(idx, 1)}
                    title="Xuống dưới"
                  >
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={slides.length <= 1}
                    onClick={() => removeSlide(idx)}
                    className="text-destructive hover:text-destructive"
                    title="Xóa slide"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <AccordionContent className="space-y-4 pt-2 pb-4 border-t border-border/60">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs">Tiêu đề chính</Label>
                    <Input
                      value={slide.title}
                      onChange={(e) => updateSlide(idx, { title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Nhãn nút (CTA)</Label>
                    <Input
                      value={slide.cta}
                      onChange={(e) => updateSlide(idx, { cta: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2 space-y-1.5">
                    <Label className="text-xs">Phụ đề</Label>
                    <Textarea
                      rows={2}
                      value={slide.subtitle}
                      onChange={(e) => updateSlide(idx, { subtitle: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Đường dẫn đích</Label>
                    <Input
                      value={slide.href}
                      onChange={(e) => updateSlide(idx, { href: e.target.value })}
                    />
                  </div>
                </div>

                <AppearanceImageField
                  label="Ảnh nền Banner"
                  value={slide.image}
                  fallback="/images/banner-class.png"
                  onChange={(image) => updateSlide(idx, { image })}
                  previewClassName="h-24 w-44"
                />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <AppearanceActionBar
          previewHref="/"
          previewLabel="Xem Trang chủ"
          isSaving={isSaving}
          isResetting={isResetting}
          onSave={() => onSave({ slides })}
          onReset={onReset}
        />
      </CardContent>
    </Card>
  );
}
