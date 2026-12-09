'use client';

import { useState } from 'react';
import { Bell, KeyRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EmailNotificationSettingsCard } from '@/features/notifications/components/email-notification-settings-card';
import { ChangePasswordCard } from './change-password-card';

export type ProfileSettingsSection = 'notifications' | 'password';

interface ProfileSettingsTabProps {
  initialSection?: string;
  onSectionChange?: (section: ProfileSettingsSection) => void;
}

const SETTINGS_NAV_ITEMS: {
  id: ProfileSettingsSection;
  label: string;
  description: string;
  icon: typeof Bell;
}[] = [
  {
    id: 'notifications',
    label: 'Thông báo',
    description: 'Tùy chỉnh nhận email hệ thống',
    icon: Bell,
  },
  {
    id: 'password',
    label: 'Mật khẩu',
    description: 'Đổi mật khẩu bảo mật tài khoản',
    icon: KeyRound,
  },
];

function resolveSettingsSection(raw?: string): ProfileSettingsSection {
  return raw === 'password' ? 'password' : 'notifications';
}

// Renders Profile settings workspace with left navigation sidebar for Notifications and Password
export function ProfileSettingsTab({ initialSection, onSectionChange }: ProfileSettingsTabProps) {
  const [sectionState, setSectionState] = useState<{
    syncedProp?: string;
    value: ProfileSettingsSection;
  }>(() => ({
    syncedProp: initialSection,
    value: resolveSettingsSection(initialSection),
  }));

  const section =
    sectionState.syncedProp !== initialSection
      ? resolveSettingsSection(initialSection)
      : sectionState.value;

  const handleSelect = (next: ProfileSettingsSection) => {
    setSectionState({ syncedProp: initialSection, value: next });
    onSectionChange?.(next);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      <aside className="md:col-span-4 lg:col-span-3 rounded-2xl border border-border bg-card p-2 space-y-1 shadow-xs">
        {SETTINGS_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={cn(
                'w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all',
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-foreground hover:bg-muted/70',
              )}
            >
              <Icon
                className={cn('size-4 shrink-0', isActive ? 'text-white' : 'text-muted-foreground')}
              />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold leading-tight">{item.label}</p>
                <p
                  className={cn(
                    'text-[11px] truncate mt-0.5',
                    isActive ? 'text-indigo-100' : 'text-muted-foreground',
                  )}
                >
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </aside>

      <div className="md:col-span-8 lg:col-span-9 min-w-0">
        {section === 'notifications' ? <EmailNotificationSettingsCard /> : <ChangePasswordCard />}
      </div>
    </div>
  );
}
