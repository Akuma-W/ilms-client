'use client';

import type { Class } from '@/types/class';
import { useParams, usePathname, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CLASS_SIDEBAR_NAV } from '@/config';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { DeadlineWidget } from './deadline-widget';
import useSidebarStore from '@/stores/sidebar-store';
import { useStarredClasses } from '../../hooks/use-starred-classes';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';
import { getClassTheme } from '@/lib/ui/utils';

interface ClassSidebarProps {
  initialStarredClasses?: {
    classes: Class[];
    total: number;
  };
}

export function ClassSidebar({ initialStarredClasses }: ClassSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();

  const { starredClasses, total } = useStarredClasses({ initialData: initialStarredClasses });
  const { isCollapsed, toggle } = useSidebarStore();
  const { user } = useCurrentUser();
  const isTeacher = user?.role === 'teacher';

  const classId = params?.id as string | undefined;

  const isGlobalNavActive = (itemHref: string) => {
    const url = new URL(itemHref, 'http://localhost');
    const itemPath = url.pathname;
    const itemTab = url.searchParams.get('tab');
    const currentTab = searchParams.get('tab');

    if (pathname !== itemPath) return false;
    if (itemTab) return itemTab === currentTab;
    return true;
  };

  return (
    <motion.div
      initial={false}
      animate={{ width: isCollapsed ? 76 : 272 }}
      className="h-full flex flex-col z-40 overflow-hidden bg-linear-to-b from-indigo-50/90 via-purple-50/75 to-slate-50/90 dark:from-slate-900/95 dark:via-purple-950/20 dark:to-slate-900/95 border-r border-indigo-200/70 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-xs transition-all duration-200 select-none shrink-0"
    >
      {/* Top Action Row: Header label & collapse toggle */}
      <div
        className={cn(
          'h-14 border-b border-indigo-200/70 dark:border-slate-800 flex items-center px-3 shrink-0',
          isCollapsed ? 'justify-center' : 'justify-between',
        )}
      >
        {!isCollapsed && (
          <span className="text-xs font-black uppercase tracking-wider text-indigo-950/80 dark:text-slate-200 truncate">
            {classId ? 'Không gian lớp học' : 'Điều hướng'}
          </span>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          className="size-8 rounded-lg text-indigo-900 dark:text-slate-200 hover:text-indigo-950 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800 border border-indigo-200/60 dark:border-slate-700 shadow-2xs transition-colors"
          title={isCollapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      {/* Main Independent Scrolling Navigation */}
      <ScrollArea className="flex-1 min-w-0 w-full py-3 px-2.5 [&_[data-slot=scroll-area-viewport]>div]:block! [&_[data-slot=scroll-area-viewport]>div]:w-full!">
        <div className="space-y-4 w-full min-w-0 overflow-hidden">
          {/* Active Class Context Banner */}
          {classId && (
            <div className="px-1 mb-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={isTeacher ? '/classes?tab=created' : '/classes?tab=joined'}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl text-xs font-bold text-indigo-950 dark:text-indigo-200 bg-indigo-100/70 dark:bg-indigo-950/40 hover:bg-white dark:hover:bg-slate-800 border border-indigo-200/80 dark:border-indigo-900/60 shadow-2xs transition-all group',
                      isCollapsed ? 'justify-center p-2.5' : 'px-3 py-2',
                    )}
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0 group-hover:-translate-x-0.5 transition-transform text-indigo-600 dark:text-indigo-400" />
                    {!isCollapsed && <span className="truncate">Đổi / Xem lớp khác</span>}
                  </Link>
                </TooltipTrigger>
                {isCollapsed && (
                  <TooltipContent side="right" className="bg-slate-900 text-white border-slate-800">
                    Đổi / Xem lớp khác
                  </TooltipContent>
                )}
              </Tooltip>
            </div>
          )}

          {/* Global Main Menu (Always accessible whether inside or outside a class) */}
          <div className="space-y-1">
            {!isCollapsed && (
              <h3 className="px-3 mb-2 text-[11px] font-black uppercase tracking-wider text-indigo-950/80 dark:text-slate-400">
                Menu chính
              </h3>
            )}

            {CLASS_SIDEBAR_NAV.map((item) => {
              const targetHref =
                item.href === '/classes?tab=joined' && isTeacher
                  ? '/classes?tab=created'
                  : item.href;
              const active = isGlobalNavActive(targetHref);
              return (
                <Tooltip key={item.label}>
                  <TooltipTrigger asChild>
                    <Link
                      href={targetHref}
                      className={cn(
                        'flex items-center gap-3 rounded-xl transition-all relative group',
                        isCollapsed ? 'justify-center p-2.5' : 'px-3 py-2.5',
                        active
                          ? 'bg-galaxy text-white shadow-md shadow-indigo-900/20 font-bold'
                          : 'text-slate-800 dark:text-slate-200 font-semibold hover:text-indigo-950 dark:hover:text-white hover:bg-white/75 dark:hover:bg-slate-800/80 hover:shadow-2xs',
                      )}
                    >
                      <item.icon
                        className={cn(
                          'w-4.5 h-4.5 shrink-0',
                          active ? 'text-white' : 'group-hover:scale-105 transition-transform',
                        )}
                      />
                      {!isCollapsed && <span className="text-sm font-bold">{item.label}</span>}
                    </Link>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent
                      side="right"
                      className="bg-slate-900 text-white border-slate-800"
                    >
                      {item.label}
                    </TooltipContent>
                  )}
                </Tooltip>
              );
            })}
          </div>

          <Separator className="bg-indigo-200/70 dark:bg-slate-800" />

          {/* Starred Classes Section */}
          <div className="space-y-2">
            {!isCollapsed ? (
              <div className="px-3 flex items-center justify-between">
                <h3 className="text-[11px] font-black uppercase tracking-wider text-indigo-950/80 dark:text-slate-400 flex items-center gap-1.5">
                  Lớp đã lưu
                  <span className="text-[10px] bg-white dark:bg-slate-800 text-indigo-950 dark:text-slate-200 border border-indigo-200 dark:border-slate-700 rounded-full px-2 py-0.2 font-black shadow-2xs">
                    {total}
                  </span>
                </h3>
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              </div>
            ) : (
              <div className="flex justify-center pb-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              </div>
            )}

            <div className="space-y-1">
              {total > 0 ? (
                starredClasses.map((cls) => {
                  const isCurrentClass = classId === cls.id;
                  const clsTheme = getClassTheme(cls);

                  return (
                    <Tooltip key={cls.id}>
                      <TooltipTrigger asChild>
                        <Link
                          href={`/classes/${cls.id}/overview`}
                          style={{ '--class-theme': clsTheme.hex } as React.CSSProperties}
                          className={cn(
                            'flex items-center w-full min-w-0 overflow-hidden rounded-xl transition-all group relative border border-transparent',
                            isCollapsed ? 'justify-center p-2' : 'px-2.5 py-2',
                            isCurrentClass
                              ? 'bg-white dark:bg-slate-800 border-indigo-300 dark:border-indigo-700 shadow-2xs text-indigo-950 dark:text-white font-bold'
                              : 'hover:bg-white/80 dark:hover:bg-slate-800/70 hover:shadow-2xs text-slate-800 dark:text-slate-200',
                          )}
                        >
                          <div
                            className={cn(
                              'size-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 transition-transform group-hover:scale-105 shadow-2xs',
                              'border border-(--class-theme) text-(--class-theme)',
                              isCurrentClass
                                ? 'bg-(--class-theme) text-white'
                                : 'bg-white dark:bg-slate-900',
                            )}
                          >
                            {cls.courseCode.slice(0, 3)}
                          </div>
                          {!isCollapsed && (
                            <div className="ml-2.5 min-w-0 flex-1 overflow-hidden">
                              <p
                                className={cn(
                                  'text-xs font-bold truncate',
                                  isCurrentClass
                                    ? 'text-indigo-950 dark:text-white'
                                    : 'text-slate-900 dark:text-slate-100',
                                )}
                              >
                                {cls.title}
                              </p>
                              <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 truncate">
                                {cls.courseCode}
                              </p>
                            </div>
                          )}
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent
                        side="right"
                        className="bg-slate-900 text-white border-slate-800"
                      >
                        {cls.title} ({cls.courseCode})
                      </TooltipContent>
                    </Tooltip>
                  );
                })
              ) : (
                <div className="px-3 py-2 text-xs font-semibold text-slate-500 text-center">
                  {!isCollapsed && 'Không có lớp nào'}
                </div>
              )}
            </div>
          </div>

          {/* Deadline Widget Section */}
          {!isCollapsed && (
            <>
              <Separator className="bg-indigo-200/70 dark:bg-slate-800" />
              <div className="px-1 pt-1 w-full max-w-full overflow-hidden">
                <h3 className="text-[11px] font-black uppercase tracking-wider text-indigo-950/80 dark:text-slate-400 mb-2 px-1 truncate">
                  {isTeacher ? 'Tiến độ & Cột mốc' : 'Hạn nộp sắp tới'}
                </h3>
                <Suspense
                  fallback={
                    <div className="h-10 w-full rounded-lg bg-white/70 dark:bg-slate-800/70 animate-pulse" />
                  }
                >
                  <DeadlineWidget classId={classId} />
                </Suspense>
              </div>
            </>
          )}
        </div>
      </ScrollArea>
    </motion.div>
  );
}
