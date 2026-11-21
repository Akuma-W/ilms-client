'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Clock, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DeadlineAlertCardProps {
  id: string;
  title: string;
  classNameTitle: string;
  dueDate: string;
  actionUrl: string;
  type?: 'assignment' | 'quiz';
}

// Calculates remaining hours, minutes, seconds from now until target due date
function calculateRemainingTime(targetDateIso: string) {
  const target = new Date(targetDateIso).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { isExpired: true, text: 'Đã hết hạn', hours: 0, minutes: 0, seconds: 0 };
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  const formattedHours = String(hours).padStart(2, '0');
  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(seconds).padStart(2, '0');

  return {
    isExpired: false,
    text: `${formattedHours}:${formattedMinutes}:${formattedSeconds}`,
    hours,
    minutes,
    seconds,
  };
}

export function DeadlineAlertCard({
  title,
  classNameTitle,
  dueDate,
  actionUrl,
  type = 'assignment',
}: DeadlineAlertCardProps) {
  const [timeLeft, setTimeLeft] = useState(() => calculateRemainingTime(dueDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateRemainingTime(dueDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [dueDate]);

  const actionLabel = type === 'quiz' ? 'Làm bài thi' : 'Nộp bài ngay';

  return (
    <div
      data-testid="deadline-alert-card"
      className="relative overflow-hidden rounded-xl border border-amber-500/30 bg-linear-to-r from-amber-950/20 via-slate-900/90 to-amber-950/10 p-4 shadow-lg backdrop-blur-md"
    >
      {/* Accent glow line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r from-amber-500 via-orange-500 to-amber-400" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: Info */}
        <div className="flex items-start gap-3">
          <div className="size-9 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                {type === 'quiz' ? 'Khảo thí' : 'Bài tập'} khẩn cấp
              </span>
              <span className="text-xs text-slate-400">{classNameTitle}</span>
            </div>
            <h4 className="text-sm font-bold text-slate-100 mt-1">{title}</h4>
          </div>
        </div>

        {/* Right: Countdown & Action */}
        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
          <div className="flex items-center gap-1.5 text-amber-400">
            <Clock className="w-4 h-4" />
            <span
              data-testid="countdown-text"
              className="font-mono text-sm font-bold tracking-wider"
            >
              {timeLeft.text}
            </span>
          </div>

          <Link href={actionUrl}>
            <Button
              size="sm"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs h-8 px-3 rounded-lg shadow-xs shadow-amber-500/20"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
