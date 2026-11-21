import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGradeMatrix } from '../hooks/use-grade-matrix';
import type { ClassGradeMatrixRow, GradeCategory } from '@/types/grade';

describe('useGradeMatrix Hook Unit Tests', () => {
  const mockCategories: GradeCategory[] = [
    { id: 'cat-1', classId: 'cls-1', name: 'Chuyên cần', weight: 0.2, orderIndex: 1 },
    { id: 'cat-2', classId: 'cls-1', name: 'Cuối kỳ', weight: 0.8, orderIndex: 2 },
  ];

  const mockRows: ClassGradeMatrixRow[] = [
    {
      studentId: 's-1',
      studentCode: 'SV001',
      studentName: 'Nguyễn Văn An',
      studentEmail: 'an@lms.edu.vn',
      scores: { 'cat-1': 10, 'cat-2': 8 },
      finalScore: 8.4,
      letterGrade: 'B+',
    },
  ];

  it('should initialize draft scores correctly from rows', () => {
    const { result } = renderHook(() =>
      useGradeMatrix({ rows: mockRows, categories: mockCategories }),
    );

    expect(result.current.draftScores['s-1']).toEqual({ 'cat-1': 10, 'cat-2': 8 });
    expect(result.current.hasInvalidScore).toBe(false);
  });

  it('should update draft score and recalculate final score dynamically', () => {
    const { result } = renderHook(() =>
      useGradeMatrix({ rows: mockRows, categories: mockCategories }),
    );

    act(() => {
      // Change cat-2 score from 8 to 10
      result.current.handleScoreChange('s-1', 'cat-2', 10);
    });

    expect(result.current.draftScores['s-1']['cat-2']).toBe(10);
    // 10 * 0.2 + 10 * 0.8 = 10
    expect(result.current.getComputedFinalScore('s-1')).toBe(10);
  });

  it('should detect invalid score when score exceeds 10 or is below 0', () => {
    const { result } = renderHook(() =>
      useGradeMatrix({ rows: mockRows, categories: mockCategories }),
    );

    expect(result.current.hasInvalidScore).toBe(false);

    act(() => {
      result.current.handleScoreChange('s-1', 'cat-1', 11);
    });
    expect(result.current.hasInvalidScore).toBe(true);

    act(() => {
      result.current.handleScoreChange('s-1', 'cat-1', -1);
    });
    expect(result.current.hasInvalidScore).toBe(true);
  });

  it('should reset draft scores back to original rows', () => {
    const { result } = renderHook(() =>
      useGradeMatrix({ rows: mockRows, categories: mockCategories }),
    );

    act(() => {
      result.current.setIsEditing(true);
      result.current.handleScoreChange('s-1', 'cat-1', 5);
    });
    expect(result.current.draftScores['s-1']['cat-1']).toBe(5);

    act(() => {
      result.current.resetDraft();
    });

    expect(result.current.draftScores['s-1']['cat-1']).toBe(10);
    expect(result.current.isEditing).toBe(false);
  });
});
