'use client';

import Link from 'next/link';
import {
  BookOpen,
  ClipboardList,
  ExternalLink,
  FileText,
  HelpCircle,
  MessageSquare,
  Video,
} from 'lucide-react';
import { formatDateTimeVi } from '@/lib/formatters';
import type { ChatResourceMetadata, ChatResourceType } from '@/types/chat';
import { getResourceTypeLabel } from '../../utils/chat-format.util';

interface ClassResourceCardProps {
  metadata: ChatResourceMetadata;
  isMe: boolean;
}

const RESOURCE_ICON: Record<ChatResourceType, React.ComponentType<{ className?: string }>> = {
  material: BookOpen,
  reference: FileText,
  assignment: ClipboardList,
  quiz: HelpCircle,
  forum: MessageSquare,
  meeting: Video,
};

export function ClassResourceCard({ metadata, isMe }: ClassResourceCardProps) {
  const Icon = RESOURCE_ICON[metadata.resourceType] ?? BookOpen;

  return (
    <div
      className={
        isMe
          ? 'mt-2 rounded-xl border border-cyan-200/80 bg-white text-slate-900 p-3 shadow-xs'
          : 'mt-2 rounded-xl border border-border bg-slate-50/90 dark:bg-slate-900/70 text-foreground p-3'
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="size-9 rounded-lg bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
            <Icon className="size-4.5" />
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300">
              {getResourceTypeLabel(metadata.resourceType)}
            </div>
            <div className="text-sm font-semibold truncate">{metadata.title}</div>
            {metadata.subtitle && (
              <div className="text-xs text-muted-foreground truncate">{metadata.subtitle}</div>
            )}
            {metadata.dueAt && (
              <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5">
                Thời hạn: {formatDateTimeVi(metadata.dueAt)}
              </div>
            )}
          </div>
        </div>
        <Link
          href={metadata.targetUrl}
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
        >
          <span>Mở</span>
          <ExternalLink className="size-3" />
        </Link>
      </div>
    </div>
  );
}
