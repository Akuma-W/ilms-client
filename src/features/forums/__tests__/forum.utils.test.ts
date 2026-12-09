import { describe, it, expect } from 'vitest';
import { isEntityEdited, isForumUnanswered } from '../utils/forum.utils';
import type { Forum } from '@/types/forum';
import type { Role } from '@/types/enum';

describe('forum.utils Unit Tests', () => {
  describe('isEntityEdited', () => {
    it('should return true when updatedAt is more than 1 second after createdAt', () => {
      const createdAt = '2026-11-20T10:00:00.000Z';
      const updatedAt = '2026-11-20T10:05:00.000Z';
      expect(isEntityEdited(createdAt, updatedAt)).toBe(true);
    });

    it('should return false when updatedAt is missing or within 1 second of createdAt', () => {
      const createdAt = '2026-11-20T10:00:00.000Z';
      const updatedAt = '2026-11-20T10:00:00.500Z';
      expect(isEntityEdited(createdAt, updatedAt)).toBe(false);
      expect(isEntityEdited(createdAt, undefined)).toBe(false);
    });
  });

  describe('isForumUnanswered', () => {
    const baseForum: Forum = {
      id: 'frm-1',
      title: 'Câu hỏi mẫu',
      content: 'Nội dung mẫu',
      isAnonymous: false,
      isDeleted: false,
      createdAt: '2026-11-20T10:00:00.000Z',
      classId: 'cls-1',
      createdBy: 'u-1',
      commentCount: 0,
      author: {
        id: 'u-1',
        fullName: 'Sinh viên A',
        email: 'sv@gmail.com',
        role: 'student' as Role,
        schoolId: 'sch-1',
        createdAt: new Date(),
      },
    };

    it('should return true for student post with zero comments', () => {
      expect(isForumUnanswered(baseForum)).toBe(true);
    });

    it('should return false for student post with at least one comment', () => {
      expect(isForumUnanswered({ ...baseForum, commentCount: 2 })).toBe(false);
    });

    it('should return false for teacher or admin posts even with zero comments', () => {
      expect(
        isForumUnanswered({
          ...baseForum,
          author: { ...baseForum.author!, role: 'teacher' as Role },
        }),
      ).toBe(false);
      expect(
        isForumUnanswered({
          ...baseForum,
          author: { ...baseForum.author!, role: 'admin' as Role },
        }),
      ).toBe(false);
    });
  });
});
