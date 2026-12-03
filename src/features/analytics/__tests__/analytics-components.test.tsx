import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AnalyticsKpiCards } from '../components/analytics-kpi-cards';
import { StudentAnalyticsTable } from '../components/student-analytics-table';
import type { StudentAnalyticsRow } from '@/types/analytics';

const MOCK_STUDENTS: StudentAnalyticsRow[] = [
  {
    studentId: 's-1',
    fullName: 'Nguyễn Văn A',
    email: 'a@test.com',
    identityCode: 'SV001',
    finalScore: 8.6,
    gpa4: 3.7,
    letterGrade: 'A',
    completionRate: 92,
    attendanceScore: 9.0,
    isAtRisk: false,
    riskReasons: [],
    status: 'excellent',
  },
  {
    studentId: 's-2',
    fullName: 'Trần Thị B',
    email: 'b@test.com',
    identityCode: 'SV002',
    finalScore: 4.1,
    gpa4: 1.0,
    letterGrade: 'D',
    completionRate: 35,
    attendanceScore: 4.0,
    isAtRisk: true,
    riskReasons: ['Điểm tổng kết < 5'],
    status: 'at_risk',
  },
];

describe('Analytics components', () => {
  it('renders 4 KPI cards with accurate values', () => {
    render(
      <AnalyticsKpiCards
        kpi={{
          totalStudents: 40,
          averageScore: 7.42,
          passRate: 90,
          avgCompletionRate: 81.5,
          atRiskCount: 4,
        }}
      />,
    );

    expect(screen.getByText('40')).toBeInTheDocument();
    expect(screen.getByText('7.42')).toBeInTheDocument();
    expect(screen.getByText('81.5%')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('filters by search, selects students, and triggers reminder & drilldown callbacks', () => {
    const onSelectDrilldown = vi.fn();
    const onOpenRemind = vi.fn();

    render(
      <StudentAnalyticsTable
        students={MOCK_STUDENTS}
        scoreThreshold={5.0}
        completionThreshold={50}
        onScoreThresholdChange={vi.fn()}
        onCompletionThresholdChange={vi.fn()}
        onSelectDrilldown={onSelectDrilldown}
        onOpenRemind={onOpenRemind}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText('Tìm tên, MSSV...'), {
      target: { value: 'SV002' },
    });

    expect(screen.queryByText('Nguyễn Văn A')).not.toBeInTheDocument();
    expect(screen.getByText('Trần Thị B')).toBeInTheDocument();

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[1]);
    fireEvent.click(screen.getByRole('button', { name: /Nhắc nhở \(1\)/i }));
    expect(onOpenRemind).toHaveBeenCalledWith(['s-2']);

    fireEvent.click(screen.getByRole('button', { name: /Xem/i }));
    expect(onSelectDrilldown).toHaveBeenCalledWith('s-2');
  });
});
