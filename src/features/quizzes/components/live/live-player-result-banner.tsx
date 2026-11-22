'use client';

import { Check, CheckCircle2, Flame, X } from 'lucide-react';
import type { LiveAnswerAck, LiveQuestion, LiveQuestionEnded } from '@/types/quiz-live';

interface LivePlayerResultBannerProps {
  questionResult: LiveQuestionEnded | null;
  isLocked: boolean;
  isCorrect: boolean;
  pointsEarned: number;
  answerResult: LiveAnswerAck | null;
  selectedOptionIds: string[];
  question: LiveQuestion;
}

// Result feedback banner displaying correct/wrong feedback or lock wait indicator
export function LivePlayerResultBanner({
  questionResult,
  isLocked,
  isCorrect,
  pointsEarned,
  answerResult,
  selectedOptionIds,
  question,
}: LivePlayerResultBannerProps) {
  if (!questionResult) {
    if (!isLocked) return null;
    return (
      <div className="mb-4 p-3.5 rounded-2xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-center gap-2.5 text-purple-200 text-sm font-medium animate-pulse">
        <CheckCircle2 className="h-5 w-5 text-purple-400 shrink-0" />
        <span>Đã chốt đáp án! Hãy chờ giảng viên mở kết quả...</span>
      </div>
    );
  }

  return (
    <div className="mb-4 p-4 rounded-2xl border text-center shadow-xl backdrop-blur animate-in fade-in zoom-in-95 bg-slate-900/95 border-slate-800">
      {isCorrect ? (
        <div className="flex flex-col items-center">
          <div className="h-12 w-12 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 mb-2 animate-bounce">
            <Check className="h-7 w-7 stroke-3" />
          </div>
          <h3 className="text-xl font-extrabold text-emerald-400">CHÍNH XÁC!</h3>
          <p className="text-sm font-semibold text-slate-200 mt-1">
            +{pointsEarned.toLocaleString()} điểm
          </p>
          {(answerResult?.streak ?? 0) > 1 && (
            <div className="mt-2 inline-flex items-center gap-1 px-3 py-0.5 bg-amber-500/20 border border-amber-500/40 rounded-full text-xs font-bold text-amber-300">
              <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-500 animate-pulse" />
              Chuỗi {answerResult?.streak} câu đúng!
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <div className="h-12 w-12 rounded-full bg-rose-500/20 border-2 border-rose-400 flex items-center justify-center text-rose-400 mb-2">
            <X className="h-7 w-7 stroke-3" />
          </div>
          <h3 className="text-xl font-extrabold text-rose-400">CHƯA CHÍNH XÁC</h3>

          <div className="mt-3 w-full max-w-md bg-slate-950/60 rounded-xl p-3 border border-slate-800/80 text-xs space-y-2 text-left">
            <div className="flex items-start gap-2">
              <span className="font-bold text-slate-400 shrink-0">Bạn đã chọn:</span>
              <span className="text-rose-300 font-semibold truncate">
                {selectedOptionIds.length > 0
                  ? question.options
                      .filter((opt) => selectedOptionIds.includes(opt.id))
                      .map((opt) => opt.content)
                      .join(', ')
                  : 'Chưa kịp chốt đáp án'}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-bold text-slate-400 shrink-0">Đáp án đúng:</span>
              <span className="text-emerald-300 font-semibold truncate">
                {question.options
                  .filter((opt) => questionResult.correctOptionIds.includes(opt.id))
                  .map((opt) => opt.content)
                  .join(', ') || 'Không có'}
              </span>
            </div>
          </div>

          {questionResult.explanation && (
            <p className="text-xs text-amber-300/90 mt-2.5 max-w-md italic bg-amber-950/20 px-3 py-1.5 rounded-lg border border-amber-500/20">
              {questionResult.explanation}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
