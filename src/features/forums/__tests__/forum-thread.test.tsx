import { describe, it, expect } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { ForumCard } from '../components/forum-card';
import type { Forum } from '@/types/forum';
import type { Role } from '@/types/enum';

describe('ForumCard Component Integration Tests', () => {
  const mockForum: Forum = {
    id: 'frm-1',
    title: 'Hỏi về bất đồng bộ trong JavaScript',
    content: 'Tại sao Promise lại chạy trước setTimeout trong Event Loop?',
    classId: 'cls-1',
    createdBy: 'u-1',
    author: {
      id: 'u-1',
      fullName: 'Nguyễn Văn A',
      email: 'a@gmail.com',
      role: 'student' as Role,
      schoolId: 'sch-1',
      createdAt: new Date(),
    },
    isAnonymous: false,
    isDeleted: false,
    commentCount: 5,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  it('should render author name, discussion title, and content preview', () => {
    render(<ForumCard forum={mockForum} classId="cls-1" />);

    expect(screen.getByText('Hỏi về bất đồng bộ trong JavaScript')).toBeInTheDocument();
    expect(screen.getByText(/tại sao promise lại chạy trước/i)).toBeInTheDocument();
    expect(screen.getByText('Nguyễn Văn A')).toBeInTheDocument();
    expect(screen.getByText(/câu trả lời/i)).toBeInTheDocument();
  });

  it('should display "Học viên ẩn danh" when isAnonymous is true', () => {
    const anonymousForum: Forum = {
      ...mockForum,
      isAnonymous: true,
      author: undefined,
    };

    render(<ForumCard forum={anonymousForum} classId="cls-1" />);

    expect(screen.getByText('Học viên ẩn danh')).toBeInTheDocument();
  });

  it('should not show unanswered warning for a teacher discussion with zero comments', () => {
    const teacherForum: Forum = {
      ...mockForum,
      commentCount: 0,
      author: {
        ...mockForum.author!,
        role: 'teacher' as Role,
      },
    };

    render(<ForumCard forum={teacherForum} classId="cls-1" />);

    expect(screen.queryByText('Chưa có câu trả lời')).not.toBeInTheDocument();
    expect(screen.getByText('Chưa có bình luận')).toBeInTheDocument();
  });
});
