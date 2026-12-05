'use client';

import { cn } from '@/lib/utils';
import type { ChatMessageReaction } from '@/types/chat';
import { getEmojiLabel } from '../../utils/chat-format.util';
import { ChatTooltip } from '../shared/chat-tooltip';

interface MessageReactionsProps {
  messageId: string;
  reactions: ChatMessageReaction[];
  currentUserId: string;
  onReact: (messageId: string, emoji: string) => void;
}

export function MessageReactions({
  messageId,
  reactions,
  currentUserId,
  onReact,
}: MessageReactionsProps) {
  if (reactions.length === 0) return null;

  return (
    <div className="flex items-center gap-1 mt-1 flex-wrap">
      {reactions.map((r) => {
        const reactedByMe = r.userIds.includes(currentUserId);
        const tooltipLabel =
          r.userNames.length > 0
            ? `${getEmojiLabel(r.emoji)} · ${r.userNames.join(', ')}`
            : getEmojiLabel(r.emoji);

        return (
          <ChatTooltip key={r.emoji} label={tooltipLabel}>
            <button
              type="button"
              aria-label={tooltipLabel}
              onClick={() => onReact(messageId, r.emoji)}
              className={cn(
                'px-2 py-0.5 rounded-full text-xs border flex items-center gap-1 cursor-pointer',
                reactedByMe
                  ? 'bg-blue-50 border-blue-300 text-blue-800 dark:bg-cyan-950/60 dark:border-cyan-700 dark:text-cyan-200'
                  : 'bg-card border-border text-foreground',
              )}
            >
              <span>{r.emoji}</span>
              <span className="font-semibold">{r.count}</span>
            </button>
          </ChatTooltip>
        );
      })}
    </div>
  );
}
