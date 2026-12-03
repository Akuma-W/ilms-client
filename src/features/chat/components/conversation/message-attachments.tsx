'use client';

import { FileText } from 'lucide-react';
import { formatFileSize } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { ChatMessageItem } from '@/types/chat';
import { ClassResourceCard } from './class-resource-card';

interface MessageAttachmentsProps {
  message: ChatMessageItem;
  isMe: boolean;
  onOpenAttachment: () => void;
}

export function MessageAttachments({ message, isMe, onOpenAttachment }: MessageAttachmentsProps) {
  return (
    <>
      {(message.messageType === 'image' || message.messageType === 'file') &&
        message.attachmentUrl && (
          <button
            type="button"
            onClick={onOpenAttachment}
            className={cn(
              'mt-2 flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left text-xs',
              isMe
                ? 'bg-white/15 border-white/25 text-white hover:bg-white/20'
                : 'bg-muted/50 border-border text-foreground hover:bg-muted',
            )}
          >
            <FileText className="size-4 shrink-0" />
            <div className="min-w-0">
              <div className="font-semibold truncate max-w-52">
                {message.attachmentName || 'Tệp đính kèm'}
              </div>
              <div className="text-[11px] opacity-80">
                {formatFileSize(message.attachmentSize, '0 B')} · Nhấn để xem/tải
              </div>
            </div>
          </button>
        )}

      {message.messageType === 'resource' && message.metadata && (
        <ClassResourceCard metadata={message.metadata} isMe={isMe} />
      )}
    </>
  );
}
