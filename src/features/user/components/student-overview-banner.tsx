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
      tone: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    },
    {
      label: 'GPA tích lũy (Hệ 4)',
      value: overview.overallGpa4 !== null ? overview.overallGpa4.toFixed(2) : '—',
      icon: GraduationCap,
      tone: 'text-purple-600 bg-purple-50 border-purple-100',
    },
    {
      label: 'Tiến độ hoàn thành TB',
      value: `${overview.avgCompletionRate}%`,
      icon: CheckCircle2,
      tone: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Môn đạt / Đã có điểm',
      value: `${overview.passedClassesCount} / ${overview.gradedClassesCount}`,
      icon: BookCheck,
      tone: 'text-blue-600 bg-blue-50 border-blue-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((item) => (
        <Card
          key={item.label}
          className="rounded-2xl border border-slate-200/90 bg-white shadow-xs"
        >
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-slate-500">{item.label}</p>
              <p className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">{item.value}</p>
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
