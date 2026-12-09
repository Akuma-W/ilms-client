import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, waitFor } from '@testing-library/react';
import { render, screen } from '@/tests/test-utils';
import { SyncGradesModal } from '../components/sync-grades-modal';
import { assignmentsService } from '@/features/assignments/services/assignments.service';
import { quizPublicationsService } from '@/features/quizzes/services/quiz-publications.service';
import { gradeCategoriesService } from '../services/grade-categories.service';
import { gradeCalculationsService } from '../services/grade-calculations.service';
import type { GradeCategory } from '@/types/grade';

describe('SyncGradesModal Component Integration Tests', () => {
  const mockCategories: GradeCategory[] = [
    {
      id: 'cat-sync-1',
      classId: 'cls-1',
      name: 'Bài tập nhóm',
      weight: 0.3,
      orderIndex: 1,
      sourceType: 'assignment',
    },
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(assignmentsService, 'getAssignments').mockResolvedValue([
      {
        id: 'assign-1',
        title: 'Bài tập 1',
        maxScore: 10,
        classId: 'cls-1',
      } as never,
    ]);
    vi.spyOn(quizPublicationsService, 'getClassPublications').mockResolvedValue([]);
  });

  it('should render composite_weighted strategy instead of threshold and submit item weights', async () => {
    const updateCatSpy = vi
      .spyOn(gradeCategoriesService, 'updateCategory')
      .mockResolvedValue({ success: true, message: 'OK' });
    const syncSpy = vi
      .spyOn(gradeCalculationsService, 'syncGrades')
      .mockResolvedValue({ message: 'OK', syncedCategories: 1, totalGradesUpdated: 5 } as never);

    render(
      <SyncGradesModal
        classId="cls-1"
        categories={mockCategories}
        isOpen={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(screen.getByText(/đồng bộ điểm theo bài/i)).toBeInTheDocument();
    expect(screen.queryByText(/đạt ngưỡng số bài/i)).not.toBeInTheDocument();
    expect(screen.getByText(/theo trọng số từng bài/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Bài tập 1')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Bài tập 1'));
    fireEvent.click(screen.getByText(/theo trọng số từng bài/i));

    const weightInput = screen.getByLabelText('Hệ số Bài tập 1');
    fireEvent.change(weightInput, { target: { value: '2' } });

    fireEvent.click(screen.getByRole('button', { name: /bắt đầu đồng bộ/i }));

    await waitFor(() => {
      expect(updateCatSpy).toHaveBeenCalledWith('cls-1', 'cat-sync-1', {
        sourceType: 'assignment',
        sourceId: 'assign-1',
        config: {
          items: [{ id: 'assign-1', type: 'assignment', title: 'Bài tập 1', weight: 2 }],
          strategy: 'composite_weighted',
        },
      });
      expect(syncSpy).toHaveBeenCalledWith('cls-1', {
        categoryId: 'cat-sync-1',
        preserveOverrides: false,
      });
    });
  });
});
