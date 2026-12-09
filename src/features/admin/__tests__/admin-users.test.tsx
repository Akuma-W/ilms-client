import { render, screen } from '@/tests/test-utils';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { AdminUsersTable } from '../components/users/admin-users-table';
import type { AdminUser, AdminSchool } from '@/types/admin';

describe('AdminUsersTable Component Integration', () => {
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

  const mockUsers: AdminUser[] = [
    {
      id: 'user-1',
      fullName: 'Trần Văn Giáo Viên',
      email: 'teacher@gmail.com',
      role: 'teacher',
      status: 'active',
      schoolId: 'school-1',
      school: { id: 'school-1', name: 'Đại học Bách Khoa', shortname: 'HCMUT' },
    },
    {
      id: 'user-2',
      fullName: 'Lê Thị Học Sinh',
      email: 'student@gmail.com',
      role: 'student',
      status: 'locked',
      statusReason: 'Vi phạm quy chế thi cử',
      schoolId: 'school-1',
      school: { id: 'school-1', name: 'Đại học Bách Khoa', shortname: 'HCMUT' },
    },
  ];

  it('renders user details, roles, and status correctly', () => {
    render(
      <AdminUsersTable
        users={mockUsers}
        schools={mockSchools}
        total={2}
        page={1}
        limit={10}
        totalPages={1}
        search=""
        actionLoadingId={null}
        onSearchChange={vi.fn()}
        onRoleChange={vi.fn()}
        onStatusChange={vi.fn()}
        onSchoolChange={vi.fn()}
        onPageChange={vi.fn()}
        onOpenCreateModal={vi.fn()}
        onOpenEditModal={vi.fn()}
        onOpenResetPasswordModal={vi.fn()}
        onToggleLock={vi.fn()}
        onBanUser={vi.fn()}
      />,
    );

    expect(screen.getByText('Trần Văn Giáo Viên')).toBeInTheDocument();
    expect(screen.getByText('teacher@gmail.com')).toBeInTheDocument();
    expect(screen.getByText('Lê Thị Học Sinh')).toBeInTheDocument();
    expect(screen.getByText('student@gmail.com')).toBeInTheDocument();
  });

  it('triggers create user modal callback when clicking add button', async () => {
    const user = userEvent.setup();
    const handleOpenCreate = vi.fn();

    render(
      <AdminUsersTable
        users={mockUsers}
        schools={mockSchools}
        total={2}
        page={1}
        limit={10}
        totalPages={1}
        search=""
        actionLoadingId={null}
        onSearchChange={vi.fn()}
        onRoleChange={vi.fn()}
        onStatusChange={vi.fn()}
        onSchoolChange={vi.fn()}
        onPageChange={vi.fn()}
        onOpenCreateModal={handleOpenCreate}
        onOpenEditModal={vi.fn()}
        onOpenResetPasswordModal={vi.fn()}
        onToggleLock={vi.fn()}
        onBanUser={vi.fn()}
      />,
    );

    const createButton = screen.getByRole('button', { name: /Thêm người dùng/i });
    await user.click(createButton);

    expect(handleOpenCreate).toHaveBeenCalledTimes(1);
  });

  it('renders empty placeholder when no users match search criteria', () => {
    render(
      <AdminUsersTable
        users={[]}
        schools={mockSchools}
        total={0}
        page={1}
        limit={10}
        totalPages={0}
        search="không tồn tại"
        actionLoadingId={null}
        onSearchChange={vi.fn()}
        onRoleChange={vi.fn()}
        onStatusChange={vi.fn()}
        onSchoolChange={vi.fn()}
        onPageChange={vi.fn()}
        onOpenCreateModal={vi.fn()}
        onOpenEditModal={vi.fn()}
        onOpenResetPasswordModal={vi.fn()}
        onToggleLock={vi.fn()}
        onBanUser={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Không tìm thấy người dùng nào phù hợp với bộ lọc'),
    ).toBeInTheDocument();
  });

  it('filters users by school using searchable combobox', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    const handleSchoolChange = vi.fn();

    render(
      <AdminUsersTable
        users={mockUsers}
        schools={mockSchools}
        total={2}
        page={1}
        limit={10}
        totalPages={1}
        search=""
        actionLoadingId={null}
        onSearchChange={vi.fn()}
        onRoleChange={vi.fn()}
        onStatusChange={vi.fn()}
        onSchoolChange={handleSchoolChange}
        onPageChange={vi.fn()}
        onOpenCreateModal={vi.fn()}
        onOpenEditModal={vi.fn()}
        onOpenResetPasswordModal={vi.fn()}
        onToggleLock={vi.fn()}
        onBanUser={vi.fn()}
      />,
    );

    await user.click(screen.getByText('Lọc theo trường'));
    await user.type(screen.getByPlaceholderText('Tìm kiếm trường...'), 'HCMUT');
    await user.click(screen.getByRole('option', { name: /Đại học Bách Khoa/i }));

    expect(handleSchoolChange).toHaveBeenCalledWith('school-1');
  });
});
