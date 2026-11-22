'use client';

import { useEffect, useState } from 'react';
import { Clock, Eye, Users, Volume2, VolumeX, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { LiveQuestion } from '@/types/quiz-live';

const OPTION_COLORS = [
  {
    bg: 'bg-red-500/15 hover:bg-red-500/25',
    border: 'border-red-500/40 hover:border-red-500/70',
    text: 'text-red-400',
    letter: 'A',
  },
  {
    bg: 'bg-blue-500/15 hover:bg-blue-500/25',
    border: 'border-blue-500/40 hover:border-blue-500/70',
    text: 'text-blue-400',
    letter: 'B',
  },
  {
    bg: 'bg-amber-500/15 hover:bg-amber-500/25',
    border: 'border-amber-500/40 hover:border-amber-500/70',
    text: 'text-amber-400',
    letter: 'C',
  },
  {
    bg: 'bg-emerald-500/15 hover:bg-emerald-500/25',
    border: 'border-emerald-500/40 hover:border-emerald-500/70',
    text: 'text-emerald-400',
    letter: 'D',
  },
];

interface LiveHostArenaProps {
  question: LiveQuestion;
  questionIndex: number;
  totalQuestions: number;
  answeredCount: number;
  totalPlayers: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onLockQuestion: () => void;
  onEndGame: () => void;
}

// Active question arena view projected on host teacher screen with direct answer reveal trigger
export function LiveHostArena({
  question,
  questionIndex,
  totalQuestions,
  answeredCount,
  totalPlayers,
  isMuted,
  onToggleMute,
  onLockQuestion,
  onEndGame,
}: LiveHostArenaProps) {
  const [timeLeft, setTimeLeft] = useState(question.timeLimitSeconds);

  // Synchronized countdown timer auto-finalizing question when time expires
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onLockQuestion();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onLockQuestion]);

  const timerRatio = Math.max(0, timeLeft / question.timeLimitSeconds);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 sm:p-8 relative select-none">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header bar */}
      <header className="flex items-center justify-between z-10 pb-4 border-b border-slate-900">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-900/60 border border-purple-500/40 text-purple-300">
            Câu {questionIndex + 1}/{totalQuestions}
          </span>
          <span className="text-sm text-slate-400 font-medium">Điểm: {question.points}đ</span>
        </div>

        <div className="flex items-center gap-3">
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

          <Button
            variant="outline"
            onClick={onEndGame}
            className="border-red-500/40 bg-red-950/30 text-red-300 hover:bg-red-900/50 font-semibold"
          >
            <XCircle className="h-4 w-4 mr-2" />
            Kết thúc thi
          </Button>
        </div>
      </header>

      {/* Main question prompt section */}
      <main className="my-auto py-6 flex flex-col items-center justify-center z-10 max-w-4xl mx-auto w-full">
        {/* Countdown Timer Dial */}
        <div className="relative flex items-center justify-center h-28 w-28 mb-6">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              className="text-slate-800 stroke-current"
              strokeWidth="8"
              cx="50"
              cy="50"
              r="40"
              fill="transparent"
            />
            <circle
              className={`transition-all duration-1000 ease-linear stroke-current ${
                timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-purple-500'
              }`}
              strokeWidth="8"
              strokeDasharray={251.2}
              strokeDashoffset={251.2 * (1 - timerRatio)}
              strokeLinecap="round"
              cx="50"
              cy="50"
              r="40"
              fill="transparent"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span
              className={`text-3xl font-black font-mono ${
                timeLeft <= 5 ? 'text-red-400' : 'text-white'
              }`}
            >
              {timeLeft}
            </span>
          </div>
        </div>

        {/* Large Question Content Card */}
        <Card className="w-full p-8 sm:p-10 bg-slate-900/90 border-slate-800 backdrop-blur-md rounded-3xl shadow-2xl text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-relaxed">
            {question.content}
          </h2>
        </Card>

        {/* Answer Options Grid - Clickable by teacher to immediately reveal and finalize */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-6">
          {question.options.map((opt, idx) => {
            const color = OPTION_COLORS[idx % OPTION_COLORS.length];
            return (
              <button
                key={opt.id}
                type="button"
                onClick={onLockQuestion}
                title="Bấm vào để hiện đáp án ngay"
                className={`flex items-center gap-4 p-5 rounded-2xl border-2 ${color.bg} ${color.border} backdrop-blur-sm text-left transition-all cursor-pointer hover:scale-[1.01] active:scale-99 shadow-md`}
              >
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center font-black text-lg bg-slate-950/60 ${color.text} shrink-0`}
                >
                  {color.letter}
                </div>
                <span className="text-base sm:text-lg font-bold text-slate-100 flex-1">
                  {opt.content}
                </span>
              </button>
            );
          })}
        </div>
      </main>

      {/* Bottom control bar with prominently centered Reveal Answer action */}
      <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 z-10 pt-4 border-t border-slate-900">
        <div className="flex items-center gap-4 text-slate-400 text-sm">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-purple-400" />
            <span>
              Đã nộp:{' '}
              <strong className="text-white text-base">
                {answeredCount}/{totalPlayers}
              </strong>{' '}
              thí sinh
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-400" />
            <span>
              Thời gian: <strong className="text-white">{question.timeLimitSeconds}s</strong>
            </span>
          </div>
        </div>

        {/* Prominent Reveal Answer Button */}
        <Button
          size="lg"
          onClick={onLockQuestion}
          className="h-11 px-6 font-bold text-sm bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl shadow-lg transition-all"
        >
          <Eye className="h-4 w-4 mr-2" />
          Hiện đáp án &amp; Chốt câu
        </Button>
      </footer>
    </div>
  );
}
