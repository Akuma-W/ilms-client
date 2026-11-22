import Link from 'next/link';
import useSWR from 'swr';
import {
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Loader2,
  Play,
  Radio,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { quizLiveService } from '../services/quiz-live.service';
import type { QuizAttempt } from '@/types/quiz';

interface ClassStudentQuizActionCardProps {
  hasSubmitted: boolean;
  latestAttempt?: Pick<QuizAttempt, 'id' | 'score' | 'startedAt' | 'submittedAt'> | null;
  totalPoints: number;
  classId: string;
  publicationId: string;
  isOpen: boolean;
  isArchived: boolean;
  isClosed: boolean;
  isLive?: boolean;
  timeLimit?: number;
}

// Student action card displaying submission status or start exam button
export function ClassStudentQuizActionCard({
  hasSubmitted,
  latestAttempt,
  totalPoints,
  classId,
  publicationId,
  isOpen,
  isArchived,
  isClosed,
  isLive = false,
  timeLimit = 15,
}: ClassStudentQuizActionCardProps) {
  const { data: activeRoom } = useSWR(
    isLive ? ['active-live-room', publicationId] : null,
    () => quizLiveService.getActiveRoom(publicationId),
    {
      refreshInterval: 3000,
    },
  );

  // If this publication is delivered as a real-time Live quiz
  if (isLive) {
    const isRoomActive = !!activeRoom?.hasActiveRoom && !!activeRoom.pin;
    return (
      <div className="p-8 text-center rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm shadow-xs mx-auto space-y-5 max-w-2xl">
        <div className="w-14 h-14 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center mx-auto">
          <Radio className="w-7 h-7 animate-pulse" />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400">
              Đấu trường trực tiếp (Live)
            </span>
          </div>
          <h3 className="text-xl font-bold text-foreground">Trận đấu trắc nghiệm trực tiếp</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Đề thi này được tổ chức theo hình thức thi đấu trực tiếp. Giảng viên sẽ điều khiển câu
            hỏi trên lớp và sinh viên tham gia tranh tài theo thời gian thực.
          </p>
        </div>

        {isRoomActive ? (
          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 max-w-sm mx-auto">
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                Phòng thi đang mở!
              </p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-xs text-muted-foreground">Mã PIN:</span>
                <span className="text-2xl font-black tracking-widest text-foreground font-mono">
                  {activeRoom?.pin}
                </span>
              </div>
            </div>

            <Button
              asChild
              size="lg"
              className="text-sm font-semibold rounded-xl bg-linear-to-r from-amber-500 via-rose-600 to-indigo-600 hover:opacity-95 text-white shadow-md px-8"
            >
              <Link
                href={`/live/${activeRoom?.pin}?classId=${classId}&publicationId=${publicationId}`}
              >
                <Zap className="w-4 h-4 mr-2" /> Tham gia thi Live ngay
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/60 bg-muted/40 text-xs text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-500" />
              <span>Đang chờ giảng viên mở phòng thi đấu...</span>
            </div>
            <div>
              <Button asChild variant="outline" size="sm" className="text-xs">
                <Link href="/live">Vào bằng mã PIN thủ công</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="p-8 text-center rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm shadow-xs mx-auto space-y-5 max-w-2xl">
      {hasSubmitted ? (
        <>
          <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-foreground">Bạn đã nộp bài thi này</h3>
            <p className="text-xs text-muted-foreground">
              Điểm số đạt được:{' '}
              <strong className="text-emerald-500 text-base">
                {latestAttempt?.score !== null && latestAttempt?.score !== undefined
                  ? `${latestAttempt.score}/${totalPoints} đ`
                  : 'Đang xử lý'}
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {latestAttempt?.id && (
              <Button
                asChild
                size="default"
                className="bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5"
              >
                <Link
                  href={`/classes/${classId}/quizzes/${publicationId}/attempts/${latestAttempt.id}`}
                >
                  <ExternalLink className="w-4 h-4 mr-1.5" />
                  <span>Xem lại bài làm chi tiết</span>
                </Link>
              </Button>
            )}
            {isOpen && !isArchived && (
              <Button asChild variant="outline" size="default" className="gap-1.5">
                <Link href={`/classes/${classId}/quizzes/${publicationId}/take`}>
                  <RotateCcw className="w-4 h-4 mr-1.5" />
                  <span>Làm lại bài thi</span>
                </Link>
              </Button>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="w-14 h-14 rounded-full bg-rose-500/15 text-rose-500 flex items-center justify-center mx-auto">
            <HelpCircle className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-foreground">Sẵn sàng làm bài kiểm tra</h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Đề thi gồm các câu hỏi trắc nghiệm khách quan với thời lượng {timeLimit} phút. Hệ
              thống sẽ tự động tính giờ và thu bài khi hết thời gian.
            </p>
          </div>
          {isArchived ? (
            <p className="text-xs text-amber-500 font-semibold">
              Lớp học đã được lưu trữ, đợt thi đã đóng.
            </p>
          ) : isOpen ? (
            <Button
              asChild
              size="lg"
              className="text-sm font-semibold rounded-xl bg-linear-to-r from-rose-600 to-indigo-600 hover:from-rose-700 hover:to-indigo-700 text-white shadow-md px-8"
            >
              <Link href={`/classes/${classId}/quizzes/${publicationId}/take`}>
                <Play className="w-4 h-4 mr-2 fill-white" /> Bắt đầu làm bài thi ngay
              </Link>
            </Button>
          ) : isClosed ? (
            <p className="text-xs text-rose-500 font-semibold">
              Đợt thi này đã kết thúc, bạn không thể nộp bài.
            </p>
          ) : (
            <p className="text-xs text-sky-500 font-semibold">
              Đợt thi chưa mở, vui lòng quay lại sau.
            </p>
          )}
        </>
      )}
    </div>
  );
}
