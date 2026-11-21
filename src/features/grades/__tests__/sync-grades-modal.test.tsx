import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { SyncGradesModal } from '../components/sync-grades-modal';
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

  it('should render dialog with sync title when open', () => {
    render(
      <SyncGradesModal
        classId="cls-1"
        categories={mockCategories}
        isOpen={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(screen.getByText(/đồng bộ điểm theo bài/i)).toBeInTheDocument();
  });
});
