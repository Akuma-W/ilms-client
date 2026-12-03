'use client';

import Link from 'next/link';
import { BookOpen, Clock, ExternalLink, FileText, HelpCircle, Video } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDateTimeVi, formatDurationClock } from '@/lib/formatters';
import { formatScore } from '../utils/grade.utils';
import type { DetailedGradeItem, StudentMaterialDetail, StudentMeetingDetail } from '@/types/grade';

interface StudentLearningBreakdownCardProps {
  classId?: string;
  detailedItems: DetailedGradeItem[];
  materialDetails?: StudentMaterialDetail[];
  meetingDetails?: StudentMeetingDetail[];
}

export function StudentLearningBreakdownCard({
  classId,
  detailedItems,
  materialDetails = [],
  meetingDetails = [],
}: StudentLearningBreakdownCardProps) {
  return (
    <Card className="border border-border/80 bg-card/90 shadow-xs overflow-hidden">
      <CardHeader className="p-4 sm:p-5 border-b border-border/50">
        <div className="flex items-center gap-2">
          <BookOpen className="size-5 text-primary" />
          <CardTitle className="text-base sm:text-lg font-bold">
            Chi tiết hoạt động & Tiến độ học tập
          </CardTitle>
        </div>
        <CardDescription className="text-xs">
          Theo dõi đầy đủ bài tập, trắc nghiệm, thời lượng đọc học liệu và tham gia buổi họp trực
          tuyến
        </CardDescription>
      </CardHeader>

      <Tabs defaultValue="assessments" className="w-full">
        <div className="px-4 sm:px-5 pt-3 border-b border-border/50 bg-muted/20">
          <TabsList className="h-9">
            <TabsTrigger value="assessments" className="text-xs gap-1.5">
              <FileText className="size-3.5" />
              <span>Bài tập & Quiz ({detailedItems.length})</span>
            </TabsTrigger>
            <TabsTrigger value="materials" className="text-xs gap-1.5">
              <BookOpen className="size-3.5" />
              <span>Học liệu ({materialDetails.length})</span>
            </TabsTrigger>
            <TabsTrigger value="meetings" className="text-xs gap-1.5">
              <Video className="size-3.5" />
              <span>Buổi họp ({meetingDetails.length})</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Assessments */}
        <TabsContent value="assessments" className="m-0">
          <Table>
            <TableHeader className="bg-primary/5 dark:bg-primary/10 border-b border-primary/20">
              <TableRow className="text-xs font-bold uppercase tracking-wider">
                <TableHead className="py-3 px-3 text-center w-12">STT</TableHead>
                <TableHead className="py-3 px-4">Tên hoạt động</TableHead>
                <TableHead className="py-3 px-4 text-center">Phân loại</TableHead>
                <TableHead className="py-3 px-4 text-center">Điểm đạt</TableHead>
                <TableHead className="py-3 px-4 text-center">Trạng thái</TableHead>
                <TableHead className="py-3 px-4">Nhận xét</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detailedItems.map((item, idx) => (
                <TableRow key={item.id} className="border-b border-border/50 hover:bg-muted/30">
                  <TableCell className="py-3 px-3 text-center text-xs text-muted-foreground font-mono">
                    {idx + 1}
                  </TableCell>
                  <TableCell className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      {item.type === 'assignment' && (
                        <FileText className="size-4 text-blue-500 shrink-0" />
                      )}
                      {item.type === 'quiz' && (
                        <HelpCircle className="size-4 text-amber-500 shrink-0" />
                      )}
                      {item.type === 'attendance' && (
                        <Clock className="size-4 text-emerald-500 shrink-0" />
                      )}
                      <span className="font-medium text-sm">{item.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center">
                    <Badge variant="outline" className="text-xs">
                      {item.type === 'assignment'
                        ? 'Bài tập'
                        : item.type === 'quiz'
                          ? 'Trắc nghiệm'
                          : 'Chuyên cần'}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center font-medium text-sm">
                    {formatScore(item.earnedScore)}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-center">
                    {item.status === 'graded' ? (
                      <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs">
                        Đã chấm
                      </Badge>
                    ) : item.status === 'pending' ? (
                      <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs">
                        Chờ chấm
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">
                        Chưa nộp
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="py-3 px-4 text-xs text-muted-foreground">
                    {item.feedback || 'Chưa có nhận xét'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>

        {/* Tab 2: Learning Materials */}
        <TabsContent value="materials" className="m-0">
          {materialDetails.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              Lớp học chưa có học liệu nào.
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="text-xs font-bold uppercase tracking-wider">
                  <TableHead className="py-3 px-4">Học liệu</TableHead>
                  <TableHead className="py-3 px-4">Chủ đề</TableHead>
                  <TableHead className="py-3 px-4 w-48">Tiến độ</TableHead>
                  <TableHead className="py-3 px-4 text-center">Thời lượng đọc</TableHead>
                  <TableHead className="py-3 px-4 text-center w-28">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {materialDetails.map((mat) => (
                  <TableRow key={mat.materialId} className="hover:bg-muted/30">
                    <TableCell className="py-3 px-4 font-medium text-sm">{mat.title}</TableCell>
                    <TableCell className="py-3 px-4 text-xs text-muted-foreground">
                      {mat.topicTitle}
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${Math.min(100, Math.max(0, mat.progressPercent))}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-semibold w-10 text-right">
                          {mat.progressPercent}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 px-4 text-center text-xs font-mono text-muted-foreground">
                      {formatDurationClock(mat.timeSpentSeconds)}
                      {mat.requiredDurationSeconds
                        ? ` / ${formatDurationClock(mat.requiredDurationSeconds)}`
                        : ''}
                    </TableCell>
                    <TableCell className="py-3 px-4 text-center">
                      {classId && (
                        <Button
                          asChild
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs gap-1"
                        >
                          <Link href={`/classes/${classId}/materials/${mat.materialId}`}>
                            <span>Mở</span>
                            <ExternalLink className="size-3" />
                          </Link>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>

        {/* Tab 3: Graded Meetings */}
        <TabsContent value="meetings" className="m-0">
          {meetingDetails.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              Chưa có buổi họp trực tuyến tính điểm nào trong lớp.
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="text-xs font-bold uppercase tracking-wider">
                  <TableHead className="py-3 px-4">Buổi họp</TableHead>
                  <TableHead className="py-3 px-4">Thời gian bắt đầu</TableHead>
                  <TableHead className="py-3 px-4 text-center">Thời lượng tham gia</TableHead>
                  <TableHead className="py-3 px-4 w-44">Tỷ lệ chuyên cần</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {meetingDetails.map((meeting) => (
                  <TableRow key={meeting.meetingId} className="hover:bg-muted/30">
                    <TableCell className="py-3 px-4 font-medium text-sm">{meeting.title}</TableCell>
                    <TableCell className="py-3 px-4 text-xs text-muted-foreground">
                      {formatDateTimeVi(meeting.startTime)}
                    </TableCell>
                    <TableCell className="py-3 px-4 text-center text-xs font-mono">
                      {formatDurationClock(meeting.durationSeconds)} /{' '}
                      {formatDurationClock(meeting.expectedDurationSeconds)}
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(0, meeting.attendancePercent))}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs font-mono font-semibold w-10 text-right">
                          {meeting.attendancePercent}%
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  );
}
