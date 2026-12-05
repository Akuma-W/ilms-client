import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ChatMessageItem } from '@/types/chat';
import { useChatMessages } from '../hooks/use-chat-messages';

const makeMessage = (overrides: Partial<ChatMessageItem> = {}): ChatMessageItem => ({
  id: 'db-msg-1',
  roomId: 'room-1',
  senderMemberId: 'cm-1',
  senderUserId: 'user-1',
  senderName: 'Nguyen Van A',
  senderAvatarUrl: null,
  senderRole: 'teacher',
  senderRoomRole: 'owner',
  content: 'Hello class',
  messageType: 'text',
  attachmentUrl: null,
  attachmentName: null,
  attachmentSize: null,
  metadata: null,
  isEdited: false,
  isDeleted: false,
  replyToId: null,
  replyTo: null,
  reactions: [],
  sendAt: '2026-12-04T02:00:00.000Z',
  ...overrides,
});

describe('useChatMessages deduplication', () => {
  it('keeps exactly 1 message when broadcast with clientMessageId arrives before ACK', () => {
    const { result } = renderHook(() => useChatMessages('room-1'));
    const cid = 'msg-123-abc';

    act(() => {
      result.current.addOptimisticMessage(
        makeMessage({ id: cid, clientMessageId: cid, deliveryStatus: 'sending' }),
      );
    });
    expect(result.current.messages).toHaveLength(1);

    act(() => {
      result.current.appendOrReplaceMessage(
        makeMessage({ id: 'db-msg-1', clientMessageId: cid }),
        cid,
      );
    });
    act(() => {
      result.current.appendOrReplaceMessage(makeMessage({ id: 'db-msg-1' }), cid);
    });

    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0]?.id).toBe('db-msg-1');
    expect(result.current.messages[0]?.deliveryStatus).toBe('sent');
  });

  it('deduplicates even if broadcast arrives without clientMessageId before ACK', () => {
    const { result } = renderHook(() => useChatMessages('room-1'));
    const cid = 'msg-456-xyz';

    act(() => {
      result.current.addOptimisticMessage(
        makeMessage({ id: cid, clientMessageId: cid, deliveryStatus: 'sending' }),
      );
    });

    act(() => {
      result.current.appendOrReplaceMessage(makeMessage({ id: 'db-msg-2' }));
    });
    act(() => {
      result.current.appendOrReplaceMessage(makeMessage({ id: 'db-msg-2' }), cid);
    });

    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0]?.id).toBe('db-msg-2');
    expect(result.current.messages[0]?.deliveryStatus).toBe('sent');
  });

  it('reuses existing bubble when retrying a failed optimistic message with same clientMessageId', () => {
    const { result } = renderHook(() => useChatMessages('room-1'));
    const cid = 'msg-retry-1';

    act(() => {
      result.current.addOptimisticMessage(
        makeMessage({ id: cid, clientMessageId: cid, deliveryStatus: 'sending' }),
      );
    });
    act(() => {
      result.current.markOptimisticFailed(cid);
    });
    expect(result.current.messages[0]?.deliveryStatus).toBe('failed');

    act(() => {
      result.current.addOptimisticMessage(
        makeMessage({ id: cid, clientMessageId: cid, deliveryStatus: 'sending' }),
      );
    });
    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0]?.deliveryStatus).toBe('sending');
  });
});
