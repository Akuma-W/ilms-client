import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GradeBreakdownModal } from '../components/grade-breakdown-modal';
import { gradebookService } from '../services/gradebook.service';
import type { GradeCategoryBreakdown } from '@/types/grade';

vi.mock('../services/gradebook.service', () => ({
  gradebookService: {
    getGradeBreakdown: vi.fn(),
  },
}));

describe('GradeBreakdownModal Component Integration', () => {
  const mockClassId = 'class-123';
  const mockCategoryId = 'cat-456';
  const mockCategoryName = 'Điểm Chuyên Cần';
  const mockStudentName = 'Nguyễn Văn A';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render dialog content when isOpen is false', () => {
    render(
      <GradeBreakdownModal
        classId={mockClassId}
        categoryId={mockCategoryId}
        categoryName={mockCategoryName}
        isOpen={false}
        onOpenChange={vi.fn()}
      />,
    );

    expect(screen.queryByText('Phân rã Điểm Thành phần')).not.toBeInTheDocument();
  });

  it('renders empty fallback when breakdown data is null or empty', async () => {
    vi.mocked(gradebookService.getGradeBreakdown).mockResolvedValue(null);

    render(
      <GradeBreakdownModal
        classId={mockClassId}
        categoryId={mockCategoryId}
        categoryName={mockCategoryName}
        isOpen={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(await screen.findByText('Chưa có dữ liệu bài thành phần')).toBeInTheDocument();
    expect(
      screen.getByText('Cột điểm này có thể chưa được cấu hình hoặc hệ thống chưa đồng bộ.'),
    ).toBeInTheDocument();
  });

  it('renders breakdown items and scores correctly when data is provided', async () => {
    const mockBreakdownData: GradeCategoryBreakdown = {
      categoryId: mockCategoryId,
      categoryName: mockCategoryName,
      weight: 20,
      strategy: 'manual',
      rawScore: 9.0,
      overrideScore: null,
      finalScore: 9.0,
      isOverridden: false,
      items: [
        {
          id: 'item-1',
          title: 'Điểm danh Tuần 1',
          type: 'attendance',
          score: 10,
          maxScore: 10,
          status: 'present',
        },
        {
          id: 'item-2',
          title: 'Điểm danh Tuần 2',
          type: 'attendance',
          score: 8,
          maxScore: 10,
          status: 'late',
        },
      ],
    };

    vi.mocked(gradebookService.getGradeBreakdown).mockResolvedValue(mockBreakdownData);

    render(
      <GradeBreakdownModal
        classId={mockClassId}
        categoryId={mockCategoryId}
        categoryName={mockCategoryName}
        studentId="student-789"
        studentName={mockStudentName}
        isOpen={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(await screen.findByText('Phân rã Điểm Thành phần')).toBeInTheDocument();
    expect(screen.getByText(new RegExp(mockStudentName, 'i'))).toBeInTheDocument();
    expect(screen.getByText('Nhập tay bởi Giảng viên')).toBeInTheDocument();
    expect(screen.getByText('Điểm danh Tuần 1')).toBeInTheDocument();
    expect(screen.getByText('Điểm danh Tuần 2')).toBeInTheDocument();
  });
});
