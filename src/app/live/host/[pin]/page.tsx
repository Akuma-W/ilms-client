import type { Metadata } from 'next';
import { LiveHostClient } from '@/app/live/host/[pin]/live-host-client';

interface LiveHostPageProps {
  params: Promise<{ pin: string }>;
}

export const metadata: Metadata = {
  title: 'Phòng Điều Khiển Trực Tiếp | Interactive LMS',
  description: 'Màn hình sân khấu chính điều khiển trận đấu trắc nghiệm trực tiếp',
};

export default async function LiveHostPage({ params }: LiveHostPageProps) {
  const { pin } = await params;
  return <LiveHostClient pin={pin} />;
}
