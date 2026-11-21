import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { ResourcePreviewModal } from '../components/resource-preview-modal';
import type { UnifiedResource } from '@/types/topic';
import { FileType } from '@/types/enum';

vi.mock('@/components/resources/file-preview-modal', () => ({
  FilePreviewModal: ({ item, isOpen }: { item: { title: string } | null; isOpen: boolean }) => {
    if (!isOpen || !item) return null;
    return (
      <div data-testid="file-preview-modal">
        <h3>{item.title}</h3>
      </div>
    );
  },
}));

describe('ResourcePreviewModal Component Integration Tests', () => {
  const mockResource: UnifiedResource = {
    kind: 'material',
    data: {
      id: 'res-1',
      title: 'Slide Bài Giảng Chương 1.pdf',
      topicId: 'top-1',
      materialType: FileType.pdf,
      fileUrl: 'https://minio.lms.edu.vn/bucket/slide.pdf',
      externalUrl: null,
      createdAt: new Date().toISOString(),
    },
  };

  it('should render file preview modal when isOpen is true', () => {
    render(
      <ResourcePreviewModal
        resource={mockResource}
        topicTitle="Chương 1"
        isOpen={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId('file-preview-modal')).toBeInTheDocument();
    expect(screen.getByText('Slide Bài Giảng Chương 1.pdf')).toBeInTheDocument();
  });

  it('should not render anything when isOpen is false', () => {
    render(
      <ResourcePreviewModal
        resource={mockResource}
        topicTitle="Chương 1"
        isOpen={false}
        onOpenChange={vi.fn()}
      />,
    );

    expect(screen.queryByTestId('file-preview-modal')).not.toBeInTheDocument();
  });
});
