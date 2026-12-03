'use client';

import useSWR from 'swr';
import { Award, Loader2, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { analyticsService } from '../services/analytics.service';

interface StudentDrilldownDrawerProps {
  classId: string;
  studentId: string | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StudentDrilldownDrawer({
  classId,
  studentId,
  isOpen,
  onOpenChange,
}: StudentDrilldownDrawerProps) {
  const { data, isLoading: loading } = useSWR(
    isOpen && studentId ? `/classes/${classId}/analytics/students/${studentId}` : null,
    () => analyticsService.getStudentDrilldown(classId, studentId!),
    { revalidateOnFocus: false },
  );

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto px-6">
        <SheetHeader className="border-b border-border/60 pb-4">
          <SheetTitle className="flex items-center gap-2 text-base font-bold">
            <TrendingUp className="size-4 text-primary" />
            <span>{data ? data.fullName : 'Chi tiết tiến độ sinh viên'}</span>
          </SheetTitle>
          <SheetDescription className="text-xs">
            {data
              ? `${data.identityCode} • ${data.email}`
              : 'Đối chiếu điểm và tiến độ với trung bình lớp'}
          </SheetDescription>
        </SheetHeader>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-primary" />
            <span className="text-xs">Đang tải phân tích sinh viên...</span>
          </div>
        ) : !data ? (
          <div className="py-16 text-center text-xs text-muted-foreground">
            Không thể tải dữ liệu chi tiết sinh viên.
          </div>
        ) : (
          <div className="space-y-6 py-4">
            {/* Final Score Comparison */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border/70 bg-primary/5 p-3">
                <p className="text-[11px] text-muted-foreground">Tổng kết sinh viên</p>
                <p className="text-xl font-bold text-primary mt-0.5">
                  {data.finalScore !== null ? data.finalScore.toFixed(1) : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
                <p className="text-[11px] text-muted-foreground">Trung bình cả lớp</p>
                <p className="text-xl font-bold text-foreground mt-0.5">
                  {data.classAverageScore !== null ? data.classAverageScore.toFixed(2) : '—'}
                </p>
              </div>
            </div>

            {/* Category Comparison */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Award className="size-3.5 text-primary" />
                <span>So sánh điểm theo hạng mục</span>
              </h4>
              <div className="space-y-2.5">
                {data.categoryComparison.map((cat) => (
                  <div
                    key={cat.categoryId}
                    className="rounded-xl border border-border/60 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">{cat.categoryName}</span>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {Math.round(cat.weight * 100)}%
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        Sinh viên:{' '}
                        <strong className="text-foreground">
                          {cat.studentScore !== null ? cat.studentScore.toFixed(1) : '—'}
                        </strong>
                      </span>
                      <span>
                        TB lớp:{' '}
                        <strong className="text-foreground">
                          {cat.classAverage !== null ? cat.classAverage.toFixed(2) : '—'}
                        </strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Pillars Comparison */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                4 Trụ cột chuyên cần vs Trung bình lớp
              </h4>
              <TooltipProvider>
                <div className="space-y-3">
                  {data.pillarComparison.map((pillar) => (
                    <Tooltip key={pillar.key}>
                      <TooltipTrigger asChild>
                        <div className="space-y-1.5 rounded-lg p-1.5 -mx-1.5 hover:bg-muted/40 transition-colors cursor-default">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-foreground">{pillar.label}</span>
                            <span className="font-mono text-muted-foreground">
                              <strong className="text-foreground">{pillar.studentRate}%</strong> /
                              TB {pillar.classAverageRate}%
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary transition-all"
                              style={{
                                width: `${Math.min(100, Math.max(0, pillar.studentRate))}%`,
                              }}
                            />
                          </div>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="text-xs space-y-0.5">
                        <p className="font-semibold">
                          Đã hoàn thành: {pillar.completedCount ?? 0} / {pillar.totalCount ?? 0}{' '}
                          {pillar.unit ?? 'mục'}
                        </p>
                        <p className="text-[11px] opacity-85">
                          Sinh viên: {pillar.studentRate}% • Trung bình lớp:{' '}
                          {pillar.classAverageRate}%
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </TooltipProvider>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
