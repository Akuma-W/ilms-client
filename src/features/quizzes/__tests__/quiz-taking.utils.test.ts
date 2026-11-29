import { describe, it, expect, beforeEach } from 'vitest';
import { formatDurationClock } from '@/lib/formatters';
import {
  calcRemainingSeconds,
  saveQuizDraft,
  loadQuizDraft,
  clearQuizDraft,
} from '../utils/quiz-taking.utils';

describe('quiz-taking.utils Unit Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('calcRemainingSeconds', () => {
    it('should return 0 when timeLimitMinutes is 0 or negative', () => {
      expect(calcRemainingSeconds(new Date(), 0)).toBe(0);
      expect(calcRemainingSeconds(new Date(), -5)).toBe(0);
    });

    it('should calculate remaining seconds accurately for an ongoing attempt', () => {
      const now = Date.now();
      const startedAt = new Date(now - 10 * 60 * 1000); // started 10 minutes ago
      const timeLimit = 30; // 30 minutes total -> 20 minutes remaining (1200 seconds)
      const remaining = calcRemainingSeconds(startedAt, timeLimit);
      expect(remaining).toBeGreaterThanOrEqual(1198);
      expect(remaining).toBeLessThanOrEqual(1202);
    });
  });

  describe('formatDurationClock', () => {
    it('should format seconds into mm:ss format when under 1 hour', () => {
      expect(formatDurationClock(65)).toBe('01:05');
      expect(formatDurationClock(0)).toBe('00:00');
      expect(formatDurationClock(-10)).toBe('00:00');
    });

    it('should format seconds into hh:mm:ss format when 1 hour or more', () => {
      expect(formatDurationClock(3665)).toBe('01:01:05');
    });
  });

  describe('Quiz Draft LocalStorage Utilities', () => {
    const storageKey = 'quiz_attempt_test_key';
    const sampleDraft = {
      answers: { 'q-1': ['opt-1', 'opt-2'] },
      currentIndex: 1,
    };

    it('should save and reload quiz draft accurately', () => {
      saveQuizDraft(storageKey, sampleDraft);
      const loaded = loadQuizDraft(storageKey);
      expect(loaded).not.toBeNull();
      expect(loaded?.currentIndex).toBe(1);
      expect(loaded?.answers['q-1']).toEqual(['opt-1', 'opt-2']);
      expect(loaded?.lastUpdated).toBeDefined();
    });

    it('should clear quiz draft from localStorage', () => {
      saveQuizDraft(storageKey, sampleDraft);
      expect(loadQuizDraft(storageKey)).not.toBeNull();

      clearQuizDraft(storageKey);
      expect(loadQuizDraft(storageKey)).toBeNull();
    });
  });
});
