'use client';

import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Crown, Database, Flame, Home, Medal, Sparkles, Trophy, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { LiveLeaderboardEntry, LivePlayer } from '@/types/quiz-live';
import { LiveSyncGradeDialog } from './live-sync-grade-dialog';

interface LivePodiumProps {
  pin: string;
  podium: LiveLeaderboardEntry[];
  players?: LivePlayer[];
  totalParticipants: number;
  isHost: boolean;
  classId?: string;
  onExit: () => void;
}

// 3-Tier podium celebration screen with full participant leaderboard and gradebook sync
export function LivePodium({
  pin,
  podium,
  players = [],
  totalParticipants,
  isHost,
  classId,
  onExit,
}: LivePodiumProps) {
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  // Trigger cosmic confetti fireworks on mount
  useEffect(() => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#a855f7', '#ec4899', '#f59e0b', '#3b82f6'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#a855f7', '#ec4899', '#f59e0b', '#3b82f6'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  const top1 = podium[0];
  const top2 = podium[1];
  const top3 = podium[2];

  // Prepare full sorted leaderboard table from players or podium
  const fullList =
    players.length > 0
      ? [...players].sort((a, b) => b.score - a.score)
      : podium.map((p) => ({
          userId: p.id,
          fullName: p.fullName,
          avatarUrl: p.avatarUrl,
          score: p.score,
          streak: p.streak,
          isOnline: true,
        }));

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-4 sm:p-8 relative select-none">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-150 h-150 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="flex items-center justify-between z-10 pb-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-linear-to-tr from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-900/40">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Tổng Kết Trận Đấu
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-white drop-shadow">
              Bục Vinh Quang (Podium)
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isHost && (
            <Button
              onClick={() => setIsSyncModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-950/40"
            >
              <Database className="h-4 w-4 mr-2" />
              Đồng bộ Sổ Điểm
            </Button>
          )}

          <Button
            variant="outline"
            onClick={onExit}
            className="border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl"
          >
            <Home className="h-4 w-4 mr-2" />
            Rời phòng
          </Button>
        </div>
      </header>

      {/* 3-Tier Podium Pedestals */}
      <div className="my-auto py-6 flex items-end justify-center gap-3 sm:gap-6 z-10 max-w-3xl mx-auto w-full px-2">
        {/* 2nd Place (Left) */}
        {top2 && (
          <div className="flex-1 flex flex-col items-center animate-in slide-in-from-bottom duration-700">
            <Avatar className="h-14 w-14 sm:h-20 sm:w-20 ring-4 ring-slate-300 shadow-xl mb-3">
              <AvatarImage src={top2.avatarUrl || ''} alt={top2.fullName} />
              <AvatarFallback className="bg-slate-800 text-slate-200 font-bold text-lg">
                {top2.fullName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm sm:text-base font-bold text-white text-center truncate max-w-25 sm:max-w-35">
              {top2.fullName}
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-purple-300 font-mono mb-2">
              {top2.score.toLocaleString()} đ
            </span>
            <Card className="w-full h-36 sm:h-44 bg-linear-to-t from-slate-900 to-slate-800 border-slate-700 rounded-t-3xl flex flex-col items-center justify-center shadow-2xl">
              <Medal className="h-7 w-7 text-slate-300 mb-1" />
              <span className="text-3xl sm:text-4xl font-black text-slate-300">2</span>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                Á Quân
              </span>
            </Card>
          </div>
        )}

        {/* 1st Place (Center - Highest) */}
        {top1 && (
          <div className="flex-1 flex flex-col items-center animate-in slide-in-from-bottom duration-1000 -mt-6">
            <Crown className="h-8 w-8 text-amber-400 mb-1 animate-bounce" />
            <Avatar className="h-18 w-18 sm:h-24 sm:w-24 ring-4 ring-amber-400 shadow-2xl shadow-amber-500/50 mb-3">
              <AvatarImage src={top1.avatarUrl || ''} alt={top1.fullName} />
              <AvatarFallback className="bg-amber-950 text-amber-200 font-black text-2xl">
                {top1.fullName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-base sm:text-lg font-black text-amber-300 text-center truncate max-w-30 sm:max-w-45">
              {top1.fullName}
            </span>
            <span className="text-sm sm:text-base font-extrabold text-amber-400 font-mono mb-2">
              {top1.score.toLocaleString()} đ
            </span>
            <Card className="w-full h-48 sm:h-56 bg-linear-to-t from-amber-950/80 via-amber-900/50 to-amber-700/60 border-amber-500/60 rounded-t-3xl flex flex-col items-center justify-center shadow-2xl shadow-amber-950/60 ring-2 ring-amber-400/40">
              <Award className="h-9 w-9 text-amber-300 mb-1" />
              <span className="text-4xl sm:text-5xl font-black text-amber-300">1</span>
              <span className="text-xs uppercase tracking-widest text-amber-200 font-extrabold">
                QUÁN QUÂN
              </span>
            </Card>
          </div>
        )}

        {/* 3rd Place (Right) */}
        {top3 && (
          <div className="flex-1 flex flex-col items-center animate-in slide-in-from-bottom duration-500">
            <Avatar className="h-12 w-12 sm:h-16 sm:w-16 ring-4 ring-amber-700 shadow-xl mb-3">
              <AvatarImage src={top3.avatarUrl || ''} alt={top3.fullName} />
              <AvatarFallback className="bg-amber-950 text-amber-400 font-bold text-base">
                {top3.fullName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs sm:text-sm font-bold text-white text-center truncate max-w-22.5 sm:max-w-32.5">
              {top3.fullName}
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-purple-300 font-mono mb-2">
              {top3.score.toLocaleString()} đ
            </span>
            <Card className="w-full h-28 sm:h-32 bg-linear-to-t from-slate-900 to-amber-950/40 border-amber-800/60 rounded-t-3xl flex flex-col items-center justify-center shadow-2xl">
              <Medal className="h-6 w-6 text-amber-600 mb-1" />
              <span className="text-2xl sm:text-3xl font-black text-amber-600">3</span>
              <span className="text-[10px] uppercase tracking-wider text-amber-500 font-bold">
                Hạng Ba
              </span>
            </Card>
          </div>
        )}
      </div>

      {/* Full Participant Leaderboard Table */}
      {fullList.length > 0 && (
        <div className="z-10 max-w-3xl mx-auto w-full my-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Users className="h-4 w-4 text-purple-400" />
              <span>Bảng Điểm Thí Sinh ({fullList.length})</span>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {fullList.map((player, idx) => (
                <div
                  key={player.userId}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-sm transition-all ${
                    idx === 0
                      ? 'bg-amber-500/10 border-amber-500/30'
                      : idx === 1
                        ? 'bg-slate-500/10 border-slate-400/30'
                        : idx === 2
                          ? 'bg-amber-700/10 border-amber-700/30'
                          : 'bg-slate-950/50 border-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-center font-bold text-xs text-slate-400">
                      #{idx + 1}
                    </span>
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={player.avatarUrl || ''} />
                      <AvatarFallback className="bg-slate-800 text-xs text-slate-200">
                        {player.fullName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-semibold text-slate-200 truncate max-w-45 sm:max-w-64">
                      {player.fullName}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {player.streak > 1 && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-xs text-amber-400 font-medium">
                        <Flame className="h-3 w-3 fill-amber-400" />
                        {player.streak}
                      </span>
                    )}
                    <span className="font-mono font-bold text-purple-300">
                      {player.score.toLocaleString()} đ
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="z-10 text-center text-xs text-slate-500 pb-2 flex items-center justify-center gap-1.5">
        <Sparkles className="h-4 w-4 text-amber-400" />
        <span>Chúc mừng tất cả {totalParticipants} thí sinh đã hoàn thành trận đấu!</span>
      </footer>

      {/* Sync Gradebook Dialog Component */}
      <LiveSyncGradeDialog
        isOpen={isSyncModalOpen}
        onOpenChange={setIsSyncModalOpen}
        pin={pin}
        classId={classId}
      />
    </div>
  );
}
