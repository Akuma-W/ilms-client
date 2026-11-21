import { describe, it, expect } from 'vitest';
import { render, screen } from '@/tests/test-utils';
import { ClassQuizStatsKpi } from '../components/stats/class-quiz-stats-kpi';
import type { QuizClassStats } from '@/types/quiz';

describe('ClassQuizStatsKpi Component Integration Tests', () => {
  const mockStats: QuizClassStats = {
    publicationId: 'pub-1',
    totalStudents: 45,
    submittedCount: 40,
    notSubmittedCount: 5,
    averageScore: 8.2,
    highestScore: 10,
    lowestScore: 5.5,
    distribution: {
      under5: 2,
      from5To6_5: 5,
      from6_5To8: 15,
      from8To10: 18,
    },
    students: [],
  };

  it('should render all 6 KPI cards with accurate formatted stats', () => {
    render(<ClassQuizStatsKpi stats={mockStats} totalPoints={10} />);

    expect(screen.getByText('Sĩ số lớp')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();

    expect(screen.getByText('Đã nộp bài')).toBeInTheDocument();
    expect(screen.getByText(/40/)).toBeInTheDocument();
    expect(screen.getByText(/(89%)/)).toBeInTheDocument();

    expect(screen.getByText('Chưa nộp bài')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();

    expect(screen.getByText('Điểm trung bình')).toBeInTheDocument();
    expect(screen.getByText(/8\.2/)).toBeInTheDocument();

    expect(screen.getByText('Điểm cao nhất')).toBeInTheDocument();
    expect(screen.getByText('10/10')).toBeInTheDocument();
  });
});
