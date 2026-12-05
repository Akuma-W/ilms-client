'use client';

import { Download, Eye, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatFileSize } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { ChatMessageItem } from '@/types/chat';
import { ChatTooltip } from '../shared/chat-tooltip';
import { ClassResourceCard } from './class-resource-card';

interface MessageAttachmentsProps {
  message: ChatMessageItem;
  isMe: boolean;
  onOpenAttachment: () => void;
  onDownloadAttachment: () => void;
}

export function MessageAttachments({
  message,
  isMe,
  onOpenAttachment,
  onDownloadAttachment,
}: MessageAttachmentsProps) {
  return (
    <>
      {(message.messageType === 'image' || message.messageType === 'file') &&
        message.attachmentUrl && (
          <div
            className={cn(
              'mt-2 flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs',
              isMe
                ? 'bg-white/15 border-white/25 text-white'
                : 'bg-muted/50 border-border text-foreground',
            )}
          >
            <button
              type="button"
              onClick={onOpenAttachment}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left hover:opacity-90 cursor-pointer"
            >
              <FileText className="size-4 shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold truncate max-w-44 sm:max-w-52">
                  {message.attachmentName || 'Tệp đính kèm'}
                </div>
                <div className="text-[11px] opacity-80">
                  {formatFileSize(message.attachmentSize, '0 B')} · Nhấn để xem
                </div>
              </div>
            </button>

            <div className="flex items-center gap-0.5 shrink-0">
              <ChatTooltip label="Xem trước tài liệu">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Xem trước tài liệu"
                  onClick={onOpenAttachment}
                  className={cn(
                    'size-7 rounded-lg',
                    isMe ? 'text-white hover:bg-white/20 hover:text-white' : '',
                  )}
                >
                  <Eye className="size-3.5" />
                </Button>
              </ChatTooltip>
              <ChatTooltip label="Tải tài liệu về máy">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Tải tài liệu về máy"
                  onClick={onDownloadAttachment}
                  className={cn(
                    'size-7 rounded-lg',
                    isMe ? 'text-white hover:bg-white/20 hover:text-white' : '',
                  )}
                >
                  <Download className="size-3.5" />
                </Button>
              </ChatTooltip>
            </div>
          </div>
        )}

      {message.messageType === 'resource' && message.metadata && (
        <ClassResourceCard metadata={message.metadata} isMe={isMe} />
      )}
    </>
  );
}
