'use client';

import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Maximize2, Minimize2, Play, Users, Volume2, VolumeX, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { LivePlayer, LiveRoomMeta } from '@/types/quiz-live';

interface LiveHostLobbyProps {
  meta: LiveRoomMeta;
  players: LivePlayer[];
  isMuted: boolean;
  onToggleMute: () => void;
  onStartGame: () => void;
  onKickPlayer: (playerId: string) => void;
}

export function LiveHostLobby({
  meta,
  players,
  isMuted,
  onToggleMute,
  onStartGame,
  onKickPlayer,
}: LiveHostLobbyProps) {
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const joinUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/live?pin=${meta.pin}`
      : `/live?pin=${meta.pin}`;

  // Copy PIN code to clipboard
  const handleCopyPin = async () => {
    try {
      await navigator.clipboard.writeText(meta.pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  // Toggle browser fullscreen view
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      void document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 sm:p-8 relative overflow-hidden select-none">
      {/* Background ambient cosmic glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar */}
      <header className="flex items-center justify-between z-10">
        <div>
          <span className="text-xs uppercase tracking-widest text-purple-400 font-semibold">
            Đấu Trường Trực Tiếp
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-white drop-shadow">{meta.quizTitle}</h1>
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
              <VolumeX className="h-5 w-5 text-red-400" />
            ) : (
              <Volume2 className="h-5 w-5 text-emerald-400" />
            )}
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={handleToggleFullscreen}
            className="border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300"
            title={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
          >
            {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Center PIN & QR Section */}
      <main className="my-auto py-8 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-14 z-10">
        {/* QR Code Card */}
        <Card className="bg-slate-900/90 border-purple-500/30 p-5 rounded-2xl shadow-2xl shadow-purple-950/40 backdrop-blur flex flex-col items-center">
          <div className="bg-white p-3 rounded-xl shadow-inner">
            <QRCodeSVG value={joinUrl} size={180} level="M" includeMargin={false} />
          </div>
          <p className="mt-3 text-xs text-slate-400 font-medium">Quét mã để tham gia ngay</p>
        </Card>

        {/* PIN Code Showcase */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
          <span className="text-sm font-medium text-slate-400">
            Truy cập <span className="text-purple-300 font-bold">/live</span> và nhập mã PIN:
          </span>

          <div className="mt-2 flex items-center gap-4 bg-slate-900/80 border border-slate-800 px-6 py-4 rounded-2xl backdrop-blur shadow-2xl">
            <span className="font-mono text-5xl sm:text-7xl font-extrabold tracking-widest bg-linear-to-r from-purple-400 via-pink-400 to-amber-300 bg-clip-text text-transparent drop-shadow">
              {meta.pin}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCopyPin}
              className="text-slate-400 hover:text-white hover:bg-slate-800"
              title="Sao chép mã PIN"
            >
              {copied ? (
                <Check className="h-6 w-6 text-emerald-400" />
              ) : (
                <Copy className="h-6 w-6" />
              )}
            </Button>
          </div>

          <div className="mt-4 flex items-center gap-2 text-slate-400 text-sm">
            <Users className="h-4 w-4 text-purple-400" />
            <span>
              Đã tham gia: <strong className="text-white font-semibold">{players.length}</strong>{' '}
              thí sinh
            </span>
          </div>
        </div>
      </main>

      {/* Bottom Participants & Action Bar */}
      <footer className="z-10 flex flex-col gap-4">
        {/* Players List Grid */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 min-h-30 max-h-45 overflow-y-auto">
          {players.length === 0 ? (
            <div className="h-full min-h-22.5 flex items-center justify-center text-slate-500 text-sm italic">
              Đang chờ các thí sinh quét mã QR hoặc nhập PIN để vào sảnh...
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {players.map((p) => (
                <div
                  key={p.userId}
                  className="group relative flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 hover:border-purple-500/50 px-3 py-1.5 rounded-full transition-all duration-200 animate-in fade-in zoom-in-95"
                >
                  <Avatar className="h-6 w-6 ring-1 ring-purple-400/30">
                    <AvatarImage src={p.avatarUrl || ''} alt={p.fullName} />
                    <AvatarFallback className="bg-purple-900 text-purple-200 text-xs font-bold">
                      {p.fullName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium text-slate-200 truncate max-w-32.5">
                    {p.fullName}
                  </span>
                  <button
                    type="button"
                    onClick={() => onKickPlayer(p.userId)}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-400 transition-opacity ml-1 cursor-pointer"
                    title="Mời ra khỏi phòng"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Start Game Button */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3">
          {players.length === 0 && (
            <span className="text-xs text-amber-400 font-medium">
              * Cần ít nhất 1 thí sinh vào phòng để bắt đầu
            </span>
          )}
          <Button
            size="lg"
            onClick={onStartGame}
            disabled={players.length === 0}
            className="w-full sm:w-auto px-8 py-6 text-base font-bold bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-900/40 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="h-5 w-5 mr-2 fill-current" />
            Bắt đầu Trận đấu ({players.length})
          </Button>
        </div>
      </footer>
    </div>
  );
}
