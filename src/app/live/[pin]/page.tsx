import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Loader2 } from 'lucide-react';
import { LivePlayerClient } from '@/app/live/[pin]/live-player-client';

interface LivePlayerPageProps {
  params: Promise<{ pin: string }>;
}

export const metadata: Metadata = {
  title: 'Đấu Trường Trực Tiếp | Interactive LMS',
  description: 'Tham gia đấu trường trắc nghiệm tương tác thời gian thực',
};

export default async function LivePlayerPage({ params }: LivePlayerPageProps) {
  const { pin } = await params;
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
          <Loader2 className="h-8 w-8 text-purple-500 animate-spin mb-3" />
          <p className="text-sm text-slate-400">Đang chuẩn bị vào phòng thi...</p>
        </div>
      }
    >
      <LivePlayerClient pin={pin} />
    </Suspense>
  );
}
