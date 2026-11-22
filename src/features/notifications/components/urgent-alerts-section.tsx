'use client';

import { useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  MessageSquare,
  Video,
  ArrowRight,
  ClipboardCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { notificationService } from '../services/notification.service';
import type { UrgentAlertItem, UrgentAlertType } from '@/types/notification';

interface UrgentAlertsSectionProps {
  classId?: string;
  className?: string;
}

// Maps alert type to corresponding Lucide icon
function getAlertIcon(type: UrgentAlertType) {
  switch (type) {
    case 'assignment':
      return FileText;
    case 'quiz':
      return HelpCircle;
    case 'grading':
      return ClipboardCheck;
    case 'forum':
      return MessageSquare;
    case 'meeting':
      return Video;
    default:
      return AlertTriangle;
  }
}

// Returns harmonious styling tokens for alert badge and icon container based on type
function getAlertBadgeConfig(type: UrgentAlertType) {
  switch (type) {
    case 'assignment':
      return {
        label: 'Bài tập',
        badgeClass:
          'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200',
        iconClass: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
        btnText: 'Làm bài ngay',
      };
    case 'quiz':
      return {
        label: 'Quiz',
        badgeClass:
          'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200',
        iconClass: 'bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400',
        btnText: 'Làm Quiz ngay',
      };
    case 'grading':
      return {
        label: 'Chấm điểm',
        badgeClass:
          'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200',
        iconClass: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400',
        btnText: 'Chấm bài ngay',
      };
    case 'forum':
      return {
        label: 'Thảo luận',
        badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200',
        iconClass: 'bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400',
        btnText: 'Giải đáp ngay',
      };
    case 'meeting':
      return {
        label: 'Họp trực tuyến',
        badgeClass:
          'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200',
        iconClass: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400',
        btnText: 'Vào phòng học',
      };
  }
}

export function UrgentAlertsSection({ classId, className = '' }: UrgentAlertsSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const swrKey = classId
    ? `/notifications/urgent-alerts?classId=${classId}`
    : '/notifications/urgent-alerts';

  const { data, isLoading } = useSWR(swrKey, () => notificationService.getUrgentAlerts(classId), {
    revalidateOnFocus: true,
    refreshInterval: 60000,
  });

  const alerts: UrgentAlertItem[] = data?.items || [];

  if (isLoading) {
    return (
      <div
        className={`p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse ${className}`}
      >
        <div className="h-4 w-40 bg-slate-200 dark:bg-slate-800 rounded mb-2.5" />
        <div className="space-y-1.5">
          <div className="h-11 bg-slate-100 dark:bg-slate-800/60 rounded" />
          <div className="h-11 bg-slate-100 dark:bg-slate-800/60 rounded" />
        </div>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <div
        className={`p-3 rounded-lg border border-emerald-200/70 dark:border-emerald-950/40 bg-emerald-50/40 dark:bg-emerald-950/10 flex items-center justify-between gap-3 ${className}`}
      >
        <div className="flex items-center gap-2.5">
          <div className="size-7 rounded bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-950 dark:text-emerald-300">
              Không có nhiệm vụ khẩn cấp nào
            </p>
            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80">
              {classId
                ? 'Tất cả bài tập, câu hỏi và nhiệm vụ trong lớp đã được cập nhật ổn định.'
                : 'Tất cả các lớp học của bạn đều đang ở trạng thái an toàn, không có hạn nộp < 24h.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-lg border border-rose-200/90 dark:border-rose-950/60 bg-linear-to-b from-rose-50/40 to-white dark:from-rose-950/20 dark:to-slate-900 p-3 shadow-2xs ${className}`}
    >
      {/* Header section with expand/collapse toggle */}
      <div
        className={`flex items-center justify-between ${isExpanded ? 'pb-2.5 border-b border-rose-100 dark:border-rose-950/40 mb-2.5' : ''}`}
      >
        <div className="flex items-center gap-2">
          <div className="size-5 rounded bg-rose-100 dark:bg-rose-950/80 flex items-center justify-center text-rose-600 dark:text-rose-400">
            <AlertTriangle className="w-3 h-3" />
          </div>
          <h3 className="text-xs font-black uppercase tracking-wider text-rose-950 dark:text-rose-200">
            Cảnh báo nhiệm vụ khẩn cấp (&lt; 24h)
          </h3>
          <span className="text-[10px] font-black bg-rose-600 text-white px-1.5 py-0.2 rounded">
            {alerts.length}
          </span>
        </div>

        {/* Expand / Collapse Action Button */}
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1 text-[11px] font-bold text-rose-700 hover:text-rose-900 dark:text-rose-300 dark:hover:text-rose-100 transition-colors"
          title={isExpanded ? 'Thu gọn danh sách cảnh báo' : 'Mở rộng danh sách cảnh báo'}
        >
          <span>{isExpanded ? 'Thu gọn' : 'Mở rộng'}</span>
          {isExpanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Task alerts list (Rendered when expanded) */}
      {isExpanded && (
        <div className="space-y-1.5">
          {alerts.map((item) => {
            const Icon = getAlertIcon(item.type);
            const config = getAlertBadgeConfig(item.type);

            return (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 rounded-md bg-white/95 dark:bg-slate-800/90 border border-rose-200/70 dark:border-slate-700 shadow-2xs hover:border-rose-300 transition-colors"
              >
                <div className="flex items-start gap-2 min-w-0">
                  <div
                    className={`size-7 rounded flex items-center justify-center shrink-0 mt-0.5 ${config.iconClass}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[9px] font-black uppercase px-1 py-0.2 rounded border ${config.badgeClass}`}
                      >
                        {config.label}
                      </span>
                      {!classId && (
                        <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1 py-0.2 rounded truncate max-w-44">
                          {item.className}
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5 text-[10px]">
                      {item.dueHours !== undefined && item.dueHours !== null && (
                        <span className="font-extrabold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          Còn {item.dueHours} giờ
                        </span>
                      )}
                      {item.pendingCount !== undefined && item.pendingCount !== null && (
                        <span className="font-bold text-amber-600 dark:text-amber-400">
                          {item.pendingCount} bài nộp chờ chấm (&gt; 24h)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Button CTA */}
                <Link
                  href={item.actionUrl}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-2xs transition-colors shrink-0"
                >
                  <span>{config.btnText}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
