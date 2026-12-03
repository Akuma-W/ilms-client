'use client';

import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { gradeCalculationsService } from '../services/grade-calculations.service';

interface PublishGradesModalProps {
  classId: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categoryId?: string;
  categoryName?: string;
  unpublishedCount: number;
  onPublished?: () => Promise<void>;
}

export function PublishGradesModal({
  classId,
  isOpen,
  onOpenChange,
  categoryId,
  categoryName,
  unpublishedCount,
  onPublished,
}: PublishGradesModalProps) {
  const [notifyStudents, setNotifyStudents] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const res = await gradeCalculationsService.publishGrades(classId, {
        categoryId,
        notifyStudents,
      });
      toast.success(
        res.publishedCount > 0
          ? `Đã công bố ${res.publishedCount} điểm mới cho sinh viên!`
          : 'Tất cả điểm hiện tại đã được công bố trước đó.',
      );
      await onPublished?.();
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Không thể công bố điểm');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Send className="size-4 text-primary" />
            <span>{categoryName ? `Công bố cột "${categoryName}"` : 'Công bố bảng điểm'}</span>
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            {unpublishedCount > 0
              ? `Hiện có ${unpublishedCount} điểm nháp hoặc điểm mới điều chỉnh sẽ được cập nhật chính thức sang bảng điểm của sinh viên.`
              : 'Xác nhận đồng bộ và công bố toàn bộ điểm hiện hành cho sinh viên xem.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-muted/30 p-3">
          <input
            id="publish-notify-students"
            type="checkbox"
            checked={notifyStudents}
            onChange={(e) => setNotifyStudents(e.target.checked)}
            className="mt-0.5 size-4 rounded border-border accent-primary cursor-pointer"
          />
          <Label
            htmlFor="publish-notify-students"
            className="text-xs leading-snug text-foreground cursor-pointer"
          >
            Gửi thông báo In-App (SSE) cho các sinh viên có điểm mới được công bố
          </Label>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPublishing}
          >
            Hủy
          </Button>
          <Button type="button" onClick={handlePublish} disabled={isPublishing} className="gap-1.5">
            {isPublishing ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" />
            )}
            <span>{isPublishing ? 'Đang công bố...' : 'Xác nhận công bố'}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
