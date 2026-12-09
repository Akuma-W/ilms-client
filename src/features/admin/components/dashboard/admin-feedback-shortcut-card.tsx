'use client';

import Link from 'next/link';
import useSWR from 'swr';
import { ArrowRight, ExternalLink, Mail, MessageSquareHeart, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useSiteSettings } from '@/features/site-settings/components/site-settings-provider';
import { feedbackMetricsService } from '@/features/site-settings/services/feedback-metrics.service';

const PROVIDER_LABELS = {
  web3forms: 'Web3Forms',
  formspree: 'Formspree',
  external_link: 'Form ngoài',
} as const;

// Displays external feedback channel status, recorded count, and quick actions on Admin Dashboard
export function AdminFeedbackShortcutCard() {
  const { contact, home } = useSiteSettings();
  const feedbackService = contact.feedbackService;
  const feedbackHighlight = home.about.feedbackHighlight;

  const { data: metrics } = useSWR(
    'site-settings/feedback-metrics',
    () => feedbackMetricsService.getMetrics(),
    { revalidateOnFocus: false },
  );

  const provider = feedbackService?.provider || 'web3forms';
  const openHref =
    feedbackService?.dashboardUrl?.trim() ||
    (provider === 'external_link' ? feedbackService?.externalFormUrl?.trim() : '') ||
    (feedbackService?.inboxEmail?.trim() ? `mailto:${feedbackService.inboxEmail.trim()}` : '');

  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 shadow-2xs">
      <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <CardTitle className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquareHeart className="size-4.5 text-emerald-500" />
            <span>Kênh tiếp nhận Feedback ({PROVIDER_LABELS[provider]})</span>
          </CardTitle>
          <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Đọc phản hồi trực tiếp qua dịch vụ ngoài và đồng bộ số liệu nổi bật lên Trang chủ khi
            muốn.
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {openHref && (
            <Button variant="outline" size="sm" asChild className="rounded-xl text-xs gap-1.5">
              <a href={openHref} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-3.5" />
                <span>Mở hộp thư / Dashboard Feedback</span>
              </a>
            </Button>
          )}
          <Button size="sm" asChild className="rounded-xl text-xs gap-1.5 bg-indigo-600 text-white">
            <Link href="/admin/appearance?tab=home">
              <Sparkles className="size-3.5" />
              <span>Cập nhật lên Trang chủ</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-xl border border-border/70 bg-muted/30 p-3 space-y-1">
          <span className="text-muted-foreground block">Hộp thư / Kênh nhận</span>
          <div className="font-semibold text-foreground flex items-center gap-1.5 truncate">
            <Mail className="size-3.5 text-indigo-500 shrink-0" />
            <span className="truncate">
              {feedbackService?.inboxEmail || contact.email || 'Chưa khai báo email'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-border/70 bg-muted/30 p-3 space-y-1">
          <span className="text-muted-foreground block">Lượt gửi ghi nhận từ web</span>
          <div className="font-bold text-base text-foreground">
            {metrics?.recordedCount ?? 0} lượt
          </div>
        </div>

        <div className="rounded-xl border border-border/70 bg-muted/30 p-3 space-y-1">
          <span className="text-muted-foreground block">Hiển thị trên Trang chủ</span>
          <div className="flex items-center gap-2">
            <Badge
              variant={feedbackHighlight?.enabled ? 'default' : 'secondary'}
              className="text-[11px]"
            >
              {feedbackHighlight?.enabled ? 'Đang bật' : 'Đang ẩn'}
            </Badge>
            <span className="font-semibold text-foreground truncate">
              {feedbackHighlight?.count || '0'} {feedbackHighlight?.label || ''}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
