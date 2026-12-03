'use client';

import { AlertTriangle, Award, CheckCircle2, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { ClassAnalyticsKpi } from '@/types/analytics';

interface AnalyticsKpiCardsProps {
  kpi: ClassAnalyticsKpi;
}

export function AnalyticsKpiCards({ kpi }: AnalyticsKpiCardsProps) {
  const cards = [
    {
      label: 'Tổng sĩ số lớp',
      value: `${kpi.totalStudents}`,
      sub: 'Sinh viên đã duyệt',
      icon: Users,
      accent: 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20',
    },
    {
      label: 'Điểm trung bình lớp',
      value: kpi.averageScore !== null ? kpi.averageScore.toFixed(2) : '—',
      sub: `Tỷ lệ đạt (>= 4.0): ${kpi.passRate}%`,
      icon: Award,
      accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    },
    {
      label: 'Tiến độ hoàn thành TB',
      value: `${kpi.avgCompletionRate}%`,
      sub: '4 trụ cột học tập',
      icon: CheckCircle2,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      label: 'Sinh viên có nguy cơ',
      value: `${kpi.atRiskCount}`,
      sub: 'Cần quan tâm nhắc nhở',
      icon: AlertTriangle,
      accent:
        kpi.atRiskCount > 0
          ? 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20'
          : 'text-slate-600 dark:text-slate-400 bg-slate-500/10 border-slate-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label} className="border-border/80 bg-card/90 shadow-xs">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground truncate">{card.label}</p>
              <p className="text-2xl font-bold text-foreground tracking-tight">{card.value}</p>
              <p className="text-[11px] text-muted-foreground truncate">{card.sub}</p>
            </div>
            <div
              className={`size-11 rounded-2xl border flex items-center justify-center shrink-0 ${card.accent}`}
            >
              <card.icon className="size-5" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
