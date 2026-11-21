import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AdminKpiCards } from '../components/dashboard/admin-kpi-cards';
import { AdminRecentActivitiesCard } from '../components/dashboard/admin-recent-activities-card';
import type { AdminOverviewStats, AdminRecentActivity } from '@/types/admin';

describe('Admin Dashboard Components Integration', () => {
  const mockStats: AdminOverviewStats = {
    totalUsers: 1250,
    totalStudents: 1000,
    totalTeachers: 200,
    totalAdmins: 50,
    lockedUsers: 12,
    totalSchools: 15,
    activeSchools: 14,
    inactiveSchools: 1,
    totalClasses: 85,
    activeClasses: 80,
    archivedClasses: 5,
    totalEnrollments: 4200,
    totalQuizzes: 340,
    publicQuizzes: 200,
    privateQuizzes: 140,
    totalAttempts: 1200,
    totalAIRequests: 95,
  };

  it('renders skeleton loaders when AdminKpiCards is loading', () => {
    const { container } = render(<AdminKpiCards stats={null} isLoading={true} />);
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('renders system overview statistics correctly in KPI cards', () => {
    render(<AdminKpiCards stats={mockStats} isLoading={false} />);

    expect(screen.getByText('Người dùng Toàn Hệ thống')).toBeInTheDocument();
    expect(screen.getByText('1.250')).toBeInTheDocument();
    expect(screen.getByText('Trường học')).toBeInTheDocument();
    expect(screen.getByText('Lớp học')).toBeInTheDocument();
    expect(screen.getByText('Trắc nghiệm & Trợ lý AI')).toBeInTheDocument();
  });

  it('renders recent system activities correctly in timeline list', () => {
    const mockActivities: AdminRecentActivity[] = [
      {
        id: 'act-1',
        type: 'user_register',
        description: 'nguyenvana@gmail.com vừa tạo tài khoản học sinh',
        actorName: 'Nguyễn Văn A',
        createdAt: '2026-11-20T10:00:00.000Z',
      } as unknown as AdminRecentActivity,
    ];

    render(<AdminRecentActivitiesCard activities={mockActivities} isLoading={false} />);

    expect(screen.getByText('Nhật ký Hoạt động Hệ thống Gần đây')).toBeInTheDocument();
    expect(
      screen.getByText('nguyenvana@gmail.com vừa tạo tài khoản học sinh'),
    ).toBeInTheDocument();
    expect(screen.getByText('Nguyễn Văn A')).toBeInTheDocument();
  });
});
