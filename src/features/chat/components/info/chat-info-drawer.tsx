'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, LogOut, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ChatRoomItem } from '@/types/chat';
import { chatRoomsService } from '../../services/chat-rooms.service';
import { extractInitials } from '../../utils/chat-format.util';
import { ChatTooltip } from '../shared/chat-tooltip';
import { ChatMediaVault } from './chat-media-vault';
import { ChatMembersPanel } from './chat-members-panel';

interface ChatInfoDrawerProps {
  room: ChatRoomItem;
  currentUserId: string;
  onRoomUpdated: () => void;
  onLeftRoom: (roomId: string) => void;
  embedded?: boolean;
}

export function ChatInfoDrawer({
  room,
  currentUserId,
  onRoomUpdated,
  onLeftRoom,
  embedded = false,
}: ChatInfoDrawerProps) {
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState(room.name);

  const canManageGroup =
    room.type === 'group' && (room.myRole === 'owner' || room.myRole === 'admin');

  const handleRename = async () => {
    const trimmed = newName.trim();
    if (trimmed.length < 2) return;
    const res = await chatRoomsService.updateGroupRoom(room.id, trimmed);
    if (res.success) {
      toast.success('Đã đổi tên nhóm');
      setRenaming(false);
      onRoomUpdated();
    } else {
      toast.error(res.message || 'Không thể đổi tên nhóm');
    }
  };

  const handleLeaveGroup = async () => {
    const res = await chatRoomsService.leaveGroupRoom(room.id);
    if (res.success) {
      toast.success('Đã rời khỏi nhóm trò chuyện');
      onLeftRoom(room.id);
    } else {
      toast.error(res.message || 'Không thể rời nhóm');
    }
  };

  return (
    <aside
      className={
        embedded
          ? 'w-full p-4 overflow-y-auto space-y-5'
          : 'w-76 shrink-0 bg-card border-l border-border p-4 overflow-y-auto space-y-5 hidden lg:block'
      }
    >
      <div className="text-center pb-4 border-b border-border space-y-2">
        <div className="size-14 mx-auto rounded-2xl bg-linear-to-br from-blue-900 to-cyan-600 text-white text-lg font-bold flex items-center justify-center">
          {extractInitials(room.name)}
        </div>
        {renaming ? (
          <div className="flex gap-1.5">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="h-8 text-xs"
            />
            <Button
              type="button"
              size="sm"
              className="h-8 text-xs"
              onClick={() => void handleRename()}
            >
              Lưu
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-1.5">
            <h3 className="text-sm font-bold text-foreground truncate">{room.name}</h3>
            {canManageGroup && (
              <ChatTooltip label="Đổi tên nhóm">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-6"
                  aria-label="Đổi tên nhóm"
                  onClick={() => {
                    setNewName(room.name);
                    setRenaming(true);
                  }}
                >
                  <Pencil className="size-3" />
                </Button>
              </ChatTooltip>
            )}
          </div>
        )}

        {room.type === 'class_group' && room.classId && (
          <Link href={`/classes/${room.classId}/overview`} className="block pt-1">
            <Button variant="outline" size="sm" className="w-full h-8 text-xs gap-1.5">
              <ExternalLink className="size-3.5" />
              <span>Đi tới trang lớp học</span>
            </Button>
          </Link>
        )}
      </div>

      <ChatMembersPanel
        room={room}
        currentUserId={currentUserId}
        canManageGroup={canManageGroup}
        onRoomUpdated={onRoomUpdated}
      />

      {room.type === 'group' && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void handleLeaveGroup()}
          className="w-full h-8 text-xs text-destructive border-destructive/30 gap-1.5"
        >
          <LogOut className="size-3.5" />
          <span>Rời khỏi nhóm</span>
        </Button>
      )}

      <ChatMediaVault
        roomId={room.id}
        defaultTab={room.type === 'class_group' ? 'resource' : 'file'}
      />
    </aside>
  );
}
