'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Play,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { quizAttemptsService } from '@/features/quizzes/services/quiz-attempts.service';
import { quizLiveService } from '@/features/quizzes/services/quiz-live.service';
import { gradeCalculationsService } from '@/features/grades/services/grade-calculations.service';
import {
  exportClassQuizCsv,
  formatQuizDateTime,
  getReviewModeLabel,
  mapQuizPublicationToClassItem,
} from '@/features/quizzes/utils/quiz.utils';
import { ClassQuizStatsKpi } from '@/features/quizzes/components/stats/class-quiz-stats-kpi';
import { ClassQuizScoreChart } from '@/features/quizzes/components/stats/class-quiz-score-chart';
import { ClassQuizStudentsTable } from '@/features/quizzes/components/stats/class-quiz-students-table';
import { EditPublicationModal } from '@/features/quizzes/components/edit-publication-modal';
import { ClassStudentAttemptHistory } from '@/features/quizzes/components/class-student-attempt-history';
import { ClassStudentQuizActionCard } from '@/features/quizzes/components/class-student-quiz-action-card';
import type { QuizAttempt, QuizClassStats, QuizPublication } from '@/types/quiz';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';

interface ClassQuizPublicationClientProps {
  classId: string;
  publicationId: string;
  publication: QuizPublication;
  isTeacher: boolean;
  isArchived?: boolean;
}

// Client container managing publication analytics, student attempts, and live quiz initiation
export function ClassQuizPublicationClient({
  classId,
  publicationId,
  publication,
  isTeacher,
  isArchived = false,
}: ClassQuizPublicationClientProps) {
  const router = useRouter();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isCreatingLive, setIsCreatingLive] = useState(false);

  const { user: currentUser } = useCurrentUser();
  const roleCanEdit = isTeacher || currentUser?.role === 'admin';

  const { data: stats, isLoading: isLoadingStats } = useSWR<QuizClassStats>(
    isTeacher ? ['class-quiz-stats', publicationId] : null,
    () => quizAttemptsService.getClassQuizStats(publicationId),
  );

  const { data: userAttempts = [] } = useSWR<QuizAttempt[]>(
    !roleCanEdit && publication.quizId
      ? ['class-student-quiz-attempts', publication.quizId, publicationId]
      : null,
    () => quizAttemptsService.getUserAttempts(publication.quizId, publicationId),
  );

  const totalPoints = publication.quiz?.totalPoints || 10;
  const now = new Date();
  const openTime = publication.openAt ? new Date(publication.openAt).getTime() : null;
  const closeTime = publication.closeAt ? new Date(publication.closeAt).getTime() : null;
  const isUpcoming = openTime ? now.getTime() < openTime : false;
  const isClosed = closeTime ? now.getTime() > closeTime : false;
  const isOpen = !isUpcoming && !isClosed;

  const latestAttempt = publication.latestUserAttempt;
  const hasSubmitted = !!latestAttempt?.submittedAt;
  const quizClassItem = mapQuizPublicationToClassItem(publication, classId);

  // Export CSV of classroom students scores
  const handleExportCSV = () => {
    if (!stats?.students?.length) {
      toast.info('Chưa có dữ liệu học sinh để xuất file');
      return;
    }
    exportClassQuizCsv(stats.students, publication.quiz?.title, classId);
    toast.success('Đã tải xuống bảng điểm CSV của lớp!');
  };

  // Synchronize scores into classroom gradebook
  const handleSyncGrades = async () => {
    try {
      setIsSyncing(true);
      const res = await gradeCalculationsService.syncGrades(classId);
      toast.success('Đã đồng bộ điểm thi vào sổ điểm thành công!', {
        description: res.message,
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Lỗi khi đồng bộ điểm');
    } finally {
      setIsSyncing(false);
    }
  };

  // Launch real-time Cosmic Arena live game room
  const handleStartLiveQuiz = async () => {
    try {
      setIsCreatingLive(true);
      const room = await quizLiveService.createRoom({ publicationId });
      toast.success('Đã tạo phòng đấu trực tiếp!', {
        description: `Mã PIN: ${room.pin}`,
      });
      router.push(`/live/host/${room.pin}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Không thể khởi tạo phòng thi Live');
    } finally {
      setIsCreatingLive(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-12">
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-border/50">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-xs h-8 px-2 text-muted-foreground w-fit"
        >
          <Link href={`/classes/${classId}/quizzes`}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            <span>Trở về danh sách bài thi lớp</span>
          </Link>
        </Button>

        <div className="flex items-center gap-2 flex-wrap">
          {isOpen && (
            <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-xs gap-1">
              <Play className="w-3 h-3 fill-emerald-600" />
              Đang mở thi
            </Badge>
          )}
          {isUpcoming && (
            <Badge
              variant="outline"
              className="bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30 text-xs gap-1"
            >
              <Clock className="w-3 h-3" />
              Sắp diễn ra
            </Badge>
          )}
          {isClosed && (
            <Badge variant="outline" className="bg-muted text-muted-foreground text-xs">
              Đã kết thúc
            </Badge>
          )}
          {publication.quizId && (
            <Button asChild variant="outline" size="sm" className="text-xs h-8 gap-1.5">
              <Link href={`/quizzes/${publication.quizId}`}>
                <ExternalLink className="w-3.5 h-3.5 text-indigo-500" />
                <span>Xem chi tiết đề</span>
              </Link>
            </Button>
          )}
          {roleCanEdit && (
            <>
              {publication.isLive && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleStartLiveQuiz}
                  disabled={isCreatingLive}
                  className="text-xs h-8 gap-1.5 bg-linear-to-r from-amber-500 via-rose-600 to-indigo-600 hover:opacity-95 text-white font-semibold shadow-xs"
                  title="Khởi tạo hoặc mở lại phòng đấu trực tiếp Live Arena cho bài thi này"
                >
                  <Zap className={`w-3.5 h-3.5 ${isCreatingLive ? 'animate-pulse' : ''}`} />
                  <span>
                    {isCreatingLive
                      ? 'Đang tạo phòng...'
                      : (stats?.students?.length ?? 0) > 0
                        ? 'Mở đợt thi Live mới'
                        : 'Bắt đầu thi Live'}
                  </span>
                </Button>
              )}
              {!isArchived && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditModalOpen(true)}
                  className="text-xs h-8 gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Chỉnh sửa đợt thi</span>
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleSyncGrades}
                disabled={isSyncing}
                className="text-xs h-8 gap-1.5 border-blue-500/30 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10"
                title="Đồng bộ điểm thi cao nhất của sinh viên vào sổ điểm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Đồng bộ sổ điểm</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                className="text-xs h-8 gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Xuất CSV</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Main Header Card */}
      <div className="p-6 rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-sm bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center gap-1">
                {publication.isLive ? (
                  <>
                    <Zap className="w-3 h-3 text-rose-500" />
                    <span>Đấu trường trực tiếp (Live)</span>
                  </>
                ) : (
                  <span>Bài trắc nghiệm lớp học</span>
                )}
              </span>
              {publication.topic && (
                <span className="text-xs font-medium px-2 py-0.5 rounded-sm bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                  {publication.topic.title}
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground truncate">
              {publication.quiz?.title || 'Đề thi trắc nghiệm'}
            </h1>
            {publication.quiz?.description && (
              <p className="text-xs text-muted-foreground max-w-3xl">
                {publication.quiz.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-3 py-1.5 rounded-lg border border-border/60 bg-muted/30 text-right">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                Thời lượng
              </p>
              <p className="text-sm font-bold text-foreground flex items-center justify-end gap-1">
                <Clock className="w-3.5 h-3.5 text-rose-500" />
                {publication.quiz?.timeLimit || 15} phút
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-lg border border-border/60 bg-muted/30 text-right">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                Thang điểm
              </p>
              <p className="text-sm font-bold text-emerald-500">{totalPoints} đ</p>
            </div>
          </div>
        </div>

        {/* Schedule & Review Mode Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-muted-foreground pt-3 border-t border-border/40">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span>
              Thời gian: <strong>{formatQuizDateTime(publication.openAt)}</strong> —{' '}
              <strong>{formatQuizDateTime(publication.closeAt)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-indigo-500 font-medium">
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>{getReviewModeLabel(publication.reviewMode)}</span>
          </div>
        </div>
      </div>

      {/* Teacher View: Full Class Performance Analytics */}
      {roleCanEdit ? (
        <div className="space-y-6">
          <ClassQuizStatsKpi stats={stats} totalPoints={totalPoints} />
          <ClassQuizScoreChart attempts={stats?.students || []} totalPoints={totalPoints} />
          <ClassQuizStudentsTable
            students={stats?.students || []}
            classId={classId}
            publicationId={publicationId}
            totalPoints={totalPoints}
            isLoading={isLoadingStats}
          />
        </div>
      ) : (
        /* Student View: Action card and Personal attempt history */
        <div className="space-y-6">
          <ClassStudentQuizActionCard
            hasSubmitted={hasSubmitted}
            latestAttempt={latestAttempt}
            totalPoints={totalPoints}
            classId={classId}
            publicationId={publicationId}
            isOpen={isOpen}
            isArchived={isArchived}
            isClosed={isClosed}
            isLive={publication.isLive}
            timeLimit={publication.quiz?.timeLimit}
          />

          <ClassStudentAttemptHistory
            userAttempts={userAttempts}
            totalPoints={totalPoints}
            classId={classId}
            publicationId={publicationId}
          />
        </div>
      )}

      {/* Teacher Edit Publication Modal */}
      {quizClassItem && (
        <EditPublicationModal
          isOpen={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          quizItem={quizClassItem}
          onSuccess={() => window.location.reload()}
        />
      )}
    </div>
  );
}
