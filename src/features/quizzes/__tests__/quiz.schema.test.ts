import { describe, it, expect } from 'vitest';
import { publishQuizSchema } from '../schemas/quiz.schema';

describe('publishQuizSchema Unit Tests', () => {
  const validPayload = {
    quizId: 'quiz-uuid-001',
    topicId: 'topic-uuid-001',
    openAt: '2026-12-01T08:00:00.000Z',
    closeAt: '2026-12-01T09:30:00.000Z',
  };

  it('should validate valid publish quiz payload successfully', () => {
    const result = publishQuizSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
  });

  it('should reject when quizId is empty', () => {
    const invalid = { ...validPayload, quizId: '' };
    const result = publishQuizSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Vui lòng chọn bài trắc nghiệm cần xuất bản');
    }
  });

  it('should reject when closeAt is before or equal to openAt', () => {
    const invalid = {
      ...validPayload,
      openAt: '2026-12-01T10:00:00.000Z',
      closeAt: '2026-12-01T09:00:00.000Z',
    };
    const result = publishQuizSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        'Thời gian đóng bài phải diễn ra sau thời gian mở bài',
      );
    }
  });
});
