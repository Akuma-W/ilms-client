import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { AdminClassesTable } from '../components/classes/admin-classes-table';
import type { AdminClass, AdminSchool } from '@/types/admin';

describe('AdminClassesTable Component Integration', () => {
  const mockSchools: AdminSchool[] = [
    {
      id: 'school-1',
      name: 'Đại học Bách Khoa',
      shortname: 'HCMUT',
      address: '268 Lý Thường Kiệt',
      city: 'Hồ Chí Minh',
      status: 'active',
      totalStudents: 15000,
      totalTeachers: 850,
      totalClasses: 320,
    },
  ];

  const mockClasses: AdminClass[] = [
    {
      id: 'class-1',
      title: 'Giải tích 1 - Nhóm 01',
      description: 'Lớp học giải tích căn bản',
      courseCode: 'MATH101',
      semester: 'HK2-2026',
      isPrivate: false,
      isArchived: false,
      totalStudents: 45,
      maxStudents: 50,
      createdAt: '2026-11-20T08:00:00.000Z',
      teacher: {
        id: 't-1',
        fullName: 'TS. Nguyễn Văn Toàn',
        email: 'toan@gmail.com',
        avatarUrl: null,
      },
      subjectRef: {
        id: 'sub-1',
        code: 'MATH101',
        name: 'Giải tích 1',
      },
      school: {
        id: 'school-1',
        name: 'Đại học Bách Khoa',
        shortname: 'HCMUT',
      },
    },
  ];

  it('renders class information, teacher, and code correctly', () => {
    render(
      <AdminClassesTable
        classes={mockClasses}
        schools={mockSchools}
        total={1}
        page={1}
        limit={10}
        totalPages={1}
        search=""
        actionLoadingId={null}
        onSearchChange={vi.fn()}
        onSchoolChange={vi.fn()}
        onArchiveFilterChange={vi.fn()}
        onPageChange={vi.fn()}
        onOpenCreateModal={vi.fn()}
        onOpenEditModal={vi.fn()}
        onToggleArchive={vi.fn()}
        onDeleteClass={vi.fn()}
      />,
    );

    expect(screen.getByText('Giải tích 1 - Nhóm 01')).toBeInTheDocument();
    expect(screen.getByText('TS. Nguyễn Văn Toàn')).toBeInTheDocument();
    expect(screen.getByText('toan@gmail.com')).toBeInTheDocument();
    expect(screen.getByText(/45/i)).toBeInTheDocument();
  });

  it('triggers create class modal callback when clicking add button', async () => {
    const user = userEvent.setup();
    const handleOpenCreate = vi.fn();

    render(
      <AdminClassesTable
        classes={mockClasses}
        schools={mockSchools}
        total={1}
        page={1}
        limit={10}
        totalPages={1}
        search=""
        actionLoadingId={null}
        onSearchChange={vi.fn()}
        onSchoolChange={vi.fn()}
        onArchiveFilterChange={vi.fn()}
        onPageChange={vi.fn()}
        onOpenCreateModal={handleOpenCreate}
        onOpenEditModal={vi.fn()}
        onToggleArchive={vi.fn()}
        onDeleteClass={vi.fn()}
      />,
    );

    const createButton = screen.getByRole('button', { name: /Tạo lớp học/i });
    await user.click(createButton);

    expect(handleOpenCreate).toHaveBeenCalledTimes(1);
  });

  it('renders empty fallback when no classes are found', () => {
    render(
      <AdminClassesTable
        classes={[]}
        schools={mockSchools}
        total={0}
        page={1}
        limit={10}
        totalPages={0}
        search="không có"
        actionLoadingId={null}
        onSearchChange={vi.fn()}
        onSchoolChange={vi.fn()}
        onArchiveFilterChange={vi.fn()}
        onPageChange={vi.fn()}
        onOpenCreateModal={vi.fn()}
        onOpenEditModal={vi.fn()}
        onToggleArchive={vi.fn()}
        onDeleteClass={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Không tìm thấy lớp học nào phù hợp với bộ lọc'),
    ).toBeInTheDocument();
  });
});
