'use client';

import { useState } from 'react';
import { Search, Users, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { ChatContactItem, ChatRoomItem } from '@/types/chat';
import { useChatContacts } from '../../hooks/use-chat-contacts';
import { chatRoomsService } from '../../services/chat-rooms.service';
import { getContactRelationshipLabel } from '../../utils/chat-format.util';
import { ChatTooltip } from '../shared/chat-tooltip';

interface CreateGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGroupCreated: (room: ChatRoomItem) => void;
}

export function CreateGroupModal({ open, onOpenChange, onGroupCreated }: CreateGroupModalProps) {
  const [groupName, setGroupName] = useState('');
  const [search, setSearch] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<ChatContactItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { contacts, isLoading } = useChatContacts(
    open,
    { q: search.trim() || undefined, limit: 30 },
    'chat-group-contacts',
  );

  const toggleUser = (contact: ChatContactItem) => {
    setSelectedUsers((prev) => {
      const exists = prev.some((u) => u.id === contact.id);
      if (exists) return prev.filter((u) => u.id !== contact.id);
      return [...prev, contact];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = groupName.trim();
    if (trimmedName.length < 2) {
      toast.error('Tên nhóm phải có ít nhất 2 ký tự.');
      return;
    }
    if (selectedUsers.length < 2) {
      toast.error('Vui lòng chọn ít nhất 2 thành viên khác để tạo nhóm.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await chatRoomsService.createGroupRoom(
        trimmedName,
        selectedUsers.map((u) => u.id),
      );
      if (res.success && res.data) {
        toast.success(`Đã tạo nhóm "${res.data.name}"`);
        setGroupName('');
        setSelectedUsers([]);
        onGroupCreated(res.data);
        onOpenChange(false);
      } else {
        toast.error(res.message || 'Không thể tạo nhóm trò chuyện.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader className="min-w-0 shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Users className="size-4.5 text-blue-700" />
            <span>Tạo nhóm trò chuyện mới</span>
          </DialogTitle>
          <DialogDescription>
            Đặt tên nhóm và chọn ít nhất 2 thành viên khác để bắt đầu thảo luận nhóm.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-3.5 min-w-0 w-full flex-1 flex flex-col overflow-hidden"
        >
          <div>
            <label htmlFor="chat-group-name" className="text-xs font-semibold block mb-1.5">
              Tên nhóm
            </label>
            <Input
              id="chat-group-name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Ví dụ: Nhóm đồ án KLTN 2026..."
              className="h-9 text-sm"
            />
          </div>

          {selectedUsers.length > 0 && (
            <div className="flex gap-1.5 flex-wrap">
              {selectedUsers.map((u) => (
                <span
                  key={u.id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-cyan-950/60 border border-blue-200 dark:border-cyan-800 text-xs font-medium"
                >
                  <span>{u.fullName}</span>
                  <ChatTooltip label={`Bỏ chọn ${u.fullName}`}>
                    <button
                      type="button"
                      onClick={() => toggleUser(u)}
                      aria-label={`Bỏ chọn ${u.fullName}`}
                    >
                      <X className="size-3" />
                    </button>
                  </ChatTooltip>
                </span>
              ))}
            </div>
          )}

          <div className="relative">
            <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm thành viên để thêm vào nhóm..."
              className="pl-9 h-9 text-sm"
            />
          </div>

          <div className="flex-1 max-h-60 overflow-y-auto overflow-x-hidden space-y-1.5 border border-border rounded-xl p-2 min-w-0">
            {isLoading ? (
              <div className="text-center text-xs text-muted-foreground py-4">
                Đang tải danh sách...
              </div>
            ) : contacts.length === 0 ? (
              <div className="text-center text-xs text-muted-foreground py-4">
                Không tìm thấy người dùng phù hợp.
              </div>
            ) : (
              contacts.map((contact) => {
                const checked = selectedUsers.some((u) => u.id === contact.id);
                return (
                  <label
                    key={contact.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-muted/60 cursor-pointer min-w-0 w-full overflow-hidden"
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0 overflow-hidden">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleUser(contact)}
                        className="size-4 accent-blue-800 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{contact.fullName}</div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {getContactRelationshipLabel(contact)}
                        </div>
                      </div>
                    </div>
                  </label>
                );
              })
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || selectedUsers.length < 2 || groupName.trim().length < 2}
              className="bg-blue-900 hover:bg-blue-800 text-white"
            >
              {isSubmitting ? 'Đang tạo...' : `Tạo nhóm (${selectedUsers.length + 1})`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
