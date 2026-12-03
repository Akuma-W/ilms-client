import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StudentOverviewBanner } from '../components/student-overview-banner';

describe('StudentOverviewBanner', () => {
  it('renders overall GPA 10, GPA 4, completion rate, and passed ratio', () => {
    render(
      <StudentOverviewBanner
        overview={{
          overallGpa10: 8.45,
          overallGpa4: 3.6,
          avgCompletionRate: 88.5,
          totalClasses: 4,
          gradedClassesCount: 3,
          passedClassesCount: 3,
          classes: [],
        }}
      />,
    );

    expect(screen.getByText('8.45')).toBeInTheDocument();
    expect(screen.getByText('3.60')).toBeInTheDocument();
    expect(screen.getByText('88.5%')).toBeInTheDocument();
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
  });
});
