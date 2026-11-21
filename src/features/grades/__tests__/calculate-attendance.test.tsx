import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { CalculateAttendanceModal } from '../components/calculate-attendance-modal';
import type { GradeCategory } from '@/types/grade';

describe('CalculateAttendanceModal Component Integration Tests', () => {
  const mockCategories: GradeCategory[] = [
    {
      id: 'cat-att-1',
      classId: 'cls-1',
      name: 'Chuyên cần',
      weight: 0.2,
      orderIndex: 1,
    },
  ];

  it('should render dialog header and 4 pillar configuration items when open', () => {
    render(
      <CalculateAttendanceModal
        classId="cls-1"
        categories={mockCategories}
        isOpen={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(screen.getByText(/cấu hình điểm chuyên cần/i)).toBeInTheDocument();
    expect(screen.getByText(/họp trực tuyến/i)).toBeInTheDocument();
    expect(screen.getByText('2. Đọc và nghiên cứu bài giảng')).toBeInTheDocument();
    expect(screen.getByText(/bài tập/i)).toBeInTheDocument();
  });
});
