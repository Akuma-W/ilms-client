'use client';

import type { User } from '@/types/user';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { BookOpen, ChevronDown, LogOut, Settings, User2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Role } from '@/types/enum';
import { ROLE_CONFIG } from '@/config';
import Link from 'next/link';
import { resolveStorageUrl } from '@/features/upload/utils/file.utils';

interface AvatarDropdownProps {
  user: User;
  onLogout: () => Promise<void>;
}

export function AvatarDropdown({ user, onLogout: logout }: AvatarDropdownProps) {
  const roleConfig = ROLE_CONFIG[user.role];
  const avatarSrc = resolveStorageUrl(user.avatar || user.avatarUrl) || undefined;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* Avatar Menu Trigger */}
        <div className="flex items-center gap-2 cursor-pointer hover:bg-accent/80 p-1.5 pr-2.5 rounded-full transition-all border border-border bg-card/70">
          <Avatar className="h-9 w-9 border border-indigo-200 dark:border-indigo-800">
            <AvatarImage src={avatarSrc} alt={user.fullName} />
            <AvatarFallback className="bg-linear-to-br from-blue-600 to-indigo-600 text-white text-xs font-bold">
              {user.fullName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="hidden lg:flex flex-col items-start text-left">
            <span className="text-xs font-bold text-foreground leading-none">{user.fullName}</span>
            <span className="text-[10px] text-indigo-600 dark:text-indigo-400 capitalize mt-0.5 font-semibold">
              {user.role}
            </span>
          </div>
          <ChevronDown className="w-3 h-3 text-muted-foreground" />
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-64 mt-2 p-2 bg-popover border border-border text-popover-foreground shadow-xl rounded-2xl"
      >
        {/* Avatar Header */}
        <DropdownMenuLabel className="font-normal p-2">
          <div className="flex flex-col space-y-2">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border border-indigo-100 dark:border-indigo-800">
                <AvatarImage src={avatarSrc} alt={user.fullName} />
                <AvatarFallback className="bg-linear-to-br from-blue-600 to-indigo-600 text-white font-bold">
                  {user.fullName.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <p className="text-sm font-bold leading-none text-foreground truncate">
                  {user.fullName}
                </p>
                <p className="text-xs leading-none text-muted-foreground mt-1 truncate">
                  {user.email}
                </p>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <span
                className={cn(
                  'text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter',
                  roleConfig.className,
                )}
              >
                {roleConfig.label}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="my-1.5 bg-border" />

        {/* Profile */}
        <Link href="/profile">
          <DropdownMenuItem className="cursor-pointer rounded-xl p-2.5 text-foreground font-medium hover:bg-accent focus:bg-accent transition-colors">
            <User2 className="mr-2 h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span className="font-semibold text-sm">Hồ sơ cá nhân</span>
          </DropdownMenuItem>
        </Link>

        {/* Teacher: Class Management */}
        {user.role === Role.teacher && (
          <Link href="/classes">
            <DropdownMenuItem className="cursor-pointer rounded-xl p-2.5 text-foreground font-medium hover:bg-accent focus:bg-accent transition-colors">
              <BookOpen className="mr-2 h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <span className="font-semibold text-sm">Quản lý lớp học</span>
            </DropdownMenuItem>
          </Link>
        )}

        {/* Admin: System Management */}
        {user.role === Role.admin && (
          <Link href="/admin">
            <DropdownMenuItem className="cursor-pointer rounded-xl p-2.5 text-foreground font-medium hover:bg-accent focus:bg-accent transition-colors">
              <Settings className="mr-2 h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <span className="font-semibold text-sm">Quản trị hệ thống</span>
            </DropdownMenuItem>
          </Link>
        )}

        <DropdownMenuSeparator className="my-1.5 bg-border" />

        {/* Logout */}
        <DropdownMenuItem
          className="cursor-pointer rounded-xl p-2.5 text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 focus:bg-rose-50 dark:focus:bg-rose-950/40 transition-colors"
          onClick={logout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span className="font-bold text-sm">Đăng xuất</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
