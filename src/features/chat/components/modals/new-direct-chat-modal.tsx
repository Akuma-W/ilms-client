'use client';

import { useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import type { ChatContactSearchParams, ChatRoomItem } from '@/types/chat';
import { useChatContacts } from '../../hooks/use-chat-contacts';
import { chatRoomsService } from '../../services/chat-rooms.service';
import { extractInitials, getContactRelationshipLabel } from '../../utils/chat-format.util';

interface NewDirectChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRoomOpened: (room: ChatRoomItem) => void;
}

const CONTACT_FILTERS: Array<{
  key: NonNullable<ChatContactSearchParams['filter']>;
  label: string;
}> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'colleague', label: 'Đồng nghiệp cùng trường' },
  { key: 'shared_class', label: 'Có lớp chung' },
  { key: 'teacher', label: 'Giảng viên' },
  { key: 'student', label: 'Sinh viên' },
];

export function NewDirectChatModal({ open, onOpenChange, onRoomOpened }: NewDirectChatModalProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<NonNullable<ChatContactSearchParams['filter']>>('all');
  const [openingUserId, setOpeningUserId] = useState<string | null>(null);

  const { contacts, isLoading } = useChatContacts(
    open,
    { q: search.trim() || undefined, filter, limit: 30 },
    'chat-contacts-search',
  );

  const handleOpenChat = async (targetUserId: string) => {
    setOpeningUserId(targetUserId);
    try {
      const res = await chatRoomsService.openDirectRoom(targetUserId);
      if (res.success && res.data) {
        onRoomOpened(res.data);
        onOpenChange(false);
      } else {
        toast.error(res.message || 'Không thể mở cuộc trò chuyện');
      }
    } finally {
      setOpeningUserId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader className="min-w-0 shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="size-4.5 text-blue-700" />
            <span>Tìm kiếm liên hệ toàn hệ thống</span>
          </DialogTitle>
          <DialogDescription>
            Tìm giảng viên đồng nghiệp, sinh viên cùng lớp hoặc người dùng đang hoạt động để nhắn
            tin 1-1.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 min-w-0 w-full flex-1 flex flex-col overflow-hidden">
          <div className="relative shrink-0">
            <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo họ tên hoặc email..."
              className="pl-9 h-9 text-sm"
            />
          </div>

          <div className="flex gap-1.5 flex-wrap">
            {CONTACT_FILTERS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs font-medium',
                  filter === tab.key
                    ? 'bg-blue-900 text-white'
                    : 'bg-muted text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 max-h-85 overflow-y-auto overflow-x-hidden space-y-2 pr-1 min-w-0">
            {isLoading ? (
              <div className="text-center text-xs text-muted-foreground py-6">
                Đang tìm kiếm người dùng...
              </div>
            ) : contacts.length === 0 ? (
              <div className="text-center text-xs text-muted-foreground py-6">
                Không tìm thấy người dùng phù hợp.
              </div>
            ) : (
              contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="p-3 rounded-xl border border-border bg-card flex items-center justify-between gap-3 min-w-0 w-full overflow-hidden"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0 overflow-hidden">
                    <div className="relative shrink-0">
                      {contact.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={contact.avatarUrl}
                          alt={contact.fullName}
                          className="size-10 rounded-full object-cover border border-border"
                        />
                      ) : (
                        <span className="size-10 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center">
                          {extractInitials(contact.fullName)}
                        </span>
                      )}
                      {contact.isOnline && (
                        <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 border-2 border-card" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-foreground truncate">
                        {contact.fullName}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {contact.email}
                        {contact.schoolName ? ` · ${contact.schoolName}` : ''}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap mt-1">
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded-md text-[10.5px] font-semibold max-w-full truncate',
                            contact.isColleague
                              ? 'bg-blue-900 text-white'
                              : contact.role === 'teacher'
                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-200'
                                : 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-200',
                          )}
                        >
                          {getContactRelationshipLabel(contact)}
                        </span>
                        {contact.sharedClasses.length > 0 && (
                          <span
                            title={contact.sharedClasses.map((c) => c.name).join(', ')}
                            className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 text-[10.5px] font-semibold max-w-full truncate"
                          >
                            Có {contact.sharedClasses.length} lớp chung
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    disabled={openingUserId === contact.id}
                    onClick={() => void handleOpenChat(contact.id)}
                    className="shrink-0 bg-blue-900 hover:bg-blue-800 text-white text-xs"
                  >
                    {openingUserId === contact.id ? 'Đang mở...' : 'Nhắn tin'}
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
