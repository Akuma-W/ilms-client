'use client';

import { useState } from 'react';
import { Check, Pencil, Reply, RotateCcw, Smile, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { ChatMemberRole, ChatMessageItem } from '@/types/chat';
import { chatMessagesService } from '../../services/chat-messages.service';
import {
  canEditMessage,
  extractInitials,
  formatChatClock,
  splitTextWithUrls,
} from '../../utils/chat-format.util';
import { MessageAttachments } from './message-attachments';
import { MessageReactions } from './message-reactions';

interface MessageBubbleProps {
  message: ChatMessageItem;
  currentUserId: string;
  myRoomRole: ChatMemberRole;
  isHighlighted: boolean;
  onReply: (message: ChatMessageItem) => void;
  onJumpToMessage: (messageId: string) => void;
  onEdit: (messageId: string, content: string) => Promise<void>;
  onDelete: (messageId: string) => Promise<void>;
  onReact: (messageId: string, emoji: string) => void;
  onRetryFailed?: (message: ChatMessageItem) => void;
}

const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '😡'];

export function MessageBubble({
  message,
  currentUserId,
  myRoomRole,
  isHighlighted,
  onReply,
  onJumpToMessage,
  onEdit,
  onDelete,
  onReact,
  onRetryFailed,
}: MessageBubbleProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.content);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  if (message.messageType === 'system') {
    return (
      <div className="flex justify-center my-1">
        <span className="px-3 py-1 rounded-full bg-muted/80 text-muted-foreground text-xs">
          {message.content}
        </span>
      </div>
    );
  }

  const isMe = message.senderUserId === currentUserId;
  const allowEdit = canEditMessage(message, currentUserId);
  const allowDelete =
    !message.isDeleted && (isMe || myRoomRole === 'owner' || myRoomRole === 'admin');

  const handleOpenAttachment = async () => {
    const url = await chatMessagesService.getAttachmentUrl(message.roomId, message.id);
    if (!url) return;
    if (message.messageType === 'image') {
      setImagePreviewUrl(url);
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSaveEdit = async () => {
    const trimmed = editText.trim();
    if (!trimmed) return;
    await onEdit(message.id, trimmed);
    setIsEditing(false);
  };

  return (
    <div
      id={`chat-msg-${message.id}`}
      className={cn(
        'group flex gap-2.5 max-w-[85%] sm:max-w-[74%] rounded-xl px-1.5 py-1 transition-colors',
        isMe ? 'self-end flex-row-reverse' : 'self-start',
        isHighlighted && 'bg-amber-500/15 ring-1 ring-amber-500/50',
      )}
    >
      {!isMe && (
        <div className="shrink-0 mt-5">
          {message.senderAvatarUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={message.senderAvatarUrl}
              alt={message.senderName}
              className="size-8 rounded-full object-cover border border-border"
            />
          ) : (
            <span className="size-8 rounded-full bg-teal-700 text-white text-[11px] font-bold flex items-center justify-center">
              {extractInitials(message.senderName)}
            </span>
          )}
        </div>
      )}

      <div className={cn('min-w-0 flex flex-col', isMe ? 'items-end' : 'items-start')}>
        <div className="text-[11px] text-muted-foreground mb-1 flex items-center gap-1.5">
          {!isMe && <span className="font-semibold text-foreground">{message.senderName}</span>}
          <span>{formatChatClock(message.sendAt)}</span>
          {message.isEdited && !message.isDeleted && <span>· Đã chỉnh sửa</span>}
        </div>

        <div className={cn('flex items-end gap-1.5', isMe && 'flex-row-reverse')}>
          <div
            className={cn(
              'rounded-2xl px-3.5 py-2.5 text-sm shadow-xs wrap-break-word',
              message.isDeleted
                ? 'bg-muted/70 text-muted-foreground italic border border-border'
                : isMe
                  ? 'bg-linear-to-br from-cyan-600 to-blue-600 text-white rounded-tr-xs'
                  : 'bg-card text-foreground border border-border rounded-tl-xs',
            )}
          >
            {message.replyTo && !message.isDeleted && (
              <button
                type="button"
                onClick={() => onJumpToMessage(message.replyTo!.id)}
                className={cn(
                  'w-full text-left mb-2 px-2.5 py-1.5 rounded-lg border-l-2 text-xs',
                  isMe
                    ? 'bg-white/15 border-white/80 text-white/95'
                    : 'bg-muted/70 border-cyan-600 text-muted-foreground',
                )}
              >
                <div className="font-semibold">{message.replyTo.senderName}</div>
                <div className="truncate">{message.replyTo.contentPreview}</div>
              </button>
            )}

            {message.isDeleted ? (
              <span>[Tin nhắn đã bị thu hồi]</span>
            ) : isEditing ? (
              <div className="flex items-center gap-1.5 min-w-52">
                <Input
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="h-8 text-xs bg-background text-foreground"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleSaveEdit();
                    if (e.key === 'Escape') setIsEditing(false);
                  }}
                />
                <Button
                  type="button"
                  size="icon"
                  className="size-8"
                  onClick={() => void handleSaveEdit()}
                >
                  <Check className="size-3.5" />
                </Button>
              </div>
            ) : (
              <>
                {message.content && (
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {splitTextWithUrls(message.content).map((part, idx) =>
                      part.isUrl ? (
                        <a
                          key={idx}
                          href={part.text}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            'underline break-all',
                            isMe ? 'text-cyan-100' : 'text-blue-600 dark:text-cyan-400',
                          )}
                        >
                          {part.text}
                        </a>
                      ) : (
                        <span key={idx}>{part.text}</span>
                      ),
                    )}
                  </p>
                )}

                <MessageAttachments
                  message={message}
                  isMe={isMe}
                  onOpenAttachment={() => void handleOpenAttachment()}
                />
              </>
            )}
          </div>

          {!message.isDeleted && message.deliveryStatus !== 'sending' && (
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 shrink-0">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7 rounded-full"
                    aria-label="Thả cảm xúc"
                  >
                    <Smile className="size-3.5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-1.5 flex gap-1" align={isMe ? 'end' : 'start'}>
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => onReact(message.id, emoji)}
                      className="size-7 rounded-md hover:bg-muted flex items-center justify-center text-base"
                    >
                      {emoji}
                    </button>
                  ))}
                </PopoverContent>
              </Popover>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 rounded-full"
                aria-label="Trả lời"
                onClick={() => onReply(message)}
              >
                <Reply className="size-3.5" />
              </Button>

              {allowEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7 rounded-full"
                  aria-label="Chỉnh sửa"
                  onClick={() => {
                    setEditText(message.content);
                    setIsEditing(true);
                  }}
                >
                  <Pencil className="size-3.5" />
                </Button>
              )}

              {allowDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7 rounded-full text-destructive"
                  aria-label="Thu hồi tin nhắn"
                  onClick={() => void onDelete(message.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>
          )}
        </div>

        {!message.isDeleted && (
          <MessageReactions
            messageId={message.id}
            reactions={message.reactions}
            currentUserId={currentUserId}
            onReact={onReact}
          />
        )}

        {message.deliveryStatus === 'sending' && (
          <span className="text-[11px] text-muted-foreground mt-0.5">Đang gửi...</span>
        )}
        {message.deliveryStatus === 'failed' && onRetryFailed && (
          <button
            type="button"
            onClick={() => onRetryFailed(message)}
            className="text-[11px] text-destructive mt-0.5 inline-flex items-center gap-1"
          >
            <RotateCcw className="size-3" />
            <span>Gửi thất bại · Thử lại</span>
          </button>
        )}

        {imagePreviewUrl && (
          <div
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
            onClick={() => setImagePreviewUrl(null)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreviewUrl}
              alt={message.attachmentName || 'Xem ảnh'}
              className="max-w-full max-h-[88vh] rounded-xl shadow-2xl"
            />
          </div>
        )}
      </div>
    </div>
  );
}
