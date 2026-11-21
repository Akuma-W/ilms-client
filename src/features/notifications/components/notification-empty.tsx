'use client';

import { BellOff } from 'lucide-react';

interface NotificationEmptyProps {
  message?: string;
  description?: string;
}

export function NotificationEmpty({
  message = 'Không có thông báo nào',
  description = 'Bạn đã cập nhật tất cả thông báo mới nhất.',
}: NotificationEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3 shadow-inner">
        <BellOff className="w-6 h-6 stroke-[1.5]" />
      </div>
      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{message}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-55">{description}</p>
    </div>
  );
}
