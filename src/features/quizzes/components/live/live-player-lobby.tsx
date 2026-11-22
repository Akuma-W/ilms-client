'use client';

import { LogOut, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { LivePlayer } from '@/types/quiz-live';

interface LivePlayerLobbyProps {
  pin: string;
  quizTitle?: string;
  player: LivePlayer;
  isMuted: boolean;
  onToggleMute: () => void;
  onExit?: () => void;
}

export function LivePlayerLobby({
  pin,
  quizTitle,
  player,
  isMuted,
  onToggleMute,
  onExit,
}: LivePlayerLobbyProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 sm:p-8 relative overflow-hidden select-none">
      {/* Cosmic background glow */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <header className="flex items-center justify-between z-10">
        <div>
          <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold">
            Đấu Trường Trực Tiếp
          </span>
          <h1 className="text-lg sm:text-xl font-bold text-slate-100 truncate max-w-60 sm:max-w-md">
            {quizTitle || 'Phòng thi trực tiếp'}
          </h1>
        </div>

        {/* Controls for Student */}
        <div className="flex items-center gap-2">
          {onExit && (
            <Button
              variant="outline"
              size="sm"
              onClick={onExit}
              className="border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 text-xs h-9 px-3 font-semibold"
            >
              <LogOut className="h-4 w-4 mr-1.5 text-rose-400" />
              Rời phòng
            </Button>
          )}

          <Button
            variant="outline"
            size="icon"
            onClick={onToggleMute}
            className="border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300 h-9 w-9"
            title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5 text-red-400" />
            ) : (
              <Volume2 className="h-5 w-5 text-emerald-400" />
            )}
          </Button>
        </div>
      </header>

      {/* Center Welcome Card */}
      <main className="my-auto flex flex-col items-center justify-center text-center z-10 px-4">
        <Card className="w-full max-w-sm bg-slate-900/90 border-purple-500/30 p-8 rounded-3xl shadow-2xl shadow-purple-950/50 backdrop-blur flex flex-col items-center">
          {/* Avatar with pulsing ring */}
          <div className="relative mb-5">
            <div className="absolute -inset-2 bg-linear-to-r from-purple-600 to-pink-600 rounded-full blur-md opacity-75 animate-pulse" />
            <Avatar className="h-24 w-24 relative ring-4 ring-purple-500/50 shadow-xl">
              <AvatarImage src={player.avatarUrl || ''} alt={player.fullName} />
              <AvatarFallback className="bg-purple-950 text-purple-200 text-2xl font-bold">
                {player.fullName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-xs font-semibold text-emerald-400 mb-3">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            Bạn đã vào phòng thi!
          </div>

          <h2 className="text-2xl font-bold text-white tracking-tight">{player.fullName}</h2>

          <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-xs">
            Hãy nhìn lên màn hình giảng viên. Trận đấu sẽ bắt đầu bất cứ lúc nào!
          </p>

          <div className="mt-6 pt-5 border-t border-slate-800/80 w-full flex items-center justify-between text-xs text-slate-500">
            <span>Mã phòng:</span>
            <span className="font-mono font-bold text-purple-300 text-sm">{pin}</span>
          </div>
        </Card>
      </main>

      {/* Bottom Hint */}
      <footer className="z-10 text-center pb-2 text-xs text-slate-500 flex items-center justify-center gap-1.5">
        <Sparkles className="h-3.5 w-3.5 text-amber-400" />
        <span>Tập trung cao độ và sẵn sàng chọn đáp án thật nhanh nhé!</span>
      </footer>
    </div>
  );
}
