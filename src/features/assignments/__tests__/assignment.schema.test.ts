import { describe, it, expect } from 'vitest';
import { assignmentFormSchema } from '../schemas/assignment.schema';

describe('assignmentFormSchema Unit Tests', () => {
  const validPayload = {
    title: 'Bài tập 01: Thiết kế REST API',
    description: 'Yêu cầu sinh viên triển khai bằng NestJS và nộp file zip',
    dueAt: '2026-12-01T23:59:59.000Z',
    maxScore: 10,
    topicId: '123e4567-e89b-12d3-a456-426614174000',
    materials: [
      {
        fileUrl: 'https://minio.lms.edu.vn/bucket/tailieu.pdf',
        fileName: 'tailieu.pdf',
        fileSize: 102400,
      },
    ],
  };

  it('should validate valid assignment form payload successfully', () => {
    const result = assignmentFormSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
  });

  it('should reject title shorter than 3 characters', () => {
    const invalid = { ...validPayload, title: 'BT' };
    const result = assignmentFormSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Tiêu đề bài tập phải có ít nhất 3 ký tự');
    }
  });

  it('should reject empty dueAt string', () => {
    const invalid = { ...validPayload, dueAt: '' };
    const result = assignmentFormSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Vui lòng chọn thời gian hạn chót nộp bài');
    }
  });

  it('should reject maxScore less than 1', () => {
    const invalid = { ...validPayload, maxScore: 0 };
    const result = assignmentFormSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Điểm tối đa phải lớn hơn 0');
    }
  });

  it('should reject maxScore greater than 100', () => {
    const invalid = { ...validPayload, maxScore: 101 };
    const result = assignmentFormSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Điểm tối đa không vượt quá 100');
    }
  });
});
