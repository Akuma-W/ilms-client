import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { ResourcePreviewModal } from '../components/resource-preview-modal';
import { ResourceCard } from '../components/resource-card';
import type { UnifiedResource } from '@/types/topic';
import { FileType } from '@/types/enum';

vi.mock('@/components/resources/file-preview-modal', () => ({
  FilePreviewModal: ({
    item,
    isOpen,
  }: {
    item: { title: string; detailHref?: string } | null;
    isOpen: boolean;
  }) => {
    if (!isOpen || !item) return null;
    return (
      <div data-testid="file-preview-modal">
        <h3>{item.title}</h3>
        {item.detailHref && <a href={item.detailHref}>Xem chi tiết</a>}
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

  it('should render file preview modal when isOpen is true with detail link', () => {
    render(
      <ResourcePreviewModal
        classId="cls-1"
        resource={mockResource}
        topicTitle="Chương 1"
        isOpen={true}
        onOpenChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId('file-preview-modal')).toBeInTheDocument();
    expect(screen.getByText('Slide Bài Giảng Chương 1.pdf')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Xem chi tiết/i })).toHaveAttribute(
      'href',
      '/classes/cls-1/materials/res-1',
    );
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

  it('should display description on ResourceCard for material and reference', () => {
    const matWithDesc: UnifiedResource = {
      kind: 'material',
      data: {
        ...mockResource.data,
        description: 'Đọc kỹ chương 1 trước giờ lên lớp.',
      },
    };
    const refWithDesc: UnifiedResource = {
      kind: 'reference',
      data: {
        id: 'ref-1',
        title: 'Sách tham khảo Giải thuật',
        url: 'https://example.com/book',
        description: 'Chương 2 phần độ phức tạp.',
        topicId: 'top-1',
      },
    };

    render(
      <>
        <ResourceCard item={matWithDesc} classId="cls-1" />
        <ResourceCard item={refWithDesc} classId="cls-1" />
      </>,
    );

    expect(screen.getByText('Đọc kỹ chương 1 trước giờ lên lớp.')).toBeInTheDocument();
    expect(screen.getByText('Chương 2 phần độ phức tạp.')).toBeInTheDocument();
  });
});
