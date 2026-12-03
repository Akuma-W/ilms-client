import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PublishGradesModal } from '../components/publish-grades-modal';
import { StudentLearningBreakdownCard } from '../components/student-learning-breakdown-card';

describe('StudentLearningBreakdownCard & PublishGradesModal', () => {
  it('renders assessments, materials, and meetings tabs with counts', () => {
    render(
      <StudentLearningBreakdownCard
        classId="cls-1"
        detailedItems={[
          {
            id: 'a-1',
            title: 'Bài tập 1',
            type: 'assignment',
            maxScore: 10,
            earnedScore: 8.5,
            status: 'graded',
            feedback: 'Tốt',
          },
        ]}
        materialDetails={[
          {
            materialId: 'm-1',
            title: 'Slide Chương 1',
            topicTitle: 'Tuần 1',
            type: 'pdf',
            progressPercent: 80,
            timeSpentSeconds: 95,
            requiredDurationSeconds: 120,
            isDownloaded: false,
          },
        ]}
        meetingDetails={[
          {
            meetingId: 'meet-1',
            title: 'Buổi họp 1',
            startTime: '2026-11-30T08:00:00.000Z',
            durationSeconds: 1800,
            expectedDurationSeconds: 3600,
            attendancePercent: 50,
          },
        ]}
      />,
    );

    expect(screen.getByText('Bài tập 1')).toBeInTheDocument();
    expect(screen.getByText('Học liệu (1)')).toBeInTheDocument();
    expect(screen.getByText('Buổi họp (1)')).toBeInTheDocument();
  });

  it('renders PublishGradesModal with unpublished count and confirm button', () => {
    render(
      <PublishGradesModal classId="cls-1" isOpen onOpenChange={vi.fn()} unpublishedCount={7} />,
    );

    expect(screen.getByText(/Công bố bảng điểm/i)).toBeInTheDocument();
    expect(screen.getByText(/7 điểm nháp hoặc điểm mới điều chỉnh/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xác nhận công bố/i })).toBeInTheDocument();
  });
});
