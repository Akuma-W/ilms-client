export interface ClassAnalyticsKpi {
  totalStudents: number;
  averageScore: number | null;
  passRate: number;
  avgCompletionRate: number;
  atRiskCount: number;
}

export interface ScoreDistributionBucket {
  key: string;
  label: string;
  count: number;
  percentage: number;
}

export interface TopicProgressItem {
  topicId: string;
  topicTitle: string;
  materialCompletionRate: number;
  assignmentSubmissionRate: number;
  quizCompletionRate: number;
  overallRate: number;
}

export type StudentAnalyticsStatus = 'excellent' | 'good' | 'average' | 'at_risk';

export interface StudentAnalyticsRow {
  studentId: string;
  fullName: string;
  email: string;
  identityCode: string;
  avatarUrl?: string | null;
  finalScore: number | null;
  gpa4: number | null;
  letterGrade: string | null;
  completionRate: number;
  attendanceScore: number;
  isAtRisk: boolean;
  riskReasons: string[];
  status: StudentAnalyticsStatus;
}

export interface ClassAnalyticsOverview {
  scoreThreshold: number;
  completionThreshold: number;
  kpi: ClassAnalyticsKpi;
  scoreDistribution: ScoreDistributionBucket[];
  topicProgress: TopicProgressItem[];
  students: StudentAnalyticsRow[];
}

export interface CategoryComparisonItem {
  categoryId: string;
  categoryName: string;
  weight: number;
  studentScore: number | null;
  classAverage: number | null;
}

export interface PillarComparisonItem {
  key: string;
  label: string;
  studentRate: number;
  classAverageRate: number;
  completedCount?: number;
  totalCount?: number;
  unit?: string;
}

export interface StudentDrilldown {
  studentId: string;
  fullName: string;
  identityCode: string;
  email: string;
  finalScore: number | null;
  classAverageScore: number | null;
  categoryComparison: CategoryComparisonItem[];
  pillarComparison: PillarComparisonItem[];
}

export interface SendClassReminderInput {
  studentIds: string[];
  title: string;
  content: string;
  sendEmail?: boolean;
}

export interface SendReminderResponse {
  success: boolean;
  sentCount: number;
}
