'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn, Menu, MessageCircle, UserPlus } from 'lucide-react';
import { NotificationBell } from '@/features/notifications/components/notification-bell';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';
import { logoutAction } from '@/features/auth/actions/logout.action';
import type { User } from '@/types/user';
import { Logo } from '../common/logo';
import { ThemeToggle } from '../common/theme-toggle';
import { MobileSidebar } from '../layout/mobile-sidebar';
import { Button } from '../ui/button';
import { Sheet, SheetTrigger } from '../ui/sheet';
import { AvatarDropdown } from './avatar-dropdown';
import { AvatarSkeleton } from './avatar-skeleton';

interface HeaderProps {
  initialUser?: User | null;
}

export function Header({ initialUser }: HeaderProps) {
  const router = useRouter();
  const { user, isLoading, mutateUser } = useCurrentUser({
    initialUser,
  });

  const handleLogout = async () => {
    try {
      await logoutAction();
    } catch {
      // Ignore network errors during logout
    }

    await mutateUser(null, false);
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-indigo-100/80 dark:border-slate-800 bg-linear-to-r from-sky-100/95 via-indigo-100/90 to-purple-100/95 dark:from-slate-950/95 dark:via-indigo-950/90 dark:to-slate-950/95 text-slate-800 dark:text-slate-100 shadow-xs backdrop-blur-md h-16 transition-colors">
      {/* Subtle Galaxy Accent Border Line */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-linear-to-r from-cyan-500 via-indigo-500 to-purple-500 opacity-80 pointer-events-none" />

      <div className="container mx-auto flex h-full px-4 max-w-7xl items-center justify-between">
        <Logo variant="light" withText withSlogan className="hidden sm:flex" />
        <Logo variant="light" withText size="md" className="flex sm:hidden" />

        {/* Toolbar Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle className="hidden sm:inline-flex" />

          {isLoading ? (
            <AvatarSkeleton />
          ) : !user ? (
            <div className="hidden sm:flex items-center gap-2.5">
              <Link href="/login">
                <Button
                  variant="secondary"
                  className="border border-indigo-400 dark:border-indigo-700 hover:bg-indigo-100/80 dark:hover:bg-indigo-950 text-indigo-800 dark:text-indigo-200 font-bold shadow-xs px-4 h-9.5 rounded-xl transition-all"
                >
                  <LogIn className="w-4 h-4 mr-1.5 text-indigo-600 dark:text-indigo-400" />
                  Đăng nhập
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  variant="default"
                  className="bg-linear-to-r from-blue-800 via-indigo-800 to-purple-800 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white font-extrabold shadow-md shadow-indigo-500/25 px-4.5 h-9.5 rounded-xl transition-all"
                >
                  <UserPlus className="w-4 h-4 mr-1.5" />
                  Đăng ký
                </Button>
              </Link>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2.5">
              <NotificationBell />
              <Button
                variant="ghost"
                size="icon"
                className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 size-9 rounded-xl transition-all"
                title="Tin nhắn"
              >
                <MessageCircle className="w-4.5 h-4.5" />
              </Button>
              <AvatarDropdown user={user} onLogout={handleLogout} />
            </div>
          )}

          {/* Mobile Navigation Drawer Trigger */}
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800 size-9 rounded-xl"
              >
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <MobileSidebar user={user} logout={handleLogout} />
          </Sheet>
        </div>
      </div>
    </header>
  );
}
