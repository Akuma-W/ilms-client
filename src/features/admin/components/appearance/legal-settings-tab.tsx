'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { LegalPageSetting, LegalSectionItem } from '@/types/site-settings';
import { AppearanceActionBar } from './appearance-action-bar';

interface LegalSettingsTabProps {
  section: 'terms' | 'privacy';
  initialValue: LegalPageSetting;
  isSaving: boolean;
  isResetting: boolean;
  onDraftChange?: (val: LegalPageSetting) => void;
  onSave: (val: LegalPageSetting) => void;
  onReset: () => void;
}

// Reusable CMS editor for Terms of Service (/terms) and Privacy Policy (/privacy)
export function LegalSettingsTab({
  section,
  initialValue,
  isSaving,
  isResetting,
  onDraftChange,
  onSave,
  onReset,
}: LegalSettingsTabProps) {
  const [form, setForm] = useState<LegalPageSetting>(initialValue);
  const isTerms = section === 'terms';

  const commitDraft = (next: LegalPageSetting) => {
    setForm(next);
    onDraftChange?.(next);
  };

  const updateSection = (idx: number, patch: Partial<LegalSectionItem>) => {
    commitDraft({
      ...form,
      sections: form.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  };

  const addSection = () => {
    commitDraft({
      ...form,
      sections: [
        ...form.sections,
        { title: `${form.sections.length + 1}. Điều khoản mới`, items: ['Nội dung chi tiết...'] },
      ],
    });
  };

  const removeSection = (idx: number) => {
    commitDraft({
      ...form,
      sections: form.sections.filter((_, i) => i !== idx),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isTerms ? 'Điều khoản sử dụng (/terms)' : 'Chính sách bảo mật (/privacy)'}
        </CardTitle>
        <CardDescription>
          Chỉnh sửa tiêu đề, mô tả mở đầu và từng mục nội dung hiển thị trên trang công khai.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Nhãn Badge</Label>
            <Input
              value={form.badge}
              onChange={(e) => commitDraft({ ...form, badge: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Dòng ghi chú ngày cập nhật</Label>
            <Input
              value={form.updatedLabel}
              onChange={(e) => commitDraft({ ...form, updatedLabel: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Tiêu đề trang</Label>
          <Input
            value={form.title}
            onChange={(e) => commitDraft({ ...form, title: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Mô tả tóm tắt</Label>
          <Textarea
            rows={2}
            value={form.subtitle}
            onChange={(e) => commitDraft({ ...form, subtitle: e.target.value })}
          />
        </div>

        <div className="space-y-3 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <Label className="font-semibold">Các đề mục nội dung ({form.sections.length})</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSection}
              className="gap-1.5"
            >
              <Plus className="size-3.5" />
              <span>Thêm mục</span>
            </Button>
          </div>

          {form.sections.map((sec, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
              <div className="flex items-center gap-2">
                <Input
                  value={sec.title}
                  onChange={(e) => updateSection(idx, { title: e.target.value })}
                  placeholder="Tiêu đề đề mục..."
                  className="font-semibold"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={form.sections.length <= 1}
                  onClick={() => removeSection(idx)}
                  className="text-destructive hover:text-destructive shrink-0"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Các ý chi tiết (mỗi dòng là 1 gạch đầu dòng)
                </Label>
                <Textarea
                  rows={Math.max(3, sec.items.length)}
                  value={sec.items.join('\n')}
                  onChange={(e) =>
                    updateSection(idx, {
                      items: e.target.value.split('\n'),
                    })
                  }
                />
              </div>
            </div>
          ))}
        </div>

        <AppearanceActionBar
          previewHref={isTerms ? '/terms' : '/privacy'}
          previewLabel={isTerms ? 'Xem trang Điều khoản' : 'Xem trang Bảo mật'}
          isSaving={isSaving}
          isResetting={isResetting}
          onSave={() =>
            onSave({
              ...form,
              sections: form.sections.map((s) => ({
                ...s,
                items: s.items.map((line) => line.trim()).filter(Boolean),
              })),
            })
          }
          onReset={onReset}
        />
      </CardContent>
    </Card>
  );
}
