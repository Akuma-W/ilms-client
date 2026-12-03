import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { chatRoomsServerService } from '@/features/chat/services/chat-rooms.server.service';
import { userServerService } from '@/features/user/services/user.server.service';
import { ChatsClient } from './chats-client';

export const metadata: Metadata = {
  title: 'Tin nhắn',
};

export default async function ChatsPage({
  searchParams,
}: {
  searchParams: Promise<{ roomId?: string; classId?: string }>;
}) {
  const [user, initialRooms, params] = await Promise.all([
    userServerService.getMe().catch(() => null),
    chatRoomsServerService.getInitialRooms().catch(() => []),
    searchParams,
  ]);

  if (!user) {
    redirect('/login');
  }

  return (
    <ChatsClient
      currentUserId={user.id}
      currentUserName={user.fullName}
      currentUserAvatar={user.avatarUrl ?? null}
      currentUserRole={user.role}
      initialRooms={initialRooms}
      initialRoomId={params.roomId ?? null}
      initialClassId={params.classId ?? null}
    />
  );
}
