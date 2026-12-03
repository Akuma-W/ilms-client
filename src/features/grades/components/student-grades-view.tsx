'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Award, Info, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatScore, getGpa4 } from '../utils/grade.utils';
import { GradeBreakdownModal } from './grade-breakdown-modal';
import { StudentAttendanceCard } from './student-attendance-card';
import { StudentGradeStats } from './student-grade-stats';
import { StudentLearningBreakdownCard } from './student-learning-breakdown-card';
import type { StudentGradeRecord } from '@/types/grade';

interface StudentGradesViewProps {
  record: StudentGradeRecord;
  classId?: string;
}

export function StudentGradesView({ record, classId }: StudentGradesViewProps) {
  const [breakdownModal, setBreakdownModal] = useState<{
    isOpen: boolean;
    categoryId: string;
    categoryName: string;
  }>({
    isOpen: false,
    categoryId: '',
    categoryName: '',
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button asChild variant="outline" size="sm" className="gap-1.5 text-xs rounded-xl">
          <Link href="/tools/assistant">
            <Sparkles className="size-3.5 text-primary" />
            <span>Hỏi AI cố vấn lộ trình học tập</span>
          </Link>
        </Button>
      </div>

      {/* 4 Compact Analytics Cards */}
      <StudentGradeStats record={record} />

      {/* Attendance Summary Card (4 Pillars) */}
      {record.attendanceSummary && <StudentAttendanceCard summary={record.attendanceSummary} />}

      {/* Table 1: Published Category Breakdown */}
      <Card className="border border-border/80 bg-card/90 shadow-xs overflow-hidden">
        <CardHeader className="p-4 sm:p-5 border-b border-border/50">
          <div className="flex items-center gap-2">
            <Award className="size-5 text-primary" />
            <CardTitle className="text-base sm:text-lg font-bold">
              Điểm thành phần đã công bố theo trọng số
            </CardTitle>
          </div>
          <CardDescription className="text-xs">
            Chỉ hiển thị các cột điểm đã được giảng viên công bố chính thức. Các cột chưa công bố sẽ
            hiển thị trạng thái Chờ công bố.
          </CardDescription>
        </CardHeader>
        <Table>
          <TableHeader className="bg-primary/5 dark:bg-primary/10 border-b border-primary/20">
            <TableRow className="border-b border-primary/20 text-xs font-bold uppercase tracking-wider">
              <TableHead className="py-3 px-3 text-center w-14 font-bold text-foreground">
                STT
              </TableHead>
              <TableHead className="py-3 px-4 font-bold text-foreground">
                Hạng mục đánh giá
              </TableHead>
              <TableHead className="py-3 px-4 text-center font-bold text-foreground">
                Tỷ lệ trọng số
              </TableHead>
              <TableHead className="py-3 px-4 text-center font-bold text-foreground">
                Điểm số (Thang 10)
              </TableHead>
              <TableHead className="py-3 px-4 text-center font-bold text-foreground">
                Điểm hệ 4 (GPA)
              </TableHead>
              <TableHead className="py-3 px-4 text-center font-bold text-foreground w-24">
                Chi tiết
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {record.categoryGrades.map((cat, idx) => {
              const gpaScore = getGpa4(cat.score);
              const isPublished = cat.score !== null && cat.score !== undefined;
              return (
                <TableRow
                  key={cat.categoryId}
                  className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="py-3 px-3 text-center text-xs sm:text-sm text-muted-foreground font-mono">
                    {idx + 1}
                  </TableCell>
                  <TableCell className="py-3 px-4 font-medium text-sm sm:text-base text-foreground">
                    {cat.categoryName}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center font-mono text-xs sm:text-sm font-medium text-primary">
                    {Math.round(cat.weight > 1 ? cat.weight : cat.weight * 100)}%
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center font-medium text-sm sm:text-base text-foreground">
                    {isPublished ? (
                      formatScore(cat.score)
                    ) : (
                      <Badge variant="secondary" className="text-[11px] font-medium">
                        Chờ công bố
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center font-mono font-medium text-sm sm:text-base text-primary">
                    {gpaScore !== null ? gpaScore.toFixed(1) : '—'}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center">
                    {classId && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setBreakdownModal({
                            isOpen: true,
                            categoryId: cat.categoryId,
                            categoryName: cat.categoryName,
                          })
                        }
                        className="h-7 px-2 text-xs text-muted-foreground hover:text-primary gap-1"
                        title="Xem chi tiết các bài thành phần"
                      >
                        <Info className="size-3.5" />
                        <span className="hidden sm:inline">Xem</span>
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            <TableRow className="bg-primary/5 font-semibold border-t-2 border-primary/25">
              <TableCell className="py-3.5 px-3 text-center text-xs font-mono text-muted-foreground">
                —
              </TableCell>
              <TableCell className="py-3.5 px-4 text-base font-bold text-foreground">
                Tổng kết môn học
              </TableCell>
              <TableCell className="py-3.5 px-4 text-center font-mono text-sm font-semibold text-primary">
                100%
              </TableCell>
              <TableCell className="py-3.5 px-4 text-center font-semibold text-base sm:text-lg text-foreground">
                {formatScore(record.finalScore)}
              </TableCell>
              <TableCell className="py-3.5 px-4 text-center font-mono font-semibold text-base sm:text-lg text-primary">
                {record.gpa4 !== null && record.gpa4 !== undefined ? record.gpa4.toFixed(1) : '—'}
              </TableCell>
              <TableCell className="py-3.5 px-4 text-center font-mono text-xs text-muted-foreground">
                —
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>

      {/* Tabbed Breakdown: Assessments, Learning Materials, Meetings */}
      <StudentLearningBreakdownCard
        classId={classId}
        detailedItems={record.detailedItems}
        materialDetails={record.materialDetails}
        meetingDetails={record.meetingDetails}
      />

      {/* Breakdown Modal */}
      {classId && (
        <GradeBreakdownModal
          classId={classId}
          categoryId={breakdownModal.categoryId}
          categoryName={breakdownModal.categoryName}
          isOpen={breakdownModal.isOpen}
          onOpenChange={(open) => setBreakdownModal((prev) => ({ ...prev, isOpen: open }))}
        />
      )}
    </div>
  );
}
