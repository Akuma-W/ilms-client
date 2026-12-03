'use client';

import { useState } from 'react';
import { Loader2, TrendingUp } from 'lucide-react';
import { AnalyticsExportMenu } from '@/features/analytics/components/analytics-export-menu';
import { AnalyticsKpiCards } from '@/features/analytics/components/analytics-kpi-cards';
import { ScoreDistributionChart } from '@/features/analytics/components/score-distribution-chart';
import { SendReminderDialog } from '@/features/analytics/components/send-reminder-dialog';
import { StudentAnalyticsTable } from '@/features/analytics/components/student-analytics-table';
import { StudentDrilldownDrawer } from '@/features/analytics/components/student-drilldown-drawer';
import { TopicProgressChart } from '@/features/analytics/components/topic-progress-chart';
import { useClassAnalytics } from '@/features/analytics/hooks/use-class-analytics';

interface AnalyticsClientProps {
  classId: string;
}

export function AnalyticsClient({ classId }: AnalyticsClientProps) {
  const [scoreThreshold, setScoreThreshold] = useState(5.0);
  const [completionThreshold, setCompletionThreshold] = useState(50);
  const [drilldownStudentId, setDrilldownStudentId] = useState<string | null>(null);
  const [remindTargets, setRemindTargets] = useState<string[]>([]);
  const [isRemindOpen, setIsRemindOpen] = useState(false);

  const { overview, isLoading } = useClassAnalytics(classId, scoreThreshold, completionThreshold);

  if (isLoading && !overview) {
    return (
      <div className="flex flex-col items-center justify-center min-h-80 gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">
          Đang tổng hợp dữ liệu thống kê lớp học...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/50 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <TrendingUp className="size-6 text-primary" />
            <span>Thống kê & Báo cáo lớp học</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Phân tích phổ điểm, tiến độ hoàn thành theo chủ đề và phát hiện sớm sinh viên có nguy
            cơ.
          </p>
        </div>

        <AnalyticsExportMenu
          classId={classId}
          scoreThreshold={scoreThreshold}
          completionThreshold={completionThreshold}
        />
      </div>

      {overview && (
        <>
          <AnalyticsKpiCards kpi={overview.kpi} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ScoreDistributionChart data={overview.scoreDistribution} />
            <TopicProgressChart topics={overview.topicProgress} />
          </div>

          <StudentAnalyticsTable
            students={overview.students}
            scoreThreshold={scoreThreshold}
            completionThreshold={completionThreshold}
            onScoreThresholdChange={setScoreThreshold}
            onCompletionThresholdChange={setCompletionThreshold}
            onSelectDrilldown={(id) => setDrilldownStudentId(id)}
            onOpenRemind={(ids) => {
              setRemindTargets(ids);
              setIsRemindOpen(true);
            }}
          />

          <StudentDrilldownDrawer
            classId={classId}
            studentId={drilldownStudentId}
            isOpen={Boolean(drilldownStudentId)}
            onOpenChange={(open) => !open && setDrilldownStudentId(null)}
          />

          <SendReminderDialog
            classId={classId}
            selectedStudentIds={remindTargets}
            isOpen={isRemindOpen}
            onOpenChange={setIsRemindOpen}
          />
        </>
      )}
    </div>
  );
}
