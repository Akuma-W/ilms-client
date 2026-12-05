'use client';

import { useRef, useState } from 'react';
import { BookOpen, Paperclip, Send, Smile, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { uploadService } from '@/features/upload/services/upload.service';
import type { ChatMessageItem, ChatRoomItem, SendChatMessageInput } from '@/types/chat';
import { COMPOSER_EMOJIS } from '../../utils/chat-format.util';
import { ChatTooltip } from '../shared/chat-tooltip';

interface MessageComposerProps {
  room: ChatRoomItem;
  replyTo: ChatMessageItem | null;
  onCancelReply: () => void;
  onSendMessage: (payload: SendChatMessageInput) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
  onOpenResourcePicker: () => void;
}

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_MESSAGE_LENGTH = 4000;

export function MessageComposer({
  room,
  replyTo,
  onCancelReply,
  onSendMessage,
  onTyping,
  onOpenResourcePicker,
}: MessageComposerProps) {
  const [text, setText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSendText = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      toast.error(`Tin nhắn không được vượt quá ${MAX_MESSAGE_LENGTH} ký tự.`);
      return;
    }
    setText('');
    onTyping(false);
    await onSendMessage({
      content: trimmed,
      messageType: 'text',
      replyToId: replyTo?.id,
    });
  };

  const handleUploadFiles = async (files: File[]) => {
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
      if (valid.length === 1) {
        const file = valid[0];
        const formData = new FormData();
        formData.append('file', file);
        const res = await uploadService.uploadFile(formData, folder);
        if (!res.success || !res.data?.key) {
          toast.error(res.message || 'Tải tệp lên thất bại');
          return;
        }
        const isImage = file.type.startsWith('image/');
        await onSendMessage({
          content: text.trim() || file.name,
          messageType: isImage ? 'image' : 'file',
          attachmentUrl: res.data.key,
          attachmentName: file.name,
          attachmentSize: file.size,
          replyToId: replyTo?.id,
        });
        setText('');
      } else {
        const res = await uploadService.uploadFiles(valid, folder);
        if (!res.success || res.data.length === 0) {
          toast.error(res.message || 'Tải nhiều tệp lên thất bại');
          return;
        }
        for (let i = 0; i < valid.length; i++) {
          const uploaded = res.data[i];
          if (!uploaded?.key) continue;
          const file = valid[i];
          const isImage = file.type.startsWith('image/');
          await onSendMessage({
            content: file.name,
            messageType: isImage ? 'image' : 'file',
            attachmentUrl: uploaded.key,
            attachmentName: file.name,
            attachmentSize: file.size,
            replyToId: i === 0 ? replyTo?.id : undefined,
          });
        }
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div
      className="bg-card border-t border-border px-3 sm:px-4 py-3 space-y-2 shrink-0"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const dropped = Array.from(e.dataTransfer.files);
        if (dropped.length > 0) void handleUploadFiles(dropped);
      }}
    >
      {replyTo && (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-muted/70 border-l-2 border-blue-800 text-xs">
          <span className="truncate text-muted-foreground">
            Đang trả lời <strong className="text-foreground">{replyTo.senderName}</strong>:{' '}
            {replyTo.content || '[Tệp đính kèm]'}
          </span>
          <ChatTooltip label="Hủy trả lời">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-6"
              aria-label="Hủy trả lời"
              onClick={onCancelReply}
            >
              <X className="size-3.5" />
            </Button>
          </ChatTooltip>
        </div>
      )}

      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []);
            e.target.value = '';
            if (picked.length > 0) void handleUploadFiles(picked);
          }}
        />

        <ChatTooltip label="Đính kèm ảnh hoặc tệp (≤ 20MB)">
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={isUploading}
            className="size-9.5 rounded-xl shrink-0"
            aria-label="Đính kèm ảnh hoặc tệp"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip className="size-4" />
          </Button>
        </ChatTooltip>

        {room.type === 'class_group' && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9.5 px-2.5 rounded-xl shrink-0 gap-1.5 text-xs border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300"
            onClick={onOpenResourcePicker}
          >
            <BookOpen className="size-4" />
            <span className="hidden sm:inline">Tài nguyên lớp</span>
          </Button>
        )}

        <Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-9.5 rounded-xl shrink-0"
                  aria-label="Chọn biểu tượng cảm xúc"
                >
                  <Smile className="size-4" />
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>Chèn biểu tượng cảm xúc</TooltipContent>
          </Tooltip>
          <PopoverContent className="w-auto p-1.5 flex gap-1" align="start">
            {COMPOSER_EMOJIS.map((item) => (
              <ChatTooltip key={item.emoji} label={item.label}>
                <button
                  type="button"
                  aria-label={item.label}
                  onClick={() => setText((prev) => `${prev}${item.emoji}`)}
                  className="size-7 rounded-md hover:bg-muted flex items-center justify-center text-base cursor-pointer"
                >
                  {item.emoji}
                </button>
              </ChatTooltip>
            ))}
          </PopoverContent>
        </Popover>

        <textarea
          rows={1}
          value={text}
          disabled={isUploading}
          onChange={(e) => {
            setText(e.target.value);
            onTyping(e.target.value.trim().length > 0);
          }}
          onPaste={(e) => {
            const files = Array.from(e.clipboardData.files);
            if (files.length > 0) {
              e.preventDefault();
              void handleUploadFiles(files);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void handleSendText();
            }
          }}
          placeholder={
            isUploading
              ? 'Đang tải tệp lên...'
              : 'Nhập tin nhắn, kéo thả tệp hoặc dán ảnh (Ctrl+V)...'
          }
          className="flex-1 min-h-9.5 max-h-28 resize-none rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />

        <Button
          type="button"
          disabled={!text.trim() || isUploading}
          onClick={() => void handleSendText()}
          className="h-9.5 px-3.5 rounded-xl bg-linear-to-r from-blue-900 to-cyan-600 text-white font-semibold gap-1.5 shrink-0"
        >
          <Send className="size-4" />
          <span className="hidden sm:inline">Gửi</span>
        </Button>
      </div>
    </div>
  );
}
