import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { TeacherGradesView } from '../components/teacher-grades-view';
import type { ClassGradeMatrixRow, GradeCategory } from '@/types/grade';

describe('TeacherGradesView Component Integration Tests', () => {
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

  it('should render table with categories and student row details', () => {
    render(
      <TeacherGradesView
        classId="cls-1"
        categories={mockCategories}
        rows={mockRows}
        onSaveBatch={vi.fn()}
      />,
    );

    expect(screen.getAllByText('Chuyên cần')[0]).toBeInTheDocument();
    expect(screen.getAllByText('10%')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Cuối kỳ')[0]).toBeInTheDocument();
    expect(screen.getAllByText('90%')[0]).toBeInTheDocument();
    expect(screen.getByText('Nguyễn Văn An')).toBeInTheDocument();
    expect(screen.getByText('SV001')).toBeInTheDocument();
  });
});
