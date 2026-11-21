import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@/tests/test-utils';
import { ClassHero } from '../components/layout/class-hero';
import type { Class } from '@/types/class';
import type { Role, SchoolStatus } from '@/types/enum';
import { enrollmentService } from '@/features/classes/services/enrollment.service';
import { toast } from 'sonner';

const mockMutateStar = vi.fn();

vi.mock('@/features/classes/hooks/use-starred-classes', () => ({
  useStarredClasses: () => ({
    starredClasses: [],
    total: 0,
    mutateStar: mockMutateStar,
  }),
}));

vi.mock('@/features/classes/services/enrollment.service', () => ({
  enrollmentService: {
    toggleStar: vi.fn(),
  },
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
}));

describe('ClassHero Component Integration Tests', () => {
  const baseClass: Class = {
    id: 'cls-1',
    title: 'Lập Trình Web 2026',
    description: 'Khóa học full-stack Next.js',
    courseCode: 'WEB2026',
    semester: 'HK1',
    maxStudents: 50,
    totalStudents: 32,
    createdAt: new Date(),
    isPrivate: false,
    subject: 'Khoa học máy tính',
    schoolId: 'sch-1',
    teacherId: 'usr-1',
    enrollment: null,
    school: {
      id: 'sch-1',
      name: 'Đại học Bách Khoa',
      shortname: 'HCMUT',
      address: '268 Lý Thường Kiệt',
      city: 'TP.HCM',
      status: 'active' as SchoolStatus,
    },
    teacher: {
      id: 'usr-1',
      fullName: 'TS. Nguyễn Văn A',
      email: 'teacher@hcmut.edu.vn',
      role: 'teacher' as Role,
      schoolId: 'sch-1',
      createdAt: new Date(),
      avatar: '',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render class title, subject, and course code correctly', () => {
    render(<ClassHero classData={baseClass} isJoined={true} />);

    expect(screen.getByText('Lập Trình Web 2026')).toBeInTheDocument();
    expect(screen.getByText('Khoa học máy tính')).toBeInTheDocument();
    expect(screen.getByText('WEB2026')).toBeInTheDocument();
  });

  it('should toggle star successfully and invoke mutateStar when user is joined', async () => {
    const classWithEnrollment: Class = {
      ...baseClass,
      enrollment: {
        id: 'enr-1',
        classId: 'cls-1',
        userId: 'u-1',
        status: 'approved',
        roleIn: 'student',
        isStarred: false,
        joinedAt: new Date(),
      },
    };

    vi.mocked(enrollmentService.toggleStar).mockResolvedValue(true);

    render(<ClassHero classData={classWithEnrollment} isJoined={true} />);

    const starBtn = screen.getByRole('button', { name: /Lưu vào danh sách lớp yêu thích/i });
    fireEvent.click(starBtn);

    await waitFor(() => {
      expect(enrollmentService.toggleStar).toHaveBeenCalledWith('enr-1');
      expect(mockMutateStar).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith('Đã thêm lớp vào danh sách yêu thích!');
    });
  });

  it('should warn user if attempting to star without being joined', async () => {
    render(<ClassHero classData={baseClass} isJoined={false} />);

    const starBtn = screen.getByRole('button', { name: /Lưu vào danh sách lớp yêu thích/i });
    fireEvent.click(starBtn);

    expect(enrollmentService.toggleStar).not.toHaveBeenCalled();
    expect(toast.info).toHaveBeenCalledWith(
      'Bạn cần tham gia lớp học để có thể lưu vào danh sách yêu thích.',
    );
  });
});
