'use client';

import { useMemo, useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  AlertCircle,
  FileText,
  HelpCircle,
  Video,
  ClipboardCheck,
  MessageSquare,
} from 'lucide-react';
import Link from 'next/link';
import useSWR from 'swr';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';
import { assignmentsService } from '@/features/assignments/services/assignments.service';
import { quizPublicationsService } from '@/features/quizzes/services/quiz-publications.service';
import { notificationService } from '@/features/notifications/services/notification.service';
import type { Assignment } from '@/types/assignment';
import type { QuizClassItem } from '@/types/quiz';

interface DeadlineWidgetProps {
  classId?: string;
}

interface DeadlineItem {
  id: string;
  type: 'assignment' | 'quiz' | 'meeting' | 'grading' | 'forum';
  title: string;
  dueTimestamp: number;
  due: string;
  isUrgent: boolean;
  href: string;
}

// Maps deadline widget item type to corresponding badge text, colors and Lucide icon
function getItemBadgeConfig(type: 'assignment' | 'quiz' | 'meeting' | 'grading' | 'forum') {
  switch (type) {
    case 'meeting':
      return {
        label: 'Online',
        icon: Video,
        badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
        iconClass: 'bg-indigo-100/90 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400',
      };
    case 'grading':
      return {
        label: 'Chấm bài',
        icon: ClipboardCheck,
        badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
        iconClass: 'bg-rose-100/90 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400',
      };
    case 'forum':
      return {
        label: 'T.luận',
        icon: MessageSquare,
        badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
        iconClass: 'bg-sky-100/90 text-sky-700 dark:bg-sky-950/50 dark:text-sky-400',
      };
    case 'quiz':
      return {
        label: 'Quiz',
        icon: HelpCircle,
        badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
        iconClass: 'bg-purple-100/90 text-purple-700 dark:bg-purple-950/50 dark:text-purple-400',
      };
    case 'assignment':
    default:
      return {
        label: 'B.tập',
        icon: FileText,
        badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
        iconClass: 'bg-amber-100/90 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
      };
  }
}

// Formats upcoming deadline timestamp into relative human-friendly Vietnamese label
function formatDueLabel(date: Date, diffMs: number): string {
  const minutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));

  if (minutes < 60) {
    return `Còn ${Math.max(1, minutes)}p`;
  }
  if (hours < 24) {
    return `Còn ${hours}h`;
  }

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const timeStr = date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isToday) {
    return `Hôm nay ${timeStr}`;
  }

  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const isTomorrow =
    date.getDate() === tomorrow.getDate() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getFullYear() === tomorrow.getFullYear();

  if (isTomorrow) {
    return `Ngày mai ${timeStr}`;
  }

  const dateStr = date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
  });
  return `${dateStr} ${timeStr}`;
}

export function DeadlineWidget({ classId }: DeadlineWidgetProps) {
  const { user } = useCurrentUser();
  const isTeacher = user?.role === 'teacher';

  // Pure state tracking current time, refreshed every 60 seconds
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch assignments for this class context
  const { data: assignments, isLoading: isAssignmentsLoading } = useSWR<Assignment[]>(
    classId ? `/assignments/classes/${classId}` : null,
    () => assignmentsService.getAssignments(classId!),
    { revalidateOnFocus: true, refreshInterval: 60000 },
  );

  // Fetch published quizzes for this class context
  const { data: quizzes, isLoading: isQuizzesLoading } = useSWR<QuizClassItem[]>(
    classId ? `/classes/${classId}/quizzes` : null,
    () => quizPublicationsService.getClassPublications(classId!),
    { revalidateOnFocus: true, refreshInterval: 60000 },
  );

  // Fetch global urgent action alerts when on global classes dashboard
  const { data: globalAlerts, isLoading: isGlobalLoading } = useSWR(
    !classId ? '/notifications/urgent-alerts' : null,
    () => notificationService.getUrgentAlerts(),
    { revalidateOnFocus: true, refreshInterval: 60000 },
  );

  const upcomingItems = useMemo(() => {
    if (!classId) {
      return (globalAlerts?.items || []).slice(0, 4).map((alert) => ({
        id: alert.id,
        type: (alert.type || 'assignment') as
          | 'assignment'
          | 'quiz'
          | 'meeting'
          | 'grading'
          | 'forum',
        title: alert.title,
        dueTimestamp: alert.deadline ? new Date(alert.deadline).getTime() : 0,
        due:
          alert.dueHours !== undefined && alert.dueHours !== null
            ? `Còn ${alert.dueHours}h`
            : alert.pendingCount !== undefined && alert.pendingCount !== null
              ? `${alert.pendingCount} bài chờ chấm`
              : 'Nhiệm vụ cần xử lý',
        isUrgent: true,
        href: alert.actionUrl,
      }));
    }

    // Filter and map upcoming assignments
    const activeAssignments: DeadlineItem[] = (assignments || [])
      .filter((a) => {
        if (!a.dueAt) return false;
        const targetTime = new Date(a.dueAt).getTime();
        if (isNaN(targetTime) || targetTime <= currentTime) return false;
        // For students: hide if current student already submitted
        if (!isTeacher) {
          const hasSubmitted =
            a.submissions &&
            a.submissions.length > 0 &&
            a.submissions.some((s) => Boolean(s.submittedAt));
          if (hasSubmitted) return false;
        }
        return true;
      })
      .map((a) => {
        const targetDate = new Date(a.dueAt!);
        const diffMs = targetDate.getTime() - currentTime;
        const isUrgent = diffMs <= 24 * 60 * 60 * 1000;
        const timeLabel = formatDueLabel(targetDate, diffMs);
        const dueText =
          isTeacher && a.submissionCount !== undefined
            ? `${timeLabel} • ${a.submissionCount} đã nộp`
            : timeLabel;

        return {
          id: `assignment-${a.id}`,
          type: 'assignment' as const,
          title: a.title,
          dueTimestamp: targetDate.getTime(),
          due: dueText,
          isUrgent,
          href: `/classes/${classId}/assignments/${a.id}`,
        };
      });

    // Filter and map upcoming quizzes
    const activeQuizzes: DeadlineItem[] = (quizzes || [])
      .filter((q) => {
        if (!q.closeAt) return false;
        const targetTime = new Date(q.closeAt).getTime();
        if (isNaN(targetTime) || targetTime <= currentTime) return false;
        // For students: hide if current student already completed quiz
        if (!isTeacher) {
          const hasSubmitted = Boolean(q.currentUserAttempt?.submittedAt);
          if (hasSubmitted) return false;
        }
        return true;
      })
      .map((q) => {
        const targetDate = new Date(q.closeAt!);
        const diffMs = targetDate.getTime() - currentTime;
        const isUrgent = diffMs <= 24 * 60 * 60 * 1000;
        const timeLabel = formatDueLabel(targetDate, diffMs);
        const dueText =
          isTeacher && q.submittedCount !== undefined
            ? `${timeLabel} • ${q.submittedCount} nộp`
            : timeLabel;

        return {
          id: `quiz-${q.id}`,
          type: 'quiz' as const,
          title: q.title,
          dueTimestamp: targetDate.getTime(),
          due: dueText,
          isUrgent,
          href: `/classes/${classId}/quizzes/${q.publicationId || q.id}`,
        };
      });

    return [...activeAssignments, ...activeQuizzes]
      .sort((a, b) => a.dueTimestamp - b.dueTimestamp)
      .slice(0, 4);
  }, [assignments, quizzes, globalAlerts, classId, currentTime, isTeacher]);

  const isLoading = classId
    ? (isAssignmentsLoading || isQuizzesLoading) && !assignments && !quizzes
    : isGlobalLoading && !globalAlerts;

  if (isLoading) {
    return (
      <div className="space-y-1.5 animate-pulse w-full max-w-full overflow-hidden">
        <div className="h-10 w-full rounded-md bg-slate-100 dark:bg-slate-800/50" />
        <div className="h-10 w-full rounded-md bg-slate-100 dark:bg-slate-800/50" />
      </div>
    );
  }

  if (upcomingItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-3 text-center rounded-lg bg-white/70 dark:bg-slate-800/40 border border-indigo-200/60 dark:border-slate-800 p-2.5 shadow-2xs w-full max-w-full overflow-hidden">
        <div className="w-6 h-6 rounded-md bg-indigo-50 dark:bg-slate-800 flex items-center justify-center text-indigo-600 mb-1">
          <Calendar className="w-3.5 h-3.5" />
        </div>
        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 truncate max-w-full">
          {isTeacher ? 'Chưa có việc cần xử lý' : 'Không có hạn nộp gần'}
        </p>
      </div>
    );
  }

  return (
    <div
      className="space-y-1.5 w-full max-w-full overflow-hidden box-border"
      data-class-id={classId}
    >
      {upcomingItems.map((item) => {
        const badgeConfig = getItemBadgeConfig(item.type);
        const IconComponent = badgeConfig.icon;
        return (
          <Link
            key={item.id}
            href={item.href}
            title={`${badgeConfig.label}: ${item.title} (${item.due})`}
            className="block w-full max-w-full overflow-hidden box-border p-2 rounded-lg bg-white/95 hover:bg-white dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-indigo-200/70 hover:border-indigo-300 dark:border-slate-700 shadow-2xs transition-all group"
          >
            <div className="flex items-start gap-1.5 w-full max-w-full overflow-hidden">
              <div
                className={`size-5 rounded flex items-center justify-center shrink-0 mt-0.5 ${badgeConfig.iconClass}`}
              >
                <IconComponent className="w-3 h-3" />
              </div>
              <div className="flex-1 min-w-0 overflow-hidden">
                <div className="flex items-center gap-1 max-w-full overflow-hidden">
                  <span
                    className={`text-[9px] font-black uppercase px-1 py-0.2 rounded shrink-0 leading-tight ${badgeConfig.badgeClass}`}
                  >
                    {badgeConfig.label}
                  </span>
                  <p className="text-[11px] font-bold text-slate-900 dark:text-slate-200 group-hover:text-indigo-950 dark:group-hover:text-white truncate">
                    {item.title}
                  </p>
                </div>
                <div className="text-[10px] mt-0.5 font-bold flex items-center gap-1 truncate">
                  {item.isUrgent ? (
                    <span className="text-rose-600 dark:text-rose-400 font-extrabold flex items-center gap-0.5 truncate">
                      <AlertCircle className="w-2.5 h-2.5 shrink-0" />
                      {item.due}
                    </span>
                  ) : (
                    <span className="text-slate-600 dark:text-slate-400 font-semibold flex items-center gap-0.5 truncate">
                      <Clock className="w-2.5 h-2.5 shrink-0 text-slate-400" />
                      {item.due}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
