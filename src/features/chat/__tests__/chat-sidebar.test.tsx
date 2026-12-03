import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ChatRoomItem } from '@/types/chat';
import { ChatSidebar } from '../components/sidebar/chat-sidebar';

const mockRooms: ChatRoomItem[] = [
  {
    id: 'r1',
    name: 'CS112 - Thiết kế Thuật toán',
    type: 'class_group',
    classId: 'c1',
    classStatus: 'ACTIVE',
    myRole: 'owner',
    memberCount: 42,
    unreadCount: 3,
    isOnline: true,
    lastSeenAt: null,
    peerUser: null,
    lastMessage: {
      id: 'm1',
      content: 'Nộp bài Lab 06',
      messageType: 'text',
      senderName: 'Thầy An',
      senderUserId: 'u1',
      isDeleted: false,
      sendAt: new Date().toISOString(),
    },
    lastMessageAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
];

describe('ChatSidebar', () => {
  it('renders room list, unread badge, and triggers callbacks', () => {
    const onSelectRoom = vi.fn();
    const onFilterChange = vi.fn();

    render(
      <ChatSidebar
        rooms={mockRooms}
        selectedRoomId="r1"
        filter="all"
        search=""
        isLoading={false}
        onSelectRoom={onSelectRoom}
        onFilterChange={onFilterChange}
        onSearchChange={vi.fn()}
        onOpenNewDirect={vi.fn()}
        onOpenCreateGroup={vi.fn()}
      />,
    );

    expect(screen.getByText('CS112 - Thiết kế Thuật toán')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Lớp học'));
    expect(onFilterChange).toHaveBeenCalledWith('class');

    fireEvent.click(screen.getByText('CS112 - Thiết kế Thuật toán'));
    expect(onSelectRoom).toHaveBeenCalledWith(mockRooms[0]);
  });
});
