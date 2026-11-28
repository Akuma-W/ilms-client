'use client';

import { Sparkles, Trash2 } from 'lucide-react';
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
  HOME_ICON_MAP,
  HOME_ICON_OPTIONS,
} from '@/features/site-settings/utils/site-settings-defaults';
import type { HomeSetting, HomeStepSetting } from '@/types/site-settings';

interface HomeStepsAccordionProps {
  form: HomeSetting;
  onChange: (next: HomeSetting) => void;
}

// Edits the 5-step learning workflow cards with visual icon dropdown previews
export function HomeStepsAccordion({ form, onChange }: HomeStepsAccordionProps) {
  const updateStep = (idx: number, patch: Partial<HomeStepSetting>) => {
    onChange({
      ...form,
      steps: form.steps.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  };

  return (
    <AccordionItem value="steps" className="rounded-2xl border border-border px-4">
      <AccordionTrigger className="cursor-pointer font-semibold text-base">
        3. Quy trình học tập hiện đại ({form.steps.length} bước)
      </AccordionTrigger>
      <AccordionContent className="space-y-4 pt-2 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Nhãn Badge</Label>
            <Input
              value={form.stepsBadge || ''}
              onChange={(e) => onChange({ ...form, stepsBadge: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Tiêu đề quy trình</Label>
            <Input
              value={form.stepsHeading}
              onChange={(e) => onChange({ ...form, stepsHeading: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Mô tả quy trình</Label>
          <Textarea
            rows={2}
            value={form.stepsSubheading}
            onChange={(e) => onChange({ ...form, stepsSubheading: e.target.value })}
          />
        </div>

        {form.steps.map((step, idx) => (
          <div
            key={step.id || idx}
            className="p-3 rounded-xl border border-border bg-muted/20 space-y-2.5"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <span className="md:col-span-2 text-xs font-mono font-bold text-primary">
                Bước 0{idx + 1}
              </span>
              <Input
                className="md:col-span-6"
                value={step.title}
                onChange={(e) => updateStep(idx, { title: e.target.value })}
              />
              <div className="md:col-span-3">
                <Select value={step.icon} onValueChange={(icon) => updateStep(idx, { icon })}>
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
              <div className="md:col-span-1 flex justify-end">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={form.steps.length <= 1}
                  onClick={() =>
                    onChange({
                      ...form,
                      steps: form.steps.filter((_, i) => i !== idx),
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
              value={step.description}
              onChange={(e) => updateStep(idx, { description: e.target.value })}
            />
          </div>
        ))}
      </AccordionContent>
    </AccordionItem>
  );
}
