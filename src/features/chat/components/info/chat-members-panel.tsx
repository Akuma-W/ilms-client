'use client';

import { useState } from 'react';
import { ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ChatMemberItem, ChatRoomItem } from '@/types/chat';
import { useChatContacts } from '../../hooks/use-chat-contacts';
import { useChatRoomMembers } from '../../hooks/use-chat-room-details';
import { chatRoomsService } from '../../services/chat-rooms.service';
import { ChatTooltip } from '../shared/chat-tooltip';

interface ChatMembersPanelProps {
  room: ChatRoomItem;
  currentUserId: string;
  canManageGroup: boolean;
  onRoomUpdated: () => void;
}

export function ChatMembersPanel({
  room,
  currentUserId,
  canManageGroup,
  onRoomUpdated,
}: ChatMembersPanelProps) {
  const [addSearch, setAddSearch] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);

  const { members, mutateMembers } = useChatRoomMembers(room.id, true);
  const { contacts: addCandidates } = useChatContacts(
    showAddMember && canManageGroup,
    { q: addSearch.trim() || undefined, limit: 15 },
    'chat-add-candidates',
  );

  const handleAddMember = async (userId: string) => {
    const res = await chatRoomsService.addGroupMembers(room.id, [userId]);
    if (res.success) {
      toast.success('Đã thêm thành viên vào nhóm');
      await mutateMembers();
      onRoomUpdated();
    } else {
      toast.error(res.message || 'Không thể thêm thành viên');
    }
  };

  const handleRemoveMember = async (targetUserId: string) => {
    const res = await chatRoomsService.removeGroupMember(room.id, targetUserId);
    if (res.success) {
      toast.success('Đã xóa thành viên khỏi nhóm');
      await mutateMembers();
      onRoomUpdated();
    } else {
      toast.error(res.message || 'Không thể xóa thành viên');
    }
  };

  const handleToggleAdmin = async (member: ChatMemberItem) => {
    const nextRole = member.roleIn === 'admin' ? 'member' : 'admin';
    const res = await chatRoomsService.updateMemberRole(room.id, member.userId, nextRole);
    if (res.success) {
      toast.success(`Đã cập nhật quyền của ${member.fullName}`);
      await mutateMembers();
    } else {
      toast.error(res.message || 'Không thể cập nhật quyền thành viên');
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase text-muted-foreground">
          Thành viên ({members.length})
        </span>
        {canManageGroup && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs gap-1"
            onClick={() => setShowAddMember((p) => !p)}
          >
            <UserPlus className="size-3.5" />
            <span>Thêm</span>
          </Button>
        )}
      </div>

      {showAddMember && canManageGroup && (
        <div className="p-2 rounded-xl border border-border bg-muted/30 space-y-2">
          <Input
            value={addSearch}
            onChange={(e) => setAddSearch(e.target.value)}
            placeholder="Tìm người thêm vào nhóm..."
            className="h-8 text-xs"
          />
          <div className="max-h-32 overflow-y-auto space-y-1">
            {addCandidates
              .filter((c) => !members.some((m) => m.userId === c.id))
              .map((c) => (
                <div key={c.id} className="flex items-center justify-between text-xs py-1">
                  <span className="truncate">{c.fullName}</span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 px-2 text-[11px]"
                    onClick={() => void handleAddMember(c.id)}
                  >
                    Thêm
                  </Button>
                </div>
              ))}
          </div>
        </div>
      )}

      <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
        {members.map((m) => (
          <div key={m.id} className="flex items-center justify-between gap-2 text-xs py-1">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={
                  m.isOnline
                    ? 'size-2 rounded-full bg-emerald-500 shrink-0'
                    : 'size-2 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0'
                }
              />
              <span className="truncate font-medium">
                {m.fullName}
                {m.userId === currentUserId ? ' (Bạn)' : ''}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {m.roleIn !== 'member' && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-semibold uppercase">
                  {m.roleIn}
                </span>
              )}
              {room.type === 'group' && room.myRole === 'owner' && m.userId !== currentUserId && (
                <ChatTooltip label="Cấp / Gỡ quản trị viên">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-6"
                    aria-label="Cấp hoặc gỡ quyền quản trị viên"
                    onClick={() => void handleToggleAdmin(m)}
                  >
                    <ShieldCheck className="size-3.5" />
                  </Button>
                </ChatTooltip>
              )}
              {canManageGroup && m.roleIn !== 'owner' && m.userId !== currentUserId && (
                <ChatTooltip label="Xóa khỏi nhóm">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-6 text-destructive"
                    aria-label="Xóa thành viên khỏi nhóm"
                    onClick={() => void handleRemoveMember(m.userId)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </ChatTooltip>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
