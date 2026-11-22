'use client';

import { ArrowRight, Flame, Medal, Trophy, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { LiveLeaderboardEntry } from '@/types/quiz-live';

interface LiveLeaderboardProps {
  leaderboard: LiveLeaderboardEntry[];
  isHost: boolean;
  questionIndex: number;
  totalQuestions: number;
  isMuted?: boolean;
  onToggleMute?: () => void;
  onNextQuestion?: () => void;
  onEndGame?: () => void;
}

const RANK_BADGES: Record<number, { bg: string; text: string }> = {
  1: { bg: 'bg-amber-400 text-slate-950 font-black', text: '1' },
  2: { bg: 'bg-slate-300 text-slate-950 font-black', text: '2' },
  3: { bg: 'bg-amber-700 text-white font-black', text: '3' },
};

// Animated Top 5 leaderboard reveal showing scores, rankings and hot streaks
export function LiveLeaderboard({
  leaderboard,
  isHost,
  questionIndex,
  totalQuestions,
  isMuted,
  onToggleMute,
  onNextQuestion,
  onEndGame,
}: LiveLeaderboardProps) {
  const isLastQuestion = questionIndex + 1 >= totalQuestions;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 sm:p-8 relative select-none">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="flex items-center justify-between z-10 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-linear-to-tr from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-900/40">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold">
              Bảng Vinh Danh
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-white drop-shadow">Top Bứt Phá</h1>
          </div>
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

          {isHost &&
            (isLastQuestion && onEndGame ? (
              <Button
                size="lg"
                onClick={onEndGame}
                className="bg-linear-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-xl shadow-lg shadow-amber-900/40"
              >
                <Trophy className="h-5 w-5 mr-2" />
                Xem Bục Vinh Quang
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            ) : onNextQuestion ? (
              <Button
                size="lg"
                onClick={onNextQuestion}
                className="bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-xl shadow-lg"
              >
                Câu tiếp theo
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            ) : null)}
        </div>
      </header>

      {/* Leaderboard List */}
      <main className="my-auto py-4 flex flex-col items-center justify-center z-10 w-full max-w-2xl mx-auto">
        <Card className="w-full bg-slate-900/90 border-slate-800 p-6 rounded-3xl shadow-2xl backdrop-blur flex flex-col gap-3">
          {leaderboard.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">Đang tổng hợp điểm số...</div>
          ) : (
            leaderboard.map((player) => {
              const rankBadge = RANK_BADGES[player.rank] || {
                bg: 'bg-slate-800 text-slate-400 font-bold',
                text: String(player.rank),
              };

              return (
                <div
                  key={player.id}
                  className="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 hover:border-purple-500/40 transition-all duration-200"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Rank Circle */}
                    <div
                      className={`h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center text-sm shadow-md shrink-0 ${rankBadge.bg}`}
                    >
                      {player.rank <= 3 ? <Medal className="h-5 w-5" /> : rankBadge.text}
                    </div>

                    {/* Avatar */}
                    <Avatar className="h-9 w-9 ring-2 ring-purple-500/30 shrink-0">
                      <AvatarImage src={player.avatarUrl || ''} alt={player.fullName} />
                      <AvatarFallback className="bg-purple-900 text-purple-200 text-xs font-bold">
                        {player.fullName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    {/* Name & Streak */}
                    <div className="min-w-0">
                      <h4 className="text-sm sm:text-base font-bold text-white truncate max-w-37.5 sm:max-w-xs">
                        {player.fullName}
                      </h4>
                      {player.streak > 1 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400">
                          <Flame className="h-3 w-3 fill-amber-400 text-amber-500" />
                          Chuỗi {player.streak}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right shrink-0 pl-3">
                    <span className="font-mono text-base sm:text-xl font-extrabold text-purple-300">
                      {player.score.toLocaleString()}
                    </span>
                    <span className="text-[11px] text-slate-500 block font-medium">điểm</span>
                  </div>
                </div>
              );
            })
          )}
        </Card>
      </main>

      {/* Footer */}
      <footer className="z-10 text-center text-xs text-slate-500 pb-2">
        {isHost
          ? 'Nhấn Câu tiếp theo khi lớp đã sẵn sàng'
          : 'Hãy nhìn lên màn hình giảng viên để theo dõi vị trí của mình'}
      </footer>
    </div>
  );
}
