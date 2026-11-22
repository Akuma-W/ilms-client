'use client';

import { ArrowRight, Check, Trophy, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { LiveQuestion, LiveQuestionEnded } from '@/types/quiz-live';

interface LiveChartResultProps {
  question: LiveQuestion;
  questionIndex: number;
  totalQuestions: number;
  result: LiveQuestionEnded;
  isMuted?: boolean;
  onToggleMute?: () => void;
  onNext: () => void;
  onShowLeaderboard: () => void;
  onEndGame?: () => void;
}

const OPTION_BAR_COLORS = [
  {
    bg: 'bg-rose-500',
    border: 'border-rose-400',
    shadow: 'shadow-rose-900/50',
    letter: 'A',
  },
  {
    bg: 'bg-blue-500',
    border: 'border-blue-400',
    shadow: 'shadow-blue-900/50',
    letter: 'B',
  },
  {
    bg: 'bg-amber-500',
    border: 'border-amber-400',
    shadow: 'shadow-amber-900/50',
    letter: 'C',
  },
  {
    bg: 'bg-emerald-500',
    border: 'border-emerald-400',
    shadow: 'shadow-emerald-900/50',
    letter: 'D',
  },
];

// Distribution bar chart view displaying answer spread and correct choice highlight
export function LiveChartResult({
  question,
  questionIndex,
  totalQuestions,
  result,
  isMuted,
  onToggleMute,
  onNext,
  onShowLeaderboard,
  onEndGame,
}: LiveChartResultProps) {
  const isLastQuestion = questionIndex + 1 >= totalQuestions;

  // Calculate total submissions across options
  const totalSubmissions = Object.values(result.distribution).reduce((sum, val) => sum + val, 0);
  const maxCount = Math.max(1, ...Object.values(result.distribution));

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 sm:p-8 relative select-none">
      {/* Cosmic background glow */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="flex items-center justify-between z-10">
        <div>
          <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold">
            Kết Quả Câu {questionIndex + 1}/{totalQuestions}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-white drop-shadow">
            {question.title || `Câu hỏi ${questionIndex + 1}`}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {onToggleMute && (
            <Button
              variant="outline"
              size="icon"
              onClick={onToggleMute}
              className="border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300"
              title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-red-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              )}
            </Button>
          )}

          <Button
            size="lg"
            onClick={onShowLeaderboard}
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-lg shadow-purple-900/40"
          >
            <Trophy className="h-5 w-5 mr-2 text-amber-300" />
            Xem Bảng Xếp Hạng
          </Button>

          {isLastQuestion ? (
            <Button
              size="lg"
              onClick={onEndGame || onNext}
              className="bg-linear-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-xl shadow-lg shadow-amber-900/40"
            >
              <Trophy className="h-5 w-5 mr-2" />
              Xem Bục Vinh Quang
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={onNext}
              className="bg-linear-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold rounded-xl shadow-lg"
            >
              Câu tiếp theo
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          )}
        </div>
      </header>

      {/* Interactive Bar Chart Stage */}
      <main className="my-auto py-8 flex flex-col items-center justify-center z-10 max-w-4xl mx-auto w-full">
        {/* Question Content Display */}
        <p className="text-center text-lg sm:text-xl font-bold text-slate-200 mb-8 max-w-2xl">
          {question.content}
        </p>

        {/* Dynamic Column Chart */}
        <div className="flex items-end justify-center gap-4 sm:gap-8 h-64 sm:h-80 w-full px-4 border-b border-slate-800 pb-4">
          {question.options.map((opt, idx) => {
            const count = result.distribution[opt.id] || 0;
            const percentage =
              totalSubmissions > 0 ? Math.round((count / totalSubmissions) * 100) : 0;
            const barHeightPct = Math.max(10, Math.round((count / maxCount) * 100));
            const isCorrect = result.correctOptionIds.includes(opt.id);
            const color = OPTION_BAR_COLORS[idx % OPTION_BAR_COLORS.length];

            return (
              <div
                key={opt.id}
                className="flex-1 flex flex-col items-center h-full justify-end max-w-30"
              >
                {/* Count and Percentage label on top of bar */}
                <div className="flex flex-col items-center mb-2 animate-in fade-in duration-500">
                  <span className="text-lg sm:text-xl font-black text-white font-mono">
                    {count}
                  </span>
                  <span className="text-[11px] text-slate-400 font-semibold">{percentage}%</span>
                </div>

                {/* Animated Column Bar */}
                <div
                  className={`w-full rounded-t-2xl sm:rounded-t-3xl transition-all duration-1000 ease-out flex flex-col items-center justify-start pt-3 shadow-lg ${
                    color.bg
                  } ${color.shadow} ${
                    isCorrect
                      ? 'ring-4 ring-emerald-400 ring-offset-2 ring-offset-slate-950'
                      : 'opacity-70'
                  }`}
                  style={{ height: `${barHeightPct}%` }}
                >
                  {isCorrect && (
                    <div className="h-6 w-6 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center font-bold shadow-md animate-bounce">
                      <Check className="h-4 w-4 stroke-3" />
                    </div>
                  )}
                </div>

                {/* Option Letter Label under bottom line */}
                <div className="mt-3 flex flex-col items-center">
                  <div
                    className={`h-8 w-8 rounded-xl flex items-center justify-center font-bold text-sm text-white ${color.bg}`}
                  >
                    {color.letter}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional Explanation Reveal */}
        {result.explanation && (
          <Card className="mt-8 p-4 sm:p-6 bg-slate-900/80 border-slate-800 rounded-2xl w-full max-w-2xl text-center backdrop-blur animate-in fade-in">
            <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block mb-1">
              Giải thích đáp án:
            </span>
            <p className="text-sm text-slate-300 leading-relaxed">{result.explanation}</p>
          </Card>
        )}
      </main>

      {/* Footer information */}
      <footer className="text-center text-xs text-slate-500 z-10 pb-2">
        Tổng số câu trả lời ghi nhận: {totalSubmissions} thí sinh
      </footer>
    </div>
  );
}
