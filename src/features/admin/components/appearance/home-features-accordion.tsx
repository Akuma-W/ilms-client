'use client';

import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  FEATURE_COLOR_OPTIONS,
  HOME_ICON_MAP,
  HOME_ICON_OPTIONS,
} from '@/features/site-settings/utils/site-settings-defaults';
import { cn } from '@/lib/utils';
import type { HomeFeatureSetting, HomeSetting } from '@/types/site-settings';

interface HomeFeaturesAccordionProps {
  form: HomeSetting;
  onChange: (next: HomeSetting) => void;
}

// Edits Home core feature cards with top horizontal color stripe and live icon/color selectors
export function HomeFeaturesAccordion({ form, onChange }: HomeFeaturesAccordionProps) {
  const updateFeature = (idx: number, patch: Partial<HomeFeatureSetting>) => {
    onChange({
      ...form,
      features: form.features.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    });
  };

  return (
    <AccordionItem value="features" className="rounded-2xl border border-border px-4">
      <AccordionTrigger className="cursor-pointer font-semibold text-base">
        1. Khu vực Chức năng cốt lõi ({form.features.length} thẻ)
      </AccordionTrigger>
      <AccordionContent className="space-y-4 pt-2 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Nhãn Badge</Label>
            <Input
              value={form.featuresBadge || ''}
              onChange={(e) => onChange({ ...form, featuresBadge: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Tiêu đề chính</Label>
            <Input
              value={form.featuresHeading}
              onChange={(e) => onChange({ ...form, featuresHeading: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Mô tả ngắn</Label>
          <Textarea
            rows={2}
            value={form.featuresSubheading}
            onChange={(e) => onChange({ ...form, featuresSubheading: e.target.value })}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold">Danh sách thẻ tính năng</Label>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                onChange({
                  ...form,
                  features: [
                    ...form.features,
                    {
                      id: `f-${Date.now()}`,
                      title: 'Tính năng mới',
                      description: 'Mô tả chức năng...',
                      icon: 'Sparkles',
                      color: 'bg-indigo-500',
                    },
                  ],
                })
              }
              className="gap-1.5"
            >
              <Plus className="size-3.5" />
              <span>Thêm thẻ</span>
            </Button>
          </div>

          {form.features.map((feat, idx) => (
            <div
              key={feat.id || idx}
              data-testid={`feature-editor-card-${idx}`}
              className="rounded-xl border border-border bg-muted/20 overflow-hidden"
            >
              {/* Horizontal stripe visually marking the selected card color */}
              <div
                className={cn('h-1.5 w-full transition-colors', feat.color || 'bg-indigo-500')}
              />

              <div className="p-3 space-y-2.5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">
                  <div className="md:col-span-5 space-y-1">
                    <Label className="text-xs">Tiêu đề</Label>
                    <Input
                      value={feat.title}
                      onChange={(e) => updateFeature(idx, { title: e.target.value })}
                    />
                  </div>
                  <div className="md:col-span-3 space-y-1">
                    <Label className="text-xs">Biểu tượng</Label>
                    <Select
                      value={feat.icon}
                      onValueChange={(icon) => updateFeature(idx, { icon })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {HOME_ICON_OPTIONS.map((name) => {
                          const Icon = HOME_ICON_MAP[name] || Sparkles;
                          return (
                            <SelectItem key={name} value={name}>
                              <span className="inline-flex items-center gap-2">
                                <Icon className="size-3.5 shrink-0" />
                                <span>{name}</span>
                              </span>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-3 space-y-1">
                    <Label className="text-xs">Màu nền Icon</Label>
                    <Select
                      value={feat.color}
                      onValueChange={(color) => updateFeature(idx, { color })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FEATURE_COLOR_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            <span className="inline-flex items-center gap-2">
                              <span
                                className={cn(
                                  'inline-block h-2.5 w-5 rounded-full shrink-0',
                                  opt.value,
                                )}
                              />
                              <span>{opt.label}</span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      disabled={form.features.length <= 1}
                      onClick={() =>
                        onChange({
                          ...form,
                          features: form.features.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  rows={2}
                  value={feat.description}
                  onChange={(e) => updateFeature(idx, { description: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
