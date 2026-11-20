import { describe, it, expect, vi, beforeEach } from 'vitest';
import { exportGradesToCsv } from '../utils/export.utils';
import type { ClassGradeMatrixRow, GradeCategory } from '@/types/grade';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('export.utils Unit Tests', () => {
  const mockCategories: GradeCategory[] = [
    {
      id: 'cat-1',
      classId: 'cls-1',
      name: 'Chuyên cần',
      weight: 0.1,
      orderIndex: 1,
    },
    {
      id: 'cat-2',
      classId: 'cls-1',
      name: 'Cuối kỳ',
      weight: 0.9,
      orderIndex: 2,
    },
  ];

  const mockRows: ClassGradeMatrixRow[] = [
    {
      studentId: 's-1',
      studentCode: 'SV001',
      studentName: 'Nguyễn Văn An',
      studentEmail: 'an@lms.edu.vn',
      scores: { 'cat-1': 10, 'cat-2': 9 },
      finalScore: 9.1,
      letterGrade: 'A',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    window.URL.createObjectURL = vi.fn().mockReturnValue('mock-blob-url');
    window.URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  it('should export grades to CSV and invoke toast success', () => {
    exportGradesToCsv(mockCategories, mockRows, 'Lớp Web Nâng Cao');

    expect(window.URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith('Đã xuất file CSV bảng điểm thành công!');
  });
});
