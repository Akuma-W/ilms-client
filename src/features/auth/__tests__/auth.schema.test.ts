import { describe, it, expect } from 'vitest';
import {
  LoginFormSchema,
  RegisterSchema,
  ForgotPasswordEmailSchema,
  ResetPasswordSchema,
  NewPasswordSchema,
} from '../schemas/auth.schema';

describe('Auth Schemas Unit Tests', () => {
  describe('LoginFormSchema', () => {
    it('should validate valid login credentials', () => {
      const valid = {
        email: 'teacher@lms.edu.vn',
        password: 'Password@123',
      };
      const result = LoginFormSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email format', () => {
      const invalid = {
        email: 'invalid-email',
        password: 'Password@123',
      };
      const result = LoginFormSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Vui lòng nhập email hợp lệ.');
      }
    });

    it('should reject weak password missing uppercase or special characters', () => {
      const invalid = {
        email: 'teacher@lms.edu.vn',
        password: 'password123',
      };
      const result = LoginFormSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Chứa ít nhất 1 chữ in hoa.');
      }
    });
  });

  describe('RegisterSchema', () => {
    const validStudentPayload = {
      role: 'student' as const,
      fullName: 'Nguyễn Văn An',
      email: 'student@lms.edu.vn',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      schoolId: 'sch-01',
      identityCode: 'SV2026001',
    };

    it('should validate valid student registration payload', () => {
      const result = RegisterSchema.safeParse(validStudentPayload);
      expect(result.success).toBe(true);
    });

    it('should require identityCode when role is student', () => {
      const invalid = { ...validStudentPayload, identityCode: '' };
      const result = RegisterSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        const issue = result.error.issues.find((i) => i.path.includes('identityCode'));
        expect(issue?.message).toBe('Mã số sinh viên là bắt buộc đối với sinh viên.');
      }
    });

    it('should allow empty identityCode when role is teacher', () => {
      const validTeacher = {
        ...validStudentPayload,
        role: 'teacher' as const,
        identityCode: undefined,
      };
      const result = RegisterSchema.safeParse(validTeacher);
      expect(result.success).toBe(true);
    });

    it('should reject when confirmPassword does not match password', () => {
      const invalid = {
        ...validStudentPayload,
        confirmPassword: 'DifferentPassword@123',
      };
      const result = RegisterSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        const issue = result.error.issues.find((i) => i.path.includes('confirmPassword'));
        expect(issue?.message).toBe('Mật khẩu không khớp.');
      }
    });
  });

  describe('ForgotPasswordEmailSchema & ResetPasswordSchema', () => {
    it('should validate valid email for forgot password', () => {
      const result = ForgotPasswordEmailSchema.safeParse({ email: 'user@lms.edu.vn' });
      expect(result.success).toBe(true);
    });

    it('should validate valid reset password with 6-digit OTP', () => {
      const valid = {
        otp: '123456',
        newPassword: 'NewPassword@2026',
        confirmPassword: 'NewPassword@2026',
      };
      const result = ResetPasswordSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('should reject OTP that is not exactly 6 characters', () => {
      const invalid = {
        otp: '12345',
        newPassword: 'NewPassword@2026',
        confirmPassword: 'NewPassword@2026',
      };
      const result = ResetPasswordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Vui lòng nhập đủ 6 chữ số mã OTP.');
      }
    });

    it('should reject NewPasswordSchema when confirmPassword differs', () => {
      const invalid = {
        newPassword: 'NewPassword@2026',
        confirmPassword: 'MismatchPassword@2026',
      };
      const result = NewPasswordSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Mật khẩu xác nhận không khớp.');
      }
    });
  });
});
