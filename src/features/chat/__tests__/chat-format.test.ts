import { describe, expect, it } from 'vitest';
import { formatFileSize } from '@/lib/formatters';
import type { ChatContactItem, ChatMessageItem } from '@/types/chat';
import {
  canEditMessage,
  extractInitials,
  getContactRelationshipLabel,
  splitTextWithUrls,
} from '../utils/chat-format.util';

describe('chat-format.util', () => {
  it('labels colleague, different-school teacher, and student correctly', () => {
    const base: ChatContactItem = {
      id: 'u1',
      fullName: 'Nguyen Hoang',
      email: 'hoang@uit.edu.vn',
      avatarUrl: null,
      role: 'teacher',
      schoolName: 'UIT',
      sameSchool: true,
      isColleague: true,
      sharedClasses: [],
      isOnline: true,
    };

    expect(getContactRelationshipLabel(base)).toBe('Giảng viên · Đồng nghiệp cùng trường');
    expect(getContactRelationshipLabel({ ...base, sameSchool: false, isColleague: false })).toBe(
      'Giảng viên · Trường khác',
    );
    expect(
      getContactRelationshipLabel({
        ...base,
        role: 'student',
        sameSchool: true,
        isColleague: false,
      }),
    ).toBe('Sinh viên · Cùng trường');
  });

  it('checks 15-minute edit window properly', () => {
    const baseMsg: ChatMessageItem = {
      id: 'm1',
      roomId: 'r1',
      senderMemberId: 'cm1',
      senderUserId: 'u1',
      senderName: 'User',
      senderAvatarUrl: null,
      senderRole: 'student',
      senderRoomRole: 'member',
      content: 'Hi',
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
      sendAt: new Date().toISOString(),
    };

    expect(canEditMessage(baseMsg, 'u1')).toBe(true);
    expect(canEditMessage(baseMsg, 'u2')).toBe(false);
    expect(
      canEditMessage(
        { ...baseMsg, sendAt: new Date(Date.now() - 20 * 60 * 1000).toISOString() },
        'u1',
      ),
    ).toBe(false);
  });

  it('splits URLs and formats file size & initials', () => {
    expect(splitTextWithUrls('Xem https://uit.edu.vn nhé')).toEqual([
      { text: 'Xem ', isUrl: false },
      { text: 'https://uit.edu.vn', isUrl: true },
      { text: ' nhé', isUrl: false },
    ]);
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(extractInitials('Tran Van An')).toBe('TA');
  });
});
