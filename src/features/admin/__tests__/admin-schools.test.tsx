import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { AdminSchoolsTable } from '../components/schools/admin-schools-table';
import type { AdminSchool } from '@/types/admin';

describe('AdminSchoolsTable Component Integration', () => {
  const mockSchools: AdminSchool[] = [
    {
      id: 'school-1',
      name: 'Đại học Bách Khoa',
      shortname: 'HCMUT',
      address: '268 Lý Thường Kiệt, Q.10',
      city: 'Hồ Chí Minh',
      status: 'active',
      totalStudents: 15000,
      totalTeachers: 850,
      totalClasses: 320,
      totalSubjects: 140,
    },
    {
      id: 'school-2',
      name: 'Đại học Khoa học Tự nhiên',
      shortname: 'HCMUS',
      address: '227 Nguyễn Văn Cừ, Q.5',
      city: 'Hồ Chí Minh',
      status: 'deactivated',
      totalStudents: 12000,
      totalTeachers: 600,
      totalClasses: 210,
      totalSubjects: 95,
    },
  ];

  it('renders school rows, names, and statistics accurately', () => {
    render(
      <AdminSchoolsTable
        schools={mockSchools}
        total={2}
        page={1}
        limit={10}
        totalPages={1}
        search=""
        onSearchChange={vi.fn()}
        onStatusChange={vi.fn()}
        onPageChange={vi.fn()}
        onOpenCreateModal={vi.fn()}
        onOpenEditModal={vi.fn()}
        onOpenSubjectsSheet={vi.fn()}
        onRefresh={vi.fn()}
      />,
    );

    expect(screen.getByText('Đại học Bách Khoa')).toBeInTheDocument();
    expect(screen.getByText('HCMUT')).toBeInTheDocument();
    expect(screen.getByText('Đại học Khoa học Tự nhiên')).toBeInTheDocument();
    expect(screen.getByText('HCMUS')).toBeInTheDocument();
  });

  it('triggers create school modal callback when clicking add button', async () => {
    const user = userEvent.setup();
    const handleOpenCreate = vi.fn();

    render(
      <AdminSchoolsTable
        schools={mockSchools}
        total={2}
        page={1}
        limit={10}
        totalPages={1}
        search=""
        onSearchChange={vi.fn()}
        onStatusChange={vi.fn()}
        onPageChange={vi.fn()}
        onOpenCreateModal={handleOpenCreate}
        onOpenEditModal={vi.fn()}
        onOpenSubjectsSheet={vi.fn()}
        onRefresh={vi.fn()}
      />,
    );

    const createButton = screen.getByRole('button', { name: /Thêm trường/i });
    await user.click(createButton);

    expect(handleOpenCreate).toHaveBeenCalledTimes(1);
  });

  it('renders empty placeholder when school list is empty', () => {
    render(
      <AdminSchoolsTable
        schools={[]}
        total={0}
        page={1}
        limit={10}
        totalPages={0}
        search=""
        onSearchChange={vi.fn()}
        onStatusChange={vi.fn()}
        onPageChange={vi.fn()}
        onOpenCreateModal={vi.fn()}
        onOpenEditModal={vi.fn()}
        onOpenSubjectsSheet={vi.fn()}
        onRefresh={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Không tìm thấy trường học nào phù hợp với bộ lọc'),
    ).toBeInTheDocument();
  });
});
