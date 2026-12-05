'use client';

import { useRef, useState } from 'react';
import { Paperclip, RotateCcw, Send, WifiOff } from 'lucide-react';
import { toast } from 'sonner';
import { FilePreviewModal } from '@/components/resources/file-preview-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { uploadService } from '@/features/upload/services/upload.service';
import { cn } from '@/lib/utils';
import type { ChatMessageItem, ChatRoomItem, SendChatMessageInput } from '@/types/chat';
import {
  chatAttachmentToPreviewItem,
  downloadChatAttachment,
} from '../../utils/chat-attachment.util';
import { formatChatClock } from '../../utils/chat-format.util';
import { MessageAttachments } from '../conversation/message-attachments';
import { ChatTooltip } from '../shared/chat-tooltip';

const MAX_FILE_BYTES = 20 * 1024 * 1024;

interface ChatDrawerConversationProps {
  room: ChatRoomItem;
  currentUserId: string;
  messages: ChatMessageItem[];
  isLoading: boolean;
  isConnected: boolean;
  onSendMessage: (payload: SendChatMessageInput) => Promise<void>;
  onRetryFailed: (failed: ChatMessageItem) => void;
}

// Renders quick conversation timeline and composer inside the Header Chat Drawer
export function ChatDrawerConversation({
  room,
  currentUserId,
  messages,
  isLoading,
  isConnected,
  onSendMessage,
  onRetryFailed,
}: ChatDrawerConversationProps) {
  const [draft, setDraft] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [previewMsg, setPreviewMsg] = useState<ChatMessageItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const previewItem = previewMsg ? chatAttachmentToPreviewItem(previewMsg) : null;

  const handleSendText = async () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (trimmed.length > 4000) {
      toast.error('Tin nhắn không được vượt quá 4000 ký tự.');
      return;
    }
    setDraft('');
    await onSendMessage({ content: trimmed, messageType: 'text' });
  };

  const handlePickFiles = async (files: File[]) => {
    if (files.length === 0) return;
    const valid = files.filter((f) => {
      if (f.size > MAX_FILE_BYTES) {
        toast.error(`Tệp "${f.name}" vượt quá giới hạn 20MB.`);
        return false;
      }
      return true;
    });
    if (valid.length === 0) return;

    setIsUploading(true);
    try {
      const folder = `chat/${room.id}`;
      for (const file of valid) {
        const formData = new FormData();
        formData.append('file', file);
        const res = await uploadService.uploadFile(formData, folder);
        if (!res.success || !res.data?.key) {
          toast.error(res.message || 'Tải tệp lên thất bại');
          continue;
        }
        await onSendMessage({
          content: file.name,
          messageType: file.type.startsWith('image/') ? 'image' : 'file',
          attachmentUrl: res.data.key,
          attachmentName: file.name,
          attachmentSize: file.size,
        });
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {!isConnected && (
        <div className="px-3 py-1.5 bg-amber-500/15 border-b border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs flex items-center justify-center gap-1.5 shrink-0">
          <WifiOff className="size-3.5 shrink-0" />
          <span>Mất kết nối. Đang tự động kết nối lại...</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-muted/20">
        {isLoading ? (
          <div className="text-center text-xs text-muted-foreground py-8">
            Đang tải lịch sử tin nhắn...
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center text-xs text-muted-foreground py-8">
            Hãy gửi tin nhắn đầu tiên để bắt đầu trao đổi!
          </div>
        ) : (
          messages.map((m) => {
            if (m.messageType === 'system') {
              return (
                <div key={m.id} className="flex justify-center">
                  <span className="px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground text-[11px]">
                    {m.content}
                  </span>
                </div>
              );
            }
            const isMe = m.senderUserId === currentUserId;
            return (
              <div
                key={m.clientMessageId || m.id}
                className={cn('flex flex-col', isMe ? 'items-end' : 'items-start')}
              >
                <div className="text-[10px] text-muted-foreground mb-0.5 px-1">
                  {!isMe && (
                    <span className="font-semibold text-foreground">{m.senderName} · </span>
                  )}
                  <span>{formatChatClock(m.sendAt)}</span>
                  {m.isEdited && !m.isDeleted && <span> · Đã sửa</span>}
                </div>
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-3 py-2 text-xs wrap-break-word',
                    m.isDeleted
                      ? 'bg-muted/70 text-muted-foreground italic border border-border'
                      : isMe
                        ? 'bg-linear-to-br from-cyan-600 to-blue-600 text-white rounded-tr-xs'
                        : 'bg-card border border-border text-foreground rounded-tl-xs',
                  )}
                >
                  {m.isDeleted ? (
                    <span>[Tin nhắn đã bị thu hồi]</span>
                  ) : (
                    <>
                      {m.content && <p className="whitespace-pre-wrap">{m.content}</p>}
                      <MessageAttachments
                        message={m}
                        isMe={isMe}
                        onOpenAttachment={() => setPreviewMsg(m)}
                        onDownloadAttachment={() => void downloadChatAttachment(room.id, m)}
                      />
                    </>
                  )}
                </div>
                {m.deliveryStatus === 'sending' && (
                  <span className="text-[10px] text-muted-foreground mt-0.5">Đang gửi...</span>
                )}
                {m.deliveryStatus === 'failed' && (
                  <button
                    type="button"
                    onClick={() => onRetryFailed(m)}
                    className="text-[10px] text-destructive mt-0.5 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="size-2.5" />
                    <span>Gửi thất bại · Thử lại</span>
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="p-3 border-t border-border bg-card flex items-center gap-1.5 shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []);
            e.target.value = '';
            if (picked.length > 0) void handlePickFiles(picked);
          }}
        />
        <ChatTooltip label="Đính kèm ảnh hoặc tệp (≤ 20MB)">
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={isUploading}
            aria-label="Đính kèm ảnh hoặc tệp"
            onClick={() => fileInputRef.current?.click()}
            className="size-9 rounded-xl shrink-0"
          >
            <Paperclip className="size-4" />
          </Button>
        </ChatTooltip>
        <Input
          value={draft}
          disabled={isUploading}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void handleSendText();
          }}
          placeholder={isUploading ? 'Đang tải tệp lên...' : 'Nhập tin nhắn...'}
          className="h-9 text-xs rounded-xl"
        />
        <ChatTooltip label="Gửi tin nhắn">
          <Button
            type="button"
            size="icon"
            disabled={!draft.trim() || isUploading}
            aria-label="Gửi tin nhắn"
            onClick={() => void handleSendText()}
            className="size-9 rounded-xl bg-linear-to-r from-blue-900 to-cyan-600 text-white shrink-0"
          >
            <Send className="size-3.5" />
          </Button>
        </ChatTooltip>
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
