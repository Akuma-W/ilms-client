'use client';

import { cn } from '@/lib/utils';
import type { ChatMessageReaction } from '@/types/chat';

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
        return (
          <button
            key={r.emoji}
            type="button"
            title={r.userNames.join(', ')}
            onClick={() => onReact(messageId, r.emoji)}
            className={cn(
              'px-2 py-0.5 rounded-full text-xs border flex items-center gap-1',
              reactedByMe
                ? 'bg-blue-50 border-blue-300 text-blue-800 dark:bg-cyan-950/60 dark:border-cyan-700 dark:text-cyan-200'
                : 'bg-card border-border text-foreground',
            )}
          >
            <span>{r.emoji}</span>
            <span className="font-semibold">{r.count}</span>
          </button>
        );
      })}
    </div>
  );
}
