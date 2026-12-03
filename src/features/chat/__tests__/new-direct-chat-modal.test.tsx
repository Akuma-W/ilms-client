import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SWRConfig } from 'swr';
import { NewDirectChatModal } from '../components/modals/new-direct-chat-modal';
import { chatRoomsService } from '../services/chat-rooms.service';

vi.mock('../services/chat-rooms.service', () => ({
  chatRoomsService: {
    searchContacts: vi.fn().mockResolvedValue([
      {
        id: 'u-colleague',
        fullName: 'ThS. Nguyễn Hoàng',
        email: 'hoang@uit.edu.vn',
        avatarUrl: null,
        role: 'teacher',
        schoolName: 'ĐH CNTT',
        sameSchool: true,
        isColleague: true,
        sharedClasses: [{ id: 'cls-1', name: 'CS112' }],
        isOnline: true,
      },
      {
        id: 'u-other-teacher',
        fullName: 'PGS. Thu Lan',
        email: 'lan@hcmut.edu.vn',
        avatarUrl: null,
        role: 'teacher',
        schoolName: 'ĐH Bách Khoa',
        sameSchool: false,
        isColleague: false,
        sharedClasses: [],
        isOnline: false,
      },
    ]),
    openDirectRoom: vi.fn().mockResolvedValue({ success: true, data: null }),
  },
}));

describe('NewDirectChatModal', () => {
  it('displays colleague, other-school teacher, and shared class badges clearly', async () => {
    render(
      <SWRConfig value={{ provider: () => new Map() }}>
        <NewDirectChatModal open onOpenChange={vi.fn()} onRoomOpened={vi.fn()} />
      </SWRConfig>,
    );

    expect(await screen.findByText('ThS. Nguyễn Hoàng')).toBeInTheDocument();
    expect(screen.getByText('Giảng viên · Đồng nghiệp cùng trường')).toBeInTheDocument();
    expect(screen.getByText('Có 1 lớp chung')).toBeInTheDocument();
    expect(screen.getByText('Giảng viên · Trường khác')).toBeInTheDocument();
    expect(chatRoomsService.searchContacts).toHaveBeenCalled();
  });
});
