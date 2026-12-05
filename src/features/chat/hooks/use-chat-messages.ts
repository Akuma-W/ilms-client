'use client';

import { useCallback, useState } from 'react';
import type { ChatMessageItem, ChatReadReceiptItem } from '@/types/chat';
import { chatMessagesService } from '../services/chat-messages.service';

const MAX_DOM_MESSAGES = 200;

// Manages bidirectional cursor pagination, optimistic sends, and read receipts for a room
export function useChatMessages(roomId: string | null) {
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [readReceipts, setReadReceipts] = useState<ChatReadReceiptItem[]>([]);
  const [hasMoreBefore, setHasMoreBefore] = useState(false);
  const [hasMoreAfter, setHasMoreAfter] = useState(false);
  const [isLoadingInitial, setIsLoadingInitial] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);

  // Loads latest 30 messages and read receipts when entering a room
  const loadInitial = useCallback(async (targetRoomId: string) => {
    setIsLoadingInitial(true);
    try {
      const res = await chatMessagesService.getMessages(targetRoomId, { limit: 30 });
      setMessages(res.items);
      setHasMoreBefore(res.hasMoreBefore);
      setHasMoreAfter(res.hasMoreAfter);
      setReadReceipts(res.readReceipts);
      setHighlightedMessageId(null);
      return res;
    } finally {
      setIsLoadingInitial(false);
    }
  }, []);

  // Prepends older messages while capping DOM window at MAX_DOM_MESSAGES
  const loadOlder = useCallback(async () => {
    if (!roomId || !hasMoreBefore || isLoadingOlder || messages.length === 0) return;
    setIsLoadingOlder(true);
    try {
      const oldestId = messages[0].id;
      const res = await chatMessagesService.getMessages(roomId, {
        before: oldestId,
        limit: 30,
      });
      setMessages((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        const prepended = res.items.filter((m) => !seen.has(m.id));
        const merged = [...prepended, ...prev];
        if (merged.length > MAX_DOM_MESSAGES) {
          return merged.slice(0, MAX_DOM_MESSAGES);
        }
        return merged;
      });
      setHasMoreBefore(res.hasMoreBefore);
      if (messages.length + res.items.length > MAX_DOM_MESSAGES) {
        setHasMoreAfter(true);
      }
    } finally {
      setIsLoadingOlder(false);
    }
  }, [roomId, hasMoreBefore, isLoadingOlder, messages]);

  // Loads message context centered around a searched or jumped messageId
  const jumpToMessage = useCallback(
    async (messageId: string) => {
      if (!roomId) return;
      setIsLoadingInitial(true);
      try {
        const res = await chatMessagesService.getMessages(roomId, {
          around: messageId,
          limit: 30,
        });
        setMessages(res.items);
        setHasMoreBefore(res.hasMoreBefore);
        setHasMoreAfter(res.hasMoreAfter);
        setReadReceipts(res.readReceipts);
        setHighlightedMessageId(messageId);
      } finally {
        setIsLoadingInitial(false);
      }
    },
    [roomId],
  );

  // Fetches missed messages after WebSocket reconnection
  const catchUpAfterReconnect = useCallback(async () => {
    if (!roomId || hasMoreAfter || messages.length === 0) return;
    const confirmed = messages.filter((m) => m.deliveryStatus !== 'sending');
    const lastId = confirmed[confirmed.length - 1]?.id;
    if (!lastId) return;

    const res = await chatMessagesService.getMessages(roomId, {
      after: lastId,
      limit: 50,
    });
    if (res.items.length > 0) {
      setMessages((prev) => {
        const map = new Map(prev.map((m) => [m.id, m]));
        for (const item of res.items) map.set(item.id, item);
        return Array.from(map.values()).slice(-MAX_DOM_MESSAGES);
      });
    }
  }, [roomId, hasMoreAfter, messages]);

  // Inserts a new server message or reconciles/deduplicates optimistic messages
  const appendOrReplaceMessage = useCallback(
    (incoming: ChatMessageItem, clientMessageId?: string) => {
      setMessages((prev) => {
        const matchKey = clientMessageId ?? incoming.clientMessageId;
        const normalized: ChatMessageItem = {
          ...incoming,
          clientMessageId: matchKey ?? incoming.clientMessageId,
          deliveryStatus: 'sent' as const,
        };

        const matches = (m: ChatMessageItem) =>
          m.id === incoming.id ||
          (Boolean(matchKey) && (m.clientMessageId === matchKey || m.id === matchKey));

        const firstIdx = prev.findIndex(matches);
        if (firstIdx !== -1) {
          const next: ChatMessageItem[] = [];
          for (let i = 0; i < prev.length; i += 1) {
            if (i === firstIdx) {
              next.push(normalized);
            } else if (!matches(prev[i])) {
              next.push(prev[i]);
            }
          }
          return next;
        }

        if (hasMoreAfter) return prev;
        return [...prev, normalized].slice(-MAX_DOM_MESSAGES);
      });
    },
    [hasMoreAfter],
  );

  // Appends an optimistic message or resets an existing failed entry matching clientMessageId
  const addOptimisticMessage = useCallback((optimistic: ChatMessageItem) => {
    setMessages((prev) => {
      const key = optimistic.clientMessageId;
      if (key && prev.some((m) => m.clientMessageId === key || m.id === key)) {
        return prev.map((m) => (m.clientMessageId === key || m.id === key ? optimistic : m));
      }
      return [...prev, optimistic].slice(-MAX_DOM_MESSAGES);
    });
  }, []);

  // Marks an optimistic message as failed when socket ACK fails
  const markOptimisticFailed = useCallback((clientMessageId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.clientMessageId === clientMessageId ? { ...m, deliveryStatus: 'failed' as const } : m,
      ),
    );
  }, []);

  // Replaces an existing message after edit, recall, or reaction update
  const updateMessageInList = useCallback((updated: ChatMessageItem) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === updated.id ? { ...updated, deliveryStatus: 'sent' as const } : m)),
    );
  }, []);

  // Updates read receipt position for a room participant
  const updateReadReceipt = useCallback(
    (userId: string, lastReadMessageId: string | null, lastReadAt: string) => {
      setReadReceipts((prev) =>
        prev.map((r) => (r.userId === userId ? { ...r, lastReadMessageId, lastReadAt } : r)),
      );
    },
    [],
  );

  return {
    messages,
    readReceipts,
    hasMoreBefore,
    hasMoreAfter,
    isLoadingInitial,
    isLoadingOlder,
    highlightedMessageId,
    setHighlightedMessageId,
    loadInitial,
    loadOlder,
    jumpToMessage,
    catchUpAfterReconnect,
    appendOrReplaceMessage,
    addOptimisticMessage,
    markOptimisticFailed,
    updateMessageInList,
    updateReadReceipt,
  };
}
