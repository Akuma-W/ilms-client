import { describe, it, expect } from 'vitest';
import { createClassSchema } from '../schemas/class.schema';

describe('createClassSchema Unit Tests', () => {
  const validPayload = {
    title: 'Lập trình Web Nâng Cao',
    subjectId: '123e4567-e89b-12d3-a456-426614174000',
    isPrivate: false,
    maxStudents: 50,
    assistantIds: [],
    description: 'Khóa học Next.js 16 và React 19',
    semester: 'Học kỳ 1 - 2026',
  };

  it('xác thực thành công với dữ liệu hợp lệ', () => {
    const result = createClassSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
  });

  it('từ chối khi tiêu đề lớp học ngắn hơn 3 ký tự', () => {
    const invalid = { ...validPayload, title: 'AB' };
    const result = createClassSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Tiêu đề lớp học ít nhất 3 ký tự');
    }
  });

  it('từ chối khi subjectId không đúng định dạng UUID', () => {
    const invalid = { ...validPayload, subjectId: 'not-a-uuid' };
    const result = createClassSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Vui lòng chọn môn học trực thuộc');
    }
  });

  it('từ chối khi sĩ số vượt quá giới hạn 500 sinh viên', () => {
    const invalid = { ...validPayload, maxStudents: 501 };
    const result = createClassSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Sĩ số tối đa là 500 sinh viên');
    }
  });

  it('từ chối khi sĩ số nhỏ hơn 1 sinh viên', () => {
    const invalid = { ...validPayload, maxStudents: 0 };
    const result = createClassSchema.safeParse(invalid);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Sĩ số tối thiểu là 1 sinh viên');
    }
  });

  it('chấp nhận mô tả và học kỳ để trống', () => {
    const emptyOptional = {
      ...validPayload,
      description: '',
      semester: '',
    };
    const result = createClassSchema.safeParse(emptyOptional);
    expect(result.success).toBe(true);
  });
});
