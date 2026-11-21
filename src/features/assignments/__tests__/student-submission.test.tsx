import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { StudentSubmissionWorkCard } from '../components/student-submission/student-submission-work-card';
import type { Assignment, Submission } from '@/types/assignment';

vi.mock('@/components/resources/resource-dropzone', () => ({
  ResourceDropzone: () => <div data-testid="submission-dropzone">Mock Submission Dropzone</div>,
}));

describe('StudentSubmissionWorkCard Component Integration Tests', () => {
  const mockAssignment: Assignment = {
    id: 'asg-1',
    classId: 'cls-1',
    title: 'Bài tập 01: Kiến trúc phần mềm',
    description: 'Thực hành MVC',
    maxScore: 10,
    dueAt: '2026-12-01T23:59:59.000Z',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: 'user-teacher-1',
    materials: [],
  };

  it('should render submission form when isFormOpen is true and no existing submission', () => {
    render(
      <StudentSubmissionWorkCard
        assignment={mockAssignment}
        submission={null}
        isFormOpen={true}
        isEditing={false}
        onCancelForm={vi.fn()}
        onCancelEdit={vi.fn()}
        onSubmissionChange={vi.fn()}
      />,
    );

    expect(
      screen.getByPlaceholderText(/nhập nội dung giải bài tập/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /nộp bài tập/i })).toBeInTheDocument();
  });

  it('should render submitted work details when submission exists and not editing', () => {
    const mockSubmission: Submission = {
      id: 'sub-1',
      assignmentId: 'asg-1',
      studentId: 'u-1',
      textAnswer: 'Bài giải của em đính kèm bên dưới',
      isLate: false,
      submittedAt: new Date().toISOString(),
      files: [],
    };

    render(
      <StudentSubmissionWorkCard
        assignment={mockAssignment}
        submission={mockSubmission}
        isFormOpen={false}
        isEditing={false}
        onCancelForm={vi.fn()}
        onCancelEdit={vi.fn()}
        onSubmissionChange={vi.fn()}
      />,
    );

    expect(screen.getByText('Bài giải của em đính kèm bên dưới')).toBeInTheDocument();
  });
});
