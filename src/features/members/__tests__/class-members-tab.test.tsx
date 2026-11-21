import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { MemberStudentTable } from '../components/member-student-table';
import { EnrollmentStatus, Role } from '@/types/enum';
import type { ClassMember } from '@/types/member';

describe('MemberStudentTable Component Integration Tests', () => {
  const mockMembers: ClassMember[] = [
    {
      id: 'm-1',
      userId: 'u-1',
      identityCode: 'SV001',
      user: {
        id: 'u-1',
        fullName: 'Nguyễn Văn An',
        email: 'an@lms.edu.vn',
        role: Role.student,
        schoolId: 'sch-1',
        createdAt: new Date(),
      },
      role: Role.student,
      status: EnrollmentStatus.approved,
      joinedAt: new Date().toISOString(),
    },
  ];

  it('should render student table with headers and member details', () => {
    render(
      <MemberStudentTable
        members={mockMembers}
        isTeacher={true}
        page={1}
        onPageChange={vi.fn()}
      />,
    );

    expect(screen.getByText('Nguyễn Văn An')).toBeInTheDocument();
    expect(screen.getByText('an@lms.edu.vn')).toBeInTheDocument();
  });

  it('should display empty message when member list is empty', () => {
    render(
      <MemberStudentTable
        members={[]}
        isTeacher={false}
        page={1}
        onPageChange={vi.fn()}
      />,
    );

    expect(screen.getByText('Không tìm thấy thành viên nào')).toBeInTheDocument();
  });
});
