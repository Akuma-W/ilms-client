'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { quizLiveService } from '@/features/quizzes/services/quiz-live.service';

function LivePinEntryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPin = (searchParams.get('pin') || '').replace(/\D/g, '').slice(0, 6);

  const [pin, setPin] = useState(initialPin);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Handle PIN input change (allow only numbers, max 6 digits)
  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPin(val);
    setErrorMsg(null);
  };

  // Submit PIN and navigate to arena
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 6) {
      setErrorMsg('Vui lòng nhập đủ 6 chữ số mã PIN');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const room = await quizLiveService.getRoomInfo(pin);
      if (room.status === 'FINISHED') {
        setErrorMsg('Trận đấu của phòng này đã kết thúc!');
        return;
      }
      router.push(`/live/${pin}`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Không tìm thấy phòng thi với mã PIN này');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Floating brand icon */}
      <div className="h-16 w-16 rounded-3xl bg-linear-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-2xl shadow-purple-900/50 mb-6 z-10 animate-bounce">
        <Sparkles className="h-8 w-8" />
      </div>

      <div className="text-center mb-8 z-10 max-w-sm">
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight drop-shadow-md">
          ĐẤU TRƯỜNG LIVE
        </h1>
        <p className="mt-2 text-sm text-slate-400 font-medium">
          Nhập mã PIN 6 chữ số từ màn hình giảng viên để vào phòng thi đấu
        </p>
      </div>

      {/* PIN Input Card */}
      <Card className="w-full max-w-md p-6 sm:p-8 bg-slate-900/90 border-slate-800 backdrop-blur-xl shadow-2xl rounded-3xl z-10">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="live-pin-input"
              className="block text-xs uppercase tracking-widest text-slate-400 font-bold mb-2 text-center"
            >
              Mã Phòng (Game PIN)
            </label>
            <Input
              id="live-pin-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={pin}
              onChange={handlePinChange}
              placeholder="000000"
              autoFocus
              className="text-center font-mono text-3xl sm:text-4xl tracking-[0.3em] font-black h-16 rounded-2xl bg-slate-950 border-2 border-purple-500/50 text-purple-300 placeholder:text-slate-700 focus-visible:ring-purple-500"
            />
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-xl text-red-300 text-xs font-semibold text-center animate-in fade-in">
              {errorMsg}
            </div>
          )}

          <Button
            type="submit"
            disabled={pin.length !== 6 || isLoading}
            className="w-full h-14 rounded-2xl text-lg font-bold bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-900/40 transition-all duration-200"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Đang xác thực PIN...
              </>
            ) : (
              <>
                Tham gia ngay
                <ArrowRight className="h-5 w-5 ml-2" />
              </>
            )}
          </Button>
        </form>
      </Card>

      <footer className="mt-8 text-center text-xs text-slate-600 z-10">
        Interactive LMS • Real-Time Cosmic Live Quiz
      </footer>
    </div>
  );
}

// Fallback skeleton while search params are being resolved
function LivePinEntryFallback() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <Loader2 className="h-8 w-8 text-purple-500 animate-spin" />
    </div>
  );
}

// Main page container with Suspense boundary for useSearchParams
export default function LiveQuizPinPage() {
  return (
    <Suspense fallback={<LivePinEntryFallback />}>
      <LivePinEntryContent />
    </Suspense>
  );
}
