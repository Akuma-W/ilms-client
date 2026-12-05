'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Download, ExternalLink, Eye } from 'lucide-react';
import { FilePreviewModal } from '@/components/resources/file-preview-modal';
import { Button } from '@/components/ui/button';
import type { ChatMessageItem } from '@/types/chat';
import { useChatRoomMedia } from '../../hooks/use-chat-room-details';
import {
  chatAttachmentToPreviewItem,
  downloadChatAttachment,
} from '../../utils/chat-attachment.util';
import { extractFirstUrl } from '../../utils/chat-format.util';
import { ChatTooltip } from '../shared/chat-tooltip';

interface ChatMediaVaultProps {
  roomId: string;
  defaultTab: 'resource' | 'file' | 'image' | 'link';
}

const MEDIA_TABS = [
  { key: 'resource', label: 'Tài nguyên' },
  { key: 'file', label: 'Tệp' },
  { key: 'image', label: 'Ảnh' },
  { key: 'link', label: 'Liên kết' },
] as const;

export function ChatMediaVault({ roomId, defaultTab }: ChatMediaVaultProps) {
  const [mediaTab, setMediaTab] = useState<'resource' | 'file' | 'image' | 'link'>(defaultTab);
  const [previewMsg, setPreviewMsg] = useState<ChatMessageItem | null>(null);
  const { mediaItems } = useChatRoomMedia(roomId, mediaTab, true);

  const previewItem = previewMsg ? chatAttachmentToPreviewItem(previewMsg) : null;

  return (
    <div className="border-t border-border pt-4 space-y-2.5">
      <div className="text-xs font-bold uppercase text-muted-foreground">Kho chia sẻ</div>
      <div className="grid grid-cols-2 gap-1.5">
        {MEDIA_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setMediaTab(t.key)}
            className={
              mediaTab === t.key
                ? 'py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold'
                : 'py-1.5 rounded-lg bg-muted text-muted-foreground text-xs'
            }
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="max-h-44 overflow-y-auto space-y-1.5">
        {mediaItems.length === 0 ? (
          <div className="text-xs text-muted-foreground py-2">Chưa có mục nào.</div>
        ) : (
          mediaItems.map((item) => {
            const label = item.metadata?.title || item.attachmentName || item.content;
            if (item.messageType === 'resource' && item.metadata?.targetUrl) {
              return (
                <Link
                  key={item.id}
                  href={item.metadata.targetUrl}
                  className="flex items-center justify-between gap-2 p-2 rounded-lg border border-border bg-muted/30 hover:bg-muted/70 text-xs transition-colors"
                >
                  <span className="truncate">{label}</span>
                  <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
                </Link>
              );
            }

            if (mediaTab === 'link') {
              const firstUrl = extractFirstUrl(item.content);
              if (firstUrl) {
                return (
                  <a
                    key={item.id}
                    href={firstUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 p-2 rounded-lg border border-border bg-muted/30 hover:bg-muted/70 text-xs transition-colors"
                  >
                    <span className="truncate">{firstUrl}</span>
                    <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
                  </a>
                );
              }
            }

            if (item.attachmentUrl) {
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-1.5 p-1.5 pl-2 rounded-lg border border-border bg-muted/30 hover:bg-muted/70 text-xs transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewMsg(item)}
                    className="flex-1 min-w-0 text-left truncate cursor-pointer"
                  >
                    {label}
                  </button>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <ChatTooltip label="Xem trước tài liệu">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Xem trước tài liệu"
                        onClick={() => setPreviewMsg(item)}
                        className="size-6 rounded-md"
                      >
                        <Eye className="size-3" />
                      </Button>
                    </ChatTooltip>
                    <ChatTooltip label="Tải về máy">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Tải về máy"
                        onClick={() => void downloadChatAttachment(roomId, item)}
                        className="size-6 rounded-md"
                      >
                        <Download className="size-3" />
                      </Button>
                    </ChatTooltip>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className="p-2 rounded-lg border border-border bg-muted/30 text-xs truncate"
              >
                {label}
              </div>
            );
          })
        )}
      </div>

      {previewItem && (
        <FilePreviewModal
          item={previewItem}
          isOpen={Boolean(previewMsg)}
          onOpenChange={(open) => {
            if (!open) setPreviewMsg(null);
          }}
        />
      )}
    </div>
  );
}
