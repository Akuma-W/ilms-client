import { describe, it, expect } from 'vitest';
import { sortGradeRows } from '../utils/grade-sort.utils';
import type { ClassGradeMatrixRow } from '@/types/grade';

describe('grade-sort.utils Unit Tests', () => {
  const mockRows: ClassGradeMatrixRow[] = [
    {
      studentId: 's-1',
      studentCode: 'SV003',
      studentName: 'Trần Thị Bình',
      studentEmail: 'binh@lms.edu.vn',
      scores: { cat1: 8.5 },
      finalScore: 8.5,
      letterGrade: 'B+',
    },
    {
      studentId: 's-2',
      studentCode: 'SV001',
      studentName: 'Nguyễn Văn An',
      studentEmail: 'an@lms.edu.vn',
      scores: { cat1: 9.0 },
      finalScore: 9.0,
      letterGrade: 'A',
    },
    {
      studentId: 's-3',
      studentCode: 'SV002',
      studentName: 'Lê Hoàng Cường',
      studentEmail: 'cuong@lms.edu.vn',
      scores: { cat1: null },
      finalScore: null,
      letterGrade: 'F',
    },
  ];

  it('should sort by Vietnamese first name ascending correctly', () => {
    // "An" comes before "Bình", which comes before "Cường"
    const sorted = sortGradeRows(mockRows, 'name', 'asc');
    expect(sorted[0].studentName).toBe('Nguyễn Văn An');
    expect(sorted[1].studentName).toBe('Trần Thị Bình');
    expect(sorted[2].studentName).toBe('Lê Hoàng Cường');
  });

  it('should sort by Vietnamese first name descending correctly', () => {
    const sorted = sortGradeRows(mockRows, 'name', 'desc');
    expect(sorted[0].studentName).toBe('Lê Hoàng Cường');
    expect(sorted[1].studentName).toBe('Trần Thị Bình');
    expect(sorted[2].studentName).toBe('Nguyễn Văn An');
  });

  it('should sort by studentCode ascending correctly', () => {
    const sorted = sortGradeRows(mockRows, 'code', 'asc');
    expect(sorted[0].studentCode).toBe('SV001');
    expect(sorted[1].studentCode).toBe('SV002');
    expect(sorted[2].studentCode).toBe('SV003');
  });

  it('should place null finalScore at the bottom when sorting ascending', () => {
    const sorted = sortGradeRows(mockRows, 'finalScore', 'asc');
    expect(sorted[0].finalScore).toBe(8.5);
    expect(sorted[1].finalScore).toBe(9.0);
    expect(sorted[2].finalScore).toBeNull();
  });

  it('should reverse original order when sorting by index desc', () => {
    const sorted = sortGradeRows(mockRows, 'index', 'desc');
    expect(sorted[0].studentId).toBe('s-3');
    expect(sorted[2].studentId).toBe('s-1');
  });
});
