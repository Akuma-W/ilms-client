'use client';

import { ExternalLink, Mail, MessageSquareHeart } from 'lucide-react';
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
import type { FeedbackServiceProvider, FeedbackServiceSetting } from '@/types/site-settings';

interface FeedbackServiceCardProps {
  value: FeedbackServiceSetting;
  onChange: (next: FeedbackServiceSetting) => void;
}

const DEFAULT_DASHBOARDS: Record<FeedbackServiceProvider, string> = {
  web3forms: 'https://web3forms.com',
  formspree: 'https://formspree.io/forms',
  external_link: '',
};

// Configures external feedback delivery channel (Web3Forms, Formspree, or External Form Link)
export function FeedbackServiceCard({ value, onChange }: FeedbackServiceCardProps) {
  const handleProviderChange = (provider: FeedbackServiceProvider) => {
    const fallbackDashboard = DEFAULT_DASHBOARDS[provider];
    onChange({
      ...value,
      provider,
      dashboardUrl: value.dashboardUrl || fallbackDashboard,
    });
  };

  const openHref =
    value.dashboardUrl?.trim() ||
    (value.provider === 'external_link' ? value.externalFormUrl?.trim() : '') ||
    (value.inboxEmail?.trim() ? `mailto:${value.inboxEmail.trim()}` : '');

  return (
    <div className="space-y-3 pt-4 border-t border-border">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Label className="font-semibold flex items-center gap-1.5">
            <MessageSquareHeart className="size-4 text-emerald-500" />
            <span>Kênh nhận &amp; đọc Feedback người dùng</span>
          </Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Kết nối Web3Forms, Formspree hoặc Form ngoài để nhận phản hồi trực tiếp qua hộp thư mà
            không cần lưu database riêng.
          </p>
        </div>

        {openHref && (
          <Button type="button" variant="outline" size="sm" asChild className="gap-1.5">
            <a href={openHref} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="size-3.5" />
              <span>Mở trang đọc Feedback</span>
            </a>
          </Button>
        )}
      </div>

      <div className="p-3.5 rounded-xl border border-border bg-muted/20 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Dịch vụ tiếp nhận biểu mẫu</Label>
            <Select
              value={value.provider}
              onValueChange={(v) => handleProviderChange(v as FeedbackServiceProvider)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="web3forms">Web3Forms (Mặc định)</SelectItem>
                <SelectItem value="formspree">Formspree</SelectItem>
                <SelectItem value="external_link">
                  Link Form ngoài (Google Forms / Tally)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs flex items-center gap-1">
              <Mail className="size-3 text-muted-foreground" />
              <span>Email hộp thư nhận thông báo</span>
            </Label>
            <Input
              value={value.inboxEmail || ''}
              onChange={(e) => onChange({ ...value, inboxEmail: e.target.value })}
              placeholder="admin@example.com"
            />
          </div>
        </div>

        {value.provider === 'web3forms' && (
          <div className="space-y-1">
            <Label className="text-xs">
              Web3Forms Access Key (để trống nếu dùng biến môi trường mặc định)
            </Label>
            <Input
              value={value.web3formsAccessKey || ''}
              onChange={(e) => onChange({ ...value, web3formsAccessKey: e.target.value })}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            />
          </div>
        )}

        {value.provider === 'formspree' && (
          <div className="space-y-1">
            <Label className="text-xs">Formspree Form Endpoint URL</Label>
            <Input
              value={value.formspreeEndpoint || ''}
              onChange={(e) => onChange({ ...value, formspreeEndpoint: e.target.value })}
              placeholder="https://formspree.io/f/xxxxxxxx"
            />
          </div>
        )}

        {value.provider === 'external_link' && (
          <div className="space-y-1">
            <Label className="text-xs">Đường dẫn Form phản hồi ngoài (Google Forms / Tally)</Label>
            <Input
              value={value.externalFormUrl || ''}
              onChange={(e) => onChange({ ...value, externalFormUrl: e.target.value })}
              placeholder="https://forms.gle/..."
            />
          </div>
        )}

        <div className="space-y-1">
          <Label className="text-xs">Link Dashboard / Hộp thư đọc Feedback (nút mở nhanh)</Label>
          <Input
            value={value.dashboardUrl || ''}
            onChange={(e) => onChange({ ...value, dashboardUrl: e.target.value })}
            placeholder="https://web3forms.com"
          />
        </div>
      </div>
    </div>
  );
}
