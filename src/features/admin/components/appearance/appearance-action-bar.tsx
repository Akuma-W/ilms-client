'use client';

import Link from 'next/link';
import { ExternalLink, Loader2, RotateCcw, Save } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

interface AppearanceActionBarProps {
  previewHref?: string;
  previewLabel?: string;
  isSaving: boolean;
  isResetting: boolean;
  onSave: () => void;
  onReset: () => void;
}

// Bottom action bar with reset confirmation, preview link, and save button
export function AppearanceActionBar({
  previewHref,
  previewLabel = 'Xem trang thật',
  isSaving,
  isResetting,
  onSave,
  onReset,
}: AppearanceActionBarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-border">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            disabled={isSaving || isResetting}
            className="gap-2"
          >
            {isResetting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RotateCcw className="size-4" />
            )}
            <span>Khôi phục mặc định</span>
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Khôi phục cấu hình mặc định?</AlertDialogTitle>
            <AlertDialogDescription>
              Toàn bộ chỉnh sửa ở mục hiện tại sẽ được đưa về giá trị mặc định ban đầu của hệ thống.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
            <AlertDialogAction onClick={onReset}>Xác nhận khôi phục</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex items-center gap-2.5">
        {previewHref && (
          <Button asChild type="button" variant="ghost" className="gap-1.5">
            <Link href={previewHref} target="_blank" rel="noopener noreferrer">
              <span>{previewLabel}</span>
              <ExternalLink className="size-3.5" />
            </Link>
          </Button>
        )}

        <Button
          type="button"
          disabled={isSaving || isResetting}
          onClick={onSave}
          className="gap-2 bg-indigo-600 hover:bg-indigo-500 text-white"
        >
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          <span>Lưu thay đổi</span>
        </Button>
      </div>
    </div>
  );
}
