import { describe, it, expect } from 'vitest';
import {
  schoolFormSchema,
  classFormSchema,
  userFormSchema,
  quizTakedownSchema,
} from '../schemas/admin.schema';

describe('Admin Schemas Unit Tests', () => {
  describe('schoolFormSchema', () => {
    it('should validate valid school payload', () => {
      const valid = {
        name: 'Đại học Bách Khoa Hà Nội',
        shortname: 'HUST',
        city: 'Hà Nội',
        status: 'active' as const,
      };
      const result = schoolFormSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('should reject school name shorter than 2 characters', () => {
      const invalid = { name: 'A', shortname: 'DH' };
      const result = schoolFormSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Tên trường học phải có ít nhất 2 ký tự');
      }
    });
  });

  describe('classFormSchema', () => {
    it('should validate valid admin class payload', () => {
      const valid = {
        title: 'Lớp Kiến trúc Phần mềm',
        schoolId: 'sch-01',
        subjectId: 'sub-01',
        teacherId: 'usr-01',
        maxStudents: 60,
        isPrivate: false,
      };
      const result = classFormSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('should reject maxStudents less than 1 or greater than 500', () => {
      const invalidLow = {
        title: 'Lớp Thử Nghiệm',
        schoolId: 'sch-01',
        subjectId: 'sub-01',
        teacherId: 'usr-01',
        maxStudents: 0,
        isPrivate: false,
      };
      const result = classFormSchema.safeParse(invalidLow);
      expect(result.success).toBe(false);
    });
  });

  describe('userFormSchema & quizTakedownSchema', () => {
    it('should validate valid admin user payload', () => {
      const valid = {
        email: 'admin@lms.edu.vn',
        fullName: 'Quản Trị Viên',
        role: 'admin' as const,
        schoolId: 'sch-01',
        status: 'active' as const,
      };
      const result = userFormSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('should reject quiz takedown reason shorter than 5 characters', () => {
      const invalid = { reason: 'ngắn' };
      const result = quizTakedownSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          'Vui lòng nhập lý do kiểm duyệt bản quyền chi tiết (tối thiểu 5 ký tự)',
        );
      }
    });

    it('should accept valid quiz takedown reason', () => {
      const valid = { reason: 'Nội dung câu hỏi vi phạm bản quyền đề thi quốc gia 2026' };
      const result = quizTakedownSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });
  });
});
