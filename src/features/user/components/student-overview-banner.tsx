'use client';

import { Award, BookCheck, CheckCircle2, GraduationCap } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { StudentGradeOverview } from '@/types/grade';

interface StudentOverviewBannerProps {
  overview: StudentGradeOverview;
}

export function StudentOverviewBanner({ overview }: StudentOverviewBannerProps) {
  const stats = [
    {
      label: 'GPA tích lũy (Hệ 10)',
      value: overview.overallGpa10 !== null ? overview.overallGpa10.toFixed(2) : 'Chưa có',
      icon: Award,
      tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-100 dark:border-indigo-800/60',
    },
    {
      label: 'GPA tích lũy (Hệ 4)',
      value: overview.overallGpa4 !== null ? overview.overallGpa4.toFixed(2) : '—',
      icon: GraduationCap,
      tone: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 border-purple-100 dark:border-purple-800/60',
    },
    {
      label: 'Tiến độ hoàn thành TB',
      value: `${overview.avgCompletionRate}%`,
      icon: CheckCircle2,
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-100 dark:border-emerald-800/60',
    },
    {
      label: 'Môn đạt / Đã có điểm',
      value: `${overview.passedClassesCount} / ${overview.gradedClassesCount}`,
      icon: BookCheck,
      tone: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border-blue-100 dark:border-blue-800/60',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((item) => (
        <Card key={item.label} className="rounded-2xl border border-border bg-card shadow-xs">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">{item.label}</p>
              <p className="text-lg sm:text-xl font-bold text-foreground mt-0.5">{item.value}</p>
            </div>
            <div
              className={`size-10 rounded-xl border flex items-center justify-center shrink-0 ${item.tone}`}
            >
              <item.icon className="size-4.5" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
