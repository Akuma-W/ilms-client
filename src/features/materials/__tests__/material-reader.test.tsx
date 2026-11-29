import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MaterialReaderClient } from '@/app/classes/[id]/materials/[itemId]/material-reader-client';
import { materialsService } from '../services/materials.service';
import type { Material } from '@/types/material';

vi.mock('@/features/user/hooks/use-current-user', () => ({
  useCurrentUser: () => ({
    user: { id: 'stu-1', role: 'student', fullName: 'Sinh Viên A' },
    isLoading: false,
  }),
}));

describe('MaterialReaderClient Hybrid Reader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders Markdown lesson content, progress bar, and prev/next navigation', async () => {
    const lessonMat: Material = {
      id: 'mat-lesson',
      title: 'Bài 1: Nhập môn Cấu trúc Dữ liệu',
      description: 'Mục tiêu bài học chương đầu tiên.',
      materialType: 'lesson',
      fileUrl: null,
      externalUrl: null,
      structuredContent: { markdown: 'Nội dung **cốt lõi** về độ phức tạp thuật toán.' },
      requiredDurationSeconds: 180,
      topicId: 'top-1',
      topic: { id: 'top-1', title: 'Chương 1', classId: 'cls-1' },
      createdAt: '2026-11-28T00:00:00Z',
      progressPercent: 45,
      timeSpentSeconds: 80,
      isDownloaded: false,
    };

    vi.spyOn(materialsService, 'getMaterialById').mockResolvedValue(lessonMat);
    vi.spyOn(materialsService, 'getAllMaterialsWithTopic').mockResolvedValue({
      topics: [],
      materials: [
        lessonMat,
        {
          id: 'mat-next',
          title: 'Slide Bài 2',
          materialType: 'slide',
          fileUrl: 'uploads/materials/b2.pptx',
          externalUrl: null,
          topicId: 'top-1',
          createdAt: '2026-11-28T00:00:00Z',
        },
      ],
    });
    vi.spyOn(materialsService, 'trackMaterialProgress').mockResolvedValue({
      success: true,
      data: {
        materialId: 'mat-lesson',
        progressPercent: 100,
        timeSpentSeconds: 80,
        isDownloaded: false,
        isCompleted: true,
      },
    });

    const user = userEvent.setup();
    render(<MaterialReaderClient classId="cls-1" materialId="mat-lesson" />);

    expect(await screen.findByText('Bài 1: Nhập môn Cấu trúc Dữ liệu')).toBeInTheDocument();
    expect(screen.getByText(/độ phức tạp thuật toán/i)).toBeInTheDocument();
    expect(screen.getByText(/Tối thiểu 03:00/i)).toBeInTheDocument();
    expect(screen.getByText('Tiến độ: 45%')).toBeInTheDocument();
    expect(screen.getByText('Slide Bài 2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Đánh dấu đã đọc xong bài học/i }));
    await waitFor(() => {
      expect(screen.getByText('Tiến độ: 100%')).toBeInTheDocument();
    });
  });

  it('sets video initial time from persisted progressPercent and allows seeking up to watched progress', async () => {
    const videoMat: Material = {
      id: 'mat-video',
      title: 'Video Giải thuật',
      materialType: 'video',
      fileUrl: 'uploads/materials/algo.mp4',
      externalUrl: null,
      requiredDurationSeconds: 100,
      topicId: 'top-1',
      createdAt: '2026-11-28T00:00:00Z',
      progressPercent: 40,
      timeSpentSeconds: 40,
      isDownloaded: false,
    };

    vi.spyOn(materialsService, 'getMaterialById').mockResolvedValue(videoMat);
    vi.spyOn(materialsService, 'getAllMaterialsWithTopic').mockResolvedValue({
      topics: [],
      materials: [videoMat],
    });
    vi.spyOn(materialsService, 'trackMaterialProgress').mockResolvedValue({
      success: true,
      data: {
        materialId: 'mat-video',
        progressPercent: 40,
        timeSpentSeconds: 40,
        isDownloaded: false,
        isCompleted: false,
      },
    });

    const { container } = render(<MaterialReaderClient classId="cls-1" materialId="mat-video" />);
    expect(await screen.findByText('Video Giải thuật')).toBeInTheDocument();

    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video).toBeTruthy();

    Object.defineProperty(video, 'duration', { value: 100, configurable: true });
    video.dispatchEvent(new Event('loadedmetadata'));
    expect(video.currentTime).toBe(40);

    // Backward seek or seek up to persisted progress (40s) is allowed
    video.currentTime = 25;
    video.dispatchEvent(new Event('seeking'));
    expect(video.currentTime).toBe(25);

    // Seeking past persisted progress (40s -> 80s) snaps back to 40s
    video.currentTime = 80;
    video.dispatchEvent(new Event('seeking'));
    expect(video.currentTime).toBe(40);
  });

  it('allows instructors to scrub freely without anti-skip seeking locks', async () => {
    const teacherVideoMat: Material = {
      id: 'mat-video-teacher',
      title: 'Video Giảng Viên Xem',
      materialType: 'video',
      fileUrl: 'uploads/materials/lecture.mp4',
      externalUrl: null,
      requiredDurationSeconds: 120,
      topicId: 'top-1',
      createdAt: '2026-11-28T00:00:00Z',
    };

    const { MaterialContentViewer } = await import('../components/material-content-viewer');
    const { container } = render(
      <MaterialContentViewer
        material={teacherVideoMat}
        allowFreeSeek={true}
        onReportProgress={vi.fn()}
        onDownload={vi.fn()}
      />,
    );

    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video).toBeTruthy();

    Object.defineProperty(video, 'duration', { value: 120, configurable: true });
    video.dispatchEvent(new Event('loadedmetadata'));
    expect(video.currentTime).toBe(0);

    video.currentTime = 95;
    video.dispatchEvent(new Event('seeking'));
    expect(video.currentTime).toBe(95);
    expect(screen.queryByText(/thao tác tua vượt trước/i)).not.toBeInTheDocument();
  });
});
