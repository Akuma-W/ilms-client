import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { ClassCard } from '../components/ui/class-card';
import type { Class } from '@/types/class';
import type { Role, SchoolStatus } from '@/types/enum';

describe('ClassCard Component Integration Tests', () => {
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

  const toggleStar = vi.fn();

  it('should render class title, subject, student count, and "Vào học" when approved', () => {
    const approvedClass: Class = {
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

    render(<ClassCard classData={approvedClass} index={0} toggleStar={toggleStar} />);

    expect(screen.getByText('Lập Trình Web 2026')).toBeInTheDocument();
    expect(screen.getByText('Khoa học máy tính')).toBeInTheDocument();
    expect(screen.getByText(/32\s*\/\s*50/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /vào học/i })).toBeInTheDocument();
  });

  it('should render disabled "Bị cấm" button when enrollment status is suspended', () => {
    const suspendedClass: Class = {
      ...baseClass,
      enrollment: {
        id: 'enr-2',
        classId: 'cls-1',
        userId: 'u-2',
        status: 'suspended',
        roleIn: 'student',
        isStarred: false,
        joinedAt: new Date(),
      },
    };

    render(<ClassCard classData={suspendedClass} index={0} toggleStar={toggleStar} />);

    const cta = screen.getByRole('button', { name: /bị cấm/i });
    expect(cta).toBeInTheDocument();
    expect(cta).toBeDisabled();
  });
});
