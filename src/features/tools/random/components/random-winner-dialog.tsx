'use client';

import { Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface RandomWinnerDialogProps {
  winner: string | null;
  autoRemoveEnabled: boolean;
  onCloseKeep: () => void;
  onRemoveAndClose: () => void;
}

// Celebratory result dialog enforcing clean auto-remove or manual keep/remove modes
export function RandomWinnerDialog({
  winner,
  autoRemoveEnabled,
  onCloseKeep,
  onRemoveAndClose,
}: RandomWinnerDialogProps) {
  const handleDismiss = () => {
    if (autoRemoveEnabled) {
      onRemoveAndClose();
      return;
    }
    onCloseKeep();
  };

  return (
    <Dialog open={Boolean(winner)} onOpenChange={(open) => !open && handleDismiss()}>
      <DialogContent className="sm:max-w-md text-center">
        <DialogHeader className="items-center text-center space-y-3">
          <div className="size-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Sparkles className="size-6" />
          </div>
          <DialogTitle className="text-xl">Kết quả vòng quay!</DialogTitle>
          <DialogDescription className="text-base">Lựa chọn được gọi tên:</DialogDescription>
        </DialogHeader>

        <div className="my-2 py-5 px-4 rounded-2xl bg-linear-to-r from-indigo-500/10 via-purple-500/10 to-indigo-500/10 border border-indigo-500/25">
          <p className="text-2xl sm:text-3xl font-black text-galaxy-blue dark:text-cyan-300 break-words">
            {winner}
          </p>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2 sm:justify-center">
          {autoRemoveEnabled ? (
            <Button type="button" onClick={onRemoveAndClose} className="gap-1.5 w-full sm:w-auto">
              <Trash2 className="size-4" />
              <span>Loại và đóng</span>
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={onRemoveAndClose}
                className="gap-1.5"
              >
                <Trash2 className="size-4 text-destructive" />
                <span>Loại khỏi danh sách</span>
              </Button>
              <Button type="button" onClick={onCloseKeep}>
                Giữ lại &amp; Quay tiếp
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
