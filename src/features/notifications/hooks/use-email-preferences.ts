'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { toast } from 'sonner';
import { notificationService } from '../services/notification.service';
import type {
  EmailNotificationCategoryKey,
  EmailNotificationPreferences,
} from '@/types/notification';

const DEFAULT_PREFERENCES: EmailNotificationPreferences = {
  emailEnabled: true,
  categories: {
    classMembership: true,
    assignmentsAndGrades: true,
    deadlinesAndReminders: true,
    discussionsAndMessages: false,
    systemAnnouncements: true,
  },
  updatedAt: null,
};

// Manages user email notification preferences via SWR with optimistic persistence
export function useEmailPreferences() {
  const [isSaving, setIsSaving] = useState(false);

  const { data, isLoading, mutate } = useSWR<EmailNotificationPreferences>(
    'notifications/preferences',
    () => notificationService.getEmailPreferences(),
    { revalidateOnFocus: false },
  );

  const preferences = data ?? DEFAULT_PREFERENCES;

  const updatePreferences = async (patch: {
    emailEnabled?: boolean;
    categories?: Partial<Record<EmailNotificationCategoryKey, boolean>>;
  }) => {
    const optimistic: EmailNotificationPreferences = {
      ...preferences,
      emailEnabled:
        patch.emailEnabled !== undefined ? patch.emailEnabled : preferences.emailEnabled,
      categories: {
        ...preferences.categories,
        ...(patch.categories ?? {}),
      },
    };

    setIsSaving(true);
    try {
      await mutate(async () => notificationService.updateEmailPreferences(patch), {
        optimisticData: optimistic,
        rollbackOnError: true,
        revalidate: false,
      });
      toast.success('Đã cập nhật cài đặt thông báo Email');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể lưu cài đặt thông báo Email');
    } finally {
      setIsSaving(false);
    }
  };

  return {
    preferences,
    isLoading,
    isSaving,
    updatePreferences,
  };
}
