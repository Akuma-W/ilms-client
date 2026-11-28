'use client';

import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { HomeSetting } from '@/types/site-settings';
import { AppearanceImageField } from './appearance-image-field';

interface HomeAboutAccordionProps {
  form: HomeSetting;
  onChange: (next: HomeSetting) => void;
}

// Edits the About Us showcase, image, statistics counters, and CTA buttons
export function HomeAboutAccordion({ form, onChange }: HomeAboutAccordionProps) {
  const updateAbout = (patch: Partial<HomeSetting['about']>) => {
    onChange({ ...form, about: { ...form.about, ...patch } });
  };

  return (
    <AccordionItem value="about" className="rounded-2xl border border-border px-4">
      <AccordionTrigger className="cursor-pointer font-semibold text-base">
        2. Khu vực Về chúng tôi (About)
      </AccordionTrigger>
      <AccordionContent className="space-y-4 pt-2 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Badge</Label>
            <Input
              value={form.about.badge}
              onChange={(e) => updateAbout({ badge: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Tiêu đề dòng 1</Label>
            <Input
              value={form.about.title}
              onChange={(e) => updateAbout({ title: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Tiêu đề nổi bật</Label>
            <Input
              value={form.about.highlightTitle}
              onChange={(e) => updateAbout({ highlightTitle: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Nội dung giới thiệu</Label>
          <Textarea
            rows={3}
            value={form.about.description}
            onChange={(e) => updateAbout({ description: e.target.value })}
          />
        </div>

        <AppearanceImageField
          label="Ảnh minh họa Giới thiệu"
          value={form.about.image}
          fallback="/images/about.png"
          onChange={(image) => updateAbout({ image })}
          previewClassName="h-24 w-36"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {form.about.stats.map((stat, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl border border-border bg-muted/20 grid grid-cols-3 gap-2"
            >
              <Input
                value={stat.value}
                onChange={(e) =>
                  updateAbout({
                    stats: form.about.stats.map((s, i) =>
                      i === idx ? { ...s, value: e.target.value } : s,
                    ),
                  })
                }
                placeholder="10k+"
              />
              <Input
                className="col-span-2"
                value={stat.label}
                onChange={(e) =>
                  updateAbout({
                    stats: form.about.stats.map((s, i) =>
                      i === idx ? { ...s, label: e.target.value } : s,
                    ),
                  })
                }
                placeholder="Nhãn thống kê"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl border border-border bg-muted/20 space-y-2">
            <Label className="text-xs font-semibold">Nút CTA chính</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={form.about.primaryCta.label}
                onChange={(e) =>
                  updateAbout({
                    primaryCta: { ...form.about.primaryCta, label: e.target.value },
                  })
                }
                placeholder="Nhãn nút chính"
              />
              <Input
                value={form.about.primaryCta.href}
                onChange={(e) =>
                  updateAbout({
                    primaryCta: { ...form.about.primaryCta, href: e.target.value },
                  })
                }
                placeholder="/classes"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl border border-border bg-muted/20 space-y-2">
            <Label className="text-xs font-semibold">Nút CTA phụ</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={form.about.secondaryCta.label}
                onChange={(e) =>
                  updateAbout({
                    secondaryCta: { ...form.about.secondaryCta, label: e.target.value },
                  })
                }
                placeholder="Nhãn nút phụ"
              />
              <Input
                value={form.about.secondaryCta.href}
                onChange={(e) =>
                  updateAbout({
                    secondaryCta: { ...form.about.secondaryCta, href: e.target.value },
                  })
                }
                placeholder="/contact"
              />
            </div>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
