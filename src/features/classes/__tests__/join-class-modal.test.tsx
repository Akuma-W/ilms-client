import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { JoinClassModal } from '../components/modals/join-class-modal';
import userEvent from '@testing-library/user-event';
import { enrollmentService } from '@/features/classes/services/enrollment.service';
import { EnrollmentStatus, Role, SchoolStatus } from '@/types/enum';
import type { Class } from '@/types/class';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('JoinClassModal Component Integration Tests', () => {
  const mockClass: Class = {
    id: 'cls-join-1',
    title: 'Lập trình Go và Microservices',
    description: 'Khóa học thực chiến Go',
    courseCode: 'GO2026',
    semester: 'HK1',
    maxStudents: 40,
    totalStudents: 15,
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
    },
  };

  const onOpenChange = vi.fn();
  const onSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render dialog content when isOpen is true', () => {
    render(
      <JoinClassModal
        isOpen={true}
        onOpenChange={onOpenChange}
        classData={mockClass}
        onSuccess={onSuccess}
      />,
    );

    expect(
      screen.getByRole('heading', { name: /yêu cầu tham gia lớp học/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Lập trình Go và Microservices')).toBeInTheDocument();
  });

  it('should call enrollmentService.joinClass on confirm click and trigger success toast', async () => {
    const user = userEvent.setup();
    vi.spyOn(enrollmentService, 'joinClass').mockResolvedValueOnce({
      id: 'enr-1',
      classId: 'cls-join-1',
      userId: 'u-1',
      status: EnrollmentStatus.approved,
      roleIn: 'student' as Role,
      isStarred: false,
      joinedAt: new Date(),
    });

    render(
      <JoinClassModal
        isOpen={true}
        onOpenChange={onOpenChange}
        classData={mockClass}
        onSuccess={onSuccess}
      />,
    );

    const confirmBtn = screen.getByRole('button', { name: /xác nhận gửi/i });
    await user.click(confirmBtn);

    expect(enrollmentService.joinClass).toHaveBeenCalledWith({ classId: 'cls-join-1' });
    expect(toast.success).toHaveBeenCalledWith('Tham gia lớp học thành công!');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
