'use client';

import { Mail, ShieldAlert, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { useEmailPreferences } from '../hooks/use-email-preferences';
import type { EmailNotificationCategoryKey } from '@/types/notification';

const EMAIL_CATEGORY_ITEMS: {
  key: EmailNotificationCategoryKey;
  title: string;
  description: string;
}[] = [
  {
    key: 'classMembership',
    title: 'Lớp học & Tham gia lớp',
    description: 'Thông báo yêu cầu vào lớp, phê duyệt hoặc từ chối tham gia lớp học.',
  },
  {
    key: 'assignmentsAndGrades',
    title: 'Bài tập, Trắc nghiệm & Điểm số',
    description: 'Bài tập mới được giao, bài quiz mới mở, kết quả chấm bài và công bố điểm.',
  },
  {
    key: 'deadlinesAndReminders',
    title: 'Nhắc hạn & Lịch học trực tuyến',
    description: 'Nhắc hạn nộp bài sắp đến và nhắc lịch buổi học trực tuyến sắp diễn ra.',
  },
  {
    key: 'discussionsAndMessages',
    title: 'Diễn đàn & Tin nhắn ngoại tuyến',
    description: 'Phản hồi mới trên diễn đàn lớp học và tin nhắn trò chuyện khi bạn ngoại tuyến.',
  },
  {
    key: 'systemAnnouncements',
    title: 'Thông báo hệ thống & Quản trị',
    description: 'Thông báo chung từ quản trị viên, nhà trường và cập nhật vận hành hệ thống.',
  },
];

// Renders user email notification master switch and 5 granular category toggles
export function EmailNotificationSettingsCard() {
  const { preferences, isLoading, isSaving, updatePreferences } = useEmailPreferences();

  if (isLoading) {
    return (
      <Card className="border-border shadow-xs">
        <CardHeader>
          <Skeleton className="h-5 w-52" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border shadow-xs">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Mail className="size-4 text-primary" />
            <span>Cài đặt Thông báo Email</span>
            {isSaving && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
          </CardTitle>
          <CardDescription className="text-xs">
            Quản lý việc nhận email tự động từ hệ thống và tùy chọn từng loại thông báo.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Master switch */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-primary/20 bg-primary/5 p-3.5">
          <div className="space-y-0.5">
            <Label htmlFor="email-master-toggle" className="text-sm font-semibold cursor-pointer">
              Nhận thông báo qua Email
            </Label>
            <p className="text-xs text-muted-foreground">
              {preferences.emailEnabled
                ? 'Đang bật gửi email theo các nhóm thông báo bạn đã chọn bên dưới.'
                : 'Đang tạm tắt toàn bộ email thông báo (các thông báo trong ứng dụng vẫn hoạt động).'}
            </p>
          </div>
          <Switch
            id="email-master-toggle"
            checked={preferences.emailEnabled}
            disabled={isSaving}
            onCheckedChange={(checked) => void updatePreferences({ emailEnabled: checked })}
          />
        </div>

        {/* Granular 5 categories */}
        <div
          className={cn(
            'space-y-2.5 transition-opacity',
            !preferences.emailEnabled && 'opacity-50 pointer-events-none select-none',
          )}
          aria-disabled={!preferences.emailEnabled}
        >
          {EMAIL_CATEGORY_ITEMS.map((item) => {
            const checked = preferences.categories[item.key];
            const switchId = `email-cat-${item.key}`;
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-xl border border-border/80 bg-muted/20 p-3"
              >
                <div className="space-y-0.5">
                  <Label
                    htmlFor={switchId}
                    className="text-xs sm:text-sm font-medium cursor-pointer"
                  >
                    {item.title}
                  </Label>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <Switch
                  id={switchId}
                  checked={checked}
                  disabled={!preferences.emailEnabled || isSaving}
                  onCheckedChange={(val) =>
                    void updatePreferences({ categories: { [item.key]: val } })
                  }
                />
              </div>
            );
          })}
        </div>

        {/* Security exception disclaimer */}
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs text-muted-foreground">
          <ShieldAlert className="size-4 text-amber-500 shrink-0 mt-0.5" />
          <p>
            Các email bảo mật quan trọng (mã OTP đăng ký, khôi phục mật khẩu, cảnh báo khóa hoặc
            đình chỉ tài khoản) luôn được gửi bất kể cài đặt này.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
