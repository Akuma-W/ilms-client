'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useChatUnreadTotal } from '@/features/chat/hooks/use-chat-unread-total';

export function ChatHeaderButton() {
  const { unreadTotal } = useChatUnreadTotal(30000);

  return (
    <Link href="/chats" aria-label="Tin nhắn">
      <Button
        variant="ghost"
        size="icon"
        className="relative text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 size-9 rounded-xl transition-all"
        title="Tin nhắn"
      >
        <MessageCircle className="w-4.5 h-4.5" />
        {unreadTotal > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
            {unreadTotal > 99 ? '99+' : unreadTotal}
          </span>
        )}
      </Button>
    </Link>
  );
}
