'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/types/user';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';
import { ProfileHeader } from '@/features/user/components/profile-header';
import { ProfileInfoCard } from '@/features/user/components/profile-info-card';
import { LearningProgressTab } from '@/features/user/components/learning-progress-tab';
import {
  ProfileSettingsTab,
  type ProfileSettingsSection,
} from '@/features/user/components/profile-settings-tab';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Award, BookOpen, KeyRound, Loader2, User as UserIcon } from 'lucide-react';

type ProfileTabKey = 'info' | 'classes' | 'settings';

interface ProfileClientProps {
  initialUser: User;
  initialTab?: string;
  initialSection?: string;
}

function resolveProfileTab(raw?: string): ProfileTabKey {
  if (raw === 'settings' || raw === 'classes' || raw === 'info') {
    return raw;
  }
  return 'info';
}

export function ProfileClient({ initialUser, initialTab, initialSection }: ProfileClientProps) {
  const router = useRouter();
  const [tabState, setTabState] = useState<{
    syncedProp?: string;
    value: ProfileTabKey;
  }>(() => ({
    syncedProp: initialTab,
    value: resolveProfileTab(initialTab),
  }));

  const activeTab =
    tabState.syncedProp !== initialTab ? resolveProfileTab(initialTab) : tabState.value;

  const handleTabChange = (nextTabRaw: string) => {
    const nextTab = resolveProfileTab(nextTabRaw);
    setTabState({ syncedProp: initialTab, value: nextTab });
    const query =
      nextTab === 'settings' && initialSection
        ? `/profile?tab=settings&section=${encodeURIComponent(initialSection)}`
        : `/profile?tab=${nextTab}`;
    router.replace(query, { scroll: false });
  };

  const handleSettingsSectionChange = (section: ProfileSettingsSection) => {
    router.replace(`/profile?tab=settings&section=${section}`, { scroll: false });
  };

  const { user, isLoading, mutateUser } = useCurrentUser({
    initialUser,
  });

  const currentUser = user || initialUser;
  const isStudent = currentUser.role === 'student';

  if (isLoading && !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="size-8 animate-spin text-indigo-600 dark:text-indigo-400 mb-3" />
        <p className="text-muted-foreground text-xs sm:text-sm">Đang tải thông tin hồ sơ...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Persistent Profile Header: Avatar, Name, Email, Role, School, Joined Date */}
        <ProfileHeader user={currentUser} mutateUser={mutateUser} />

        {/* Tab Navigation Hub with URL query tag sync */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full space-y-6">
          <TabsList className="bg-card border border-border p-1 rounded-2xl shadow-xs inline-flex h-auto">
            {/* TAB 1: Thông tin cá nhân */}
            <TabsTrigger
              value="info"
              className="gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all"
            >
              <UserIcon className="size-4" />
              <span>Thông tin cá nhân</span>
            </TabsTrigger>

            {/* TAB 2: Tiến độ học tập / Quản lý lớp học */}
            <TabsTrigger
              value="classes"
              className="gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all"
            >
              {isStudent ? <Award className="size-4" /> : <BookOpen className="size-4" />}
              <span>{isStudent ? 'Tiến độ học tập' : 'Quản lý lớp học'}</span>
            </TabsTrigger>

            {/* TAB 3: Cài đặt */}
            <TabsTrigger
              value="settings"
              className="gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold data-[state=active]:bg-indigo-600 data-[state=active]:text-white transition-all"
            >
              <KeyRound className="size-4" />
              <span>Cài đặt</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: PROFILE INFORMATION */}
          <TabsContent value="info" className="space-y-4 focus-visible:outline-hidden">
            <ProfileInfoCard user={currentUser} mutateUser={mutateUser} />
          </TabsContent>

          {/* TAB 2: LEARNING PROGRESS / CLASS MANAGEMENT */}
          <TabsContent value="classes" className="space-y-4 focus-visible:outline-hidden">
            <LearningProgressTab user={currentUser} />
          </TabsContent>

          {/* TAB 3: SETTINGS SIDEBAR (NOTIFICATIONS & PASSWORD) */}
          <TabsContent value="settings" className="space-y-4 focus-visible:outline-hidden">
            <ProfileSettingsTab
              initialSection={initialSection}
              onSectionChange={handleSettingsSectionChange}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
