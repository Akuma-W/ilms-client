'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { NotificationItemType as NotificationItemType } from '@/types/notification';
import {
  getNotificationLink,
  getNotificationVisualMeta,
  getRelativeTime,
} from '../utils/notification-link.util';

interface NotificationItemProps {
  item: NotificationItemType;
  onRead?: (id: string) => void;
  onDelete?: (id: string) => void;
  onClosePopover?: () => void;
}

// Renders category-specific icon for notification item
function NotificationIcon({ type }: { type: string }) {
  if (type.startsWith('assignment_due') || type.includes('deadline')) {
    return <Clock className="w-4 h-4" />;
  }
  if (type.includes('grade')) {
    return <Award className="w-4 h-4" />;
  }
  if (type.includes('quiz')) {
    return <GraduationCap className="w-4 h-4" />;
  }
  if (type.includes('rejected') || type.includes('banned') || type.includes('locked')) {
    return <AlertTriangle className="w-4 h-4" />;
  }
  if (type.includes('meeting')) {
    return <Calendar className="w-4 h-4" />;
  }
  if (type.startsWith('class_')) {
    return <BookOpen className="w-4 h-4" />;
  }
  return <Sparkles className="w-4 h-4" />;
}

export function NotificationItem({
  item,
  onRead,
  onDelete,
  onClosePopover,
}: NotificationItemProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const meta = getNotificationVisualMeta(item.type);
  const relativeTime = getRelativeTime(item.createdAt);
  const destinationUrl = getNotificationLink(item);
  const isLongContent = item.content.length > 180;

  const handleClick = () => {
    if (!item.isRead && onRead) {
      onRead(item.id);
    }
    if (onClosePopover) {
      onClosePopover();
    }
    router.push(destinationUrl);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        'group relative flex items-start gap-3 p-3.5 border-b border-slate-100 dark:border-slate-800/80 transition-all duration-150 cursor-pointer',
        item.isRead
          ? 'bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'
          : 'bg-indigo-50/50 dark:bg-indigo-950/20 hover:bg-indigo-50 dark:hover:bg-indigo-950/30',
      )}
    >
      {/* Category Icon */}
      <div
        className={cn(
          'size-8 rounded-lg flex items-center justify-center shrink-0 border mt-0.5',
          meta.colorClass,
        )}
      >
        <NotificationIcon type={item.type} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pr-1">
        <div className="flex items-start gap-1.5 mb-0.5">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 wrap-break-word leading-snug">
            {item.title}
          </span>
        </div>
        <p
          className={cn(
            'text-xs text-slate-600 dark:text-slate-400 whitespace-pre-line wrap-break-word leading-relaxed',
            isLongContent && !expanded && 'line-clamp-4',
          )}
        >
          {item.content}
        </p>
        {isLongContent && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded((prev) => !prev);
            }}
            className="mt-1 text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
          >
            {expanded ? 'Thu gọn' : 'Xem thêm'}
          </button>
        )}
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">
            {relativeTime}
          </span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
            {meta.badgeLabel}
          </span>
        </div>
      </div>

      {/* Actions: Unread dot & Delete button */}
      <div className="flex flex-col items-end justify-between self-stretch shrink-0">
        {!item.isRead ? (
          <span
            data-testid="unread-dot"
            className="size-2 rounded-full bg-cyan-500 mt-1 ring-2 ring-cyan-500/20"
          />
        ) : (
          <div className="size-2" />
        )}
        {onDelete && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                data-testid="delete-notification-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-all"
                aria-label="Xóa thông báo"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="left">Xóa thông báo</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
