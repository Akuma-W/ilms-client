'use client';

import { useSyncExternalStore } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  className?: string;
}

const subscribe = () => () => {};

// Renders accessible theme mode selector (Light / Dark / System) synced with next-themes
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const activeIcon =
    !mounted || resolvedTheme !== 'dark' ? (
      <Sun className="size-4 text-amber-500" />
    ) : (
      <Moon className="size-4 text-indigo-400" />
    );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Chuyển đổi giao diện Sáng/Tối"
          title="Chuyển đổi giao diện Sáng/Tối"
          className={cn(
            'size-9 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800',
            className,
          )}
        >
          {activeIcon}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem
          onClick={() => setTheme('light')}
          className={cn('gap-2', theme === 'light' && 'font-semibold text-primary')}
        >
          <Sun className="size-4 text-amber-500" />
          <span>Giao diện Sáng</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme('dark')}
          className={cn('gap-2', theme === 'dark' && 'font-semibold text-primary')}
        >
          <Moon className="size-4 text-indigo-500" />
          <span>Giao diện Tối</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme('system')}
          className={cn('gap-2', theme === 'system' && 'font-semibold text-primary')}
        >
          <Monitor className="size-4 text-slate-500" />
          <span>Theo hệ thống</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
