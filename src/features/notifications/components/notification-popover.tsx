'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCheck, Settings, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NotificationItem } from './notification-item';
import { NotificationEmpty } from './notification-empty';
import { useNotifications } from '../hooks/use-notifications';
import type { NotificationItemType } from '@/types/notification';

interface NotificationPopoverProps {
  onClose?: () => void;
}

export function NotificationPopover({ onClose }: NotificationPopoverProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    isLoading,
  } = useNotifications();

  const unreadItems = notifications.filter((item) => !item.isRead);

  return (
    <div className="w-92 sm:w-105 flex flex-col bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/80 backdrop-blur-xs">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Thông báo</h3>
          {unreadCount > 0 && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
              {unreadCount} mới
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void markAllAsRead()}
              className="h-7 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 px-2"
            >
              <CheckCheck className="w-3.5 h-3.5 mr-1 text-cyan-600 dark:text-cyan-400" />
              Đã đọc
            </Button>
          )}
          {notifications.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void clearAllNotifications()}
              className="h-7 text-xs text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-2"
              title="Xóa tất cả thông báo"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              Xóa hết
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="size-7 text-slate-400 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            title="Cài đặt thông báo Email"
          >
            <Link href="/profile?tab=settings&section=notifications" onClick={() => onClose?.()}>
              <Settings className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Tabs Filter */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as 'all' | 'unread')}
        className="w-full"
      >
        <div className="px-4 pt-2.5 pb-1 border-b border-slate-100 dark:border-slate-800">
          <TabsList className="grid w-full grid-cols-2 h-8 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
            <TabsTrigger
              value="all"
              className="text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:shadow-xs rounded-md"
            >
              Tất cả ({notifications.length})
            </TabsTrigger>
            <TabsTrigger
              value="unread"
              className="text-xs font-semibold data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:shadow-xs rounded-md"
            >
              Chưa đọc ({unreadCount})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Content List */}
        <ScrollArea className="h-90 max-h-[60vh]">
          <TabsContent value="all" className="m-0 focus-visible:outline-hidden">
            {activeTab === 'all' &&
              (isLoading && notifications.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Đang tải thông báo...
                </div>
              ) : notifications.length === 0 ? (
                <NotificationEmpty />
              ) : (
                notifications.map((item: NotificationItemType) => (
                  <NotificationItem
                    key={item.id}
                    item={item}
                    onRead={markAsRead}
                    onDelete={deleteNotification}
                    onClosePopover={onClose}
                  />
                ))
              ))}
          </TabsContent>

          <TabsContent value="unread" className="m-0 focus-visible:outline-hidden">
            {activeTab === 'unread' &&
              (unreadItems.length === 0 ? (
                <NotificationEmpty
                  message="Không có thông báo chưa đọc"
                  description="Bạn đã hoàn thành và đọc hết các thông báo mới!"
                />
              ) : (
                unreadItems.map((item: NotificationItemType) => (
                  <NotificationItem
                    key={item.id}
                    item={item}
                    onRead={markAsRead}
                    onDelete={deleteNotification}
                    onClosePopover={onClose}
                  />
                ))
              ))}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
