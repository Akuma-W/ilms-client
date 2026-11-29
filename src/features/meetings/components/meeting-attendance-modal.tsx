'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Calendar, ChevronDown, ChevronUp, Clock, Loader2, LogOut, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDurationText } from '@/lib/formatters';
import { meetingsService } from '../services/meetings.service';
import type { MeetingAttendance } from '@/types/meeting';

interface MeetingAttendanceModalProps {
  meetingId: string;
  meetingTitle: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

// Displays detailed per-student attendance with second-level duration, rate %, and join/leave logs
export function MeetingAttendanceModal({
  meetingId,
  meetingTitle,
  isOpen,
  onOpenChange,
}: MeetingAttendanceModalProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: attendances = [], isLoading } = useSWR<MeetingAttendance[]>(
    isOpen && meetingId ? `meetings/${meetingId}/attendances` : null,
    () => meetingsService.getAttendances(meetingId),
    { revalidateOnFocus: false },
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-165 border-border bg-card max-h-[85vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-5 pb-3 border-b border-border/80">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="size-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Users className="size-5" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-base font-semibold text-foreground">
                  Danh sách Điểm danh Buổi học
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                  {meetingTitle}
                </DialogDescription>
              </div>
            </div>
            <Badge variant="outline" className="text-xs font-semibold px-2.5 py-1 shrink-0">
              {attendances.length} sinh viên đã vào phòng
            </Badge>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-5 divide-y divide-border/60">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="size-6 animate-spin text-blue-500" />
              <p className="text-xs">Đang tải danh sách điểm danh...</p>
            </div>
          ) : attendances.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Users className="size-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-medium">Chưa có sinh viên nào tham gia</p>
              <p className="text-xs mt-1">
                Dữ liệu sẽ được tự động ghi nhận khi sinh viên bấm vào phòng học.
              </p>
            </div>
          ) : (
            attendances.map((att) => {
              const durationSecs =
                att.durationSeconds ?? (att.durationMinutes ? att.durationMinutes * 60 : 0);
              const ratePercent = att.attendanceRatePercent;
              const leaveCount = att.leaveCount ?? 0;
              const logs = att.attendanceLogs ?? [];
              const isExpanded = expandedId === att.id;

              return (
                <div key={att.id} className="py-3 space-y-2 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="size-9 shrink-0 border border-border">
                        <AvatarImage src={att.avatarUrl || undefined} alt={att.studentName} />
                        <AvatarFallback className="text-xs font-bold bg-muted text-muted-foreground">
                          {att.studentName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {att.studentName}
                          </p>
                          {att.identityCode && (
                            <Badge variant="secondary" className="text-xs font-mono">
                              {att.identityCode}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{att.studentEmail}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {typeof ratePercent === 'number' && (
                          <Badge
                            variant={ratePercent >= 50 ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {ratePercent}%
                          </Badge>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                          <Clock className="size-3.5" />
                          <span>{formatDurationText(durationSecs)}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3" />
                          {new Date(att.joinedAt).toLocaleTimeString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <LogOut className="size-3" />
                          {leaveCount} lần thoát
                        </span>
                        {logs.length > 0 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setExpandedId(isExpanded ? null : att.id)}
                            className="h-6 px-1.5 text-xs gap-0.5"
                          >
                            <span>Chi tiết</span>
                            {isExpanded ? (
                              <ChevronUp className="size-3" />
                            ) : (
                              <ChevronDown className="size-3" />
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {isExpanded && logs.length > 0 && (
                    <div className="ml-12 p-2.5 rounded-xl bg-muted/40 border border-border/60 space-y-1">
                      {logs.map((seg, idx) => (
                        <div
                          key={`${att.id}-seg-${idx}`}
                          className="flex items-center justify-between text-xs text-muted-foreground"
                        >
                          <span>
                            Lượt {idx + 1}: {new Date(seg.joinedAt).toLocaleTimeString('vi-VN')} →{' '}
                            {seg.leftAt
                              ? new Date(seg.leftAt).toLocaleTimeString('vi-VN')
                              : 'Đang tham gia'}
                          </span>
                          <span className="font-mono font-semibold text-foreground">
                            {formatDurationText(seg.durationSeconds)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
