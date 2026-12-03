'use client';

import { useState } from 'react';
import { useChatRoomMedia } from '../../hooks/use-chat-room-details';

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
  const { mediaItems } = useChatRoomMedia(roomId, mediaTab, true);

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
          mediaItems.map((item) => (
            <div
              key={item.id}
              className="p-2 rounded-lg border border-border bg-muted/30 text-xs truncate"
            >
              {item.metadata?.title || item.attachmentName || item.content}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
