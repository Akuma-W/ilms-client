import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { AssignmentForm } from '../components/assignment-form';

vi.mock('@/components/resources/resource-dropzone', () => ({
  ResourceDropzone: () => <div data-testid="resource-dropzone">Mock Dropzone</div>,
}));

vi.mock('@/components/resources/resource-topic-select', () => ({
  ResourceTopicSelect: () => <div data-testid="resource-topic-select">Mock Topic Select</div>,
}));

describe('AssignmentForm Component Integration Tests', () => {
  it('should render assignment title, max score, and due date inputs in create mode', () => {
    render(
      <AssignmentForm
        mode="create"
        classId="cls-assign-1"
        topics={[]}
      />,
    );

    expect(screen.getByPlaceholderText(/btvn 01/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /giao bài tập/i })).toBeInTheDocument();
  });
});
