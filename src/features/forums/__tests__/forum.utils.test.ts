import { describe, it, expect } from 'vitest';
import { formatForumDateTime, isEntityEdited } from '../utils/forum.utils';

describe('forum.utils Unit Tests', () => {
  describe('formatForumDateTime', () => {
    it('should format date string with date and time in Vietnamese locale', () => {
      const dateStr = '2026-11-20T10:30:00.000Z';
      const formatted = formatForumDateTime(dateStr);
      expect(formatted).toMatch(/\d{2}\/\d{2}\/\d{4}/);
      expect(formatted).toMatch(/\d{2}:\d{2}/);
    });

    it('should return raw string when input date is invalid', () => {
      expect(formatForumDateTime('invalid-date')).toBe('invalid-date');
    });
  });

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
});
