'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CLASSES_FILTER_TABS } from '@/config';
import { DebouncedSearchBar } from '@/components/shared/debounced-search-bar';
import { CreateClassModal } from '@/features/classes/components/modals/create-class-modal';
import { FindClassModal } from '@/features/classes/components/modals/find-class-modal';
import { cn } from '@/lib/utils';
import { ClassTabs } from '@/types/enum';
import type { PaginatedResult } from '@/types/api';
import type { Class, ClassParams } from '@/types/class';
import { School } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { ClassList } from '@/features/classes/components/ui/class-list';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';
import { SubjectFilterCombobox } from '@/features/subjects/components/subject-filter-combobox';
import { UrgentAlertsSection } from '@/features/notifications/components/urgent-alerts-section';

interface ClassesClientProps {
  initialData: PaginatedResult<Class> | null;
  initialParams: ClassParams;
}

export default function ClassesClient({ initialData, initialParams }: ClassesClientProps) {
  const { user } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const tab = Object.values(ClassTabs).includes(searchParams.get('tab') as ClassTabs)
    ? (searchParams.get('tab') as ClassTabs)
    : initialParams.tab || ClassTabs.DISCOVERY;
  const search = searchParams.get('search') ?? initialParams.search ?? '';
  const subjectId = searchParams.get('subjectId') ?? initialParams.subjectId ?? undefined;
  const joinCode = searchParams.get('joinCode') ?? undefined;
  const page = Number(searchParams.get('page') ?? initialParams.page);
  const limit = Number(searchParams.get('limit') ?? initialParams.limit);

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParamsString);

      Object.entries(updates).forEach(([key, value]) => {
        if (value === '' || value === null) {
          params.delete(key);
        } else params.set(key, value);
      });

      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, searchParamsString, pathname],
  );

  const handleTabChange = useCallback(
    (nextTab: ClassTabs) => {
      if (nextTab === tab) return;

      updateParams({ tab: String(nextTab), page: '1', search: '' });
    },
    [updateParams, tab],
  );

  const handleSearch = useCallback(
    (value: string) => {
      updateParams({ search: value, page: null });
    },
    [updateParams],
  );

  const handleSubjectChange = useCallback(
    (nextSubjectId: string | null) => {
      updateParams({ subjectId: nextSubjectId, page: '1' });
    },
    [updateParams],
  );

  const handlePageChange = useCallback(
    (p: number) => {
      updateParams({ page: String(p) });
    },
    [updateParams],
  );

  const listParams = useMemo(
    () => ({ tab, search, page, limit, subjectId, role: user?.role, userId: user?.id }),
    [tab, search, page, limit, subjectId, user?.role, user?.id],
  );

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Page Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-black tracking-tight text-foreground">Danh sách lớp học</h1>
        <h2 className="font-semibold text-muted-foreground">
          Xin chào{' '}
          <span
            className={
              user?.role === 'teacher' ? 'text-primary font-bold' : 'text-emerald-600 font-bold'
            }
          >
            {user?.role === 'teacher' ? 'giảng viên ' : 'sinh viên '}
          </span>
          <span className="text-foreground font-bold text-[18px]">{user?.fullName}</span>
        </h2>
        <div className="space-y-2">
          <p className="text-muted-foreground text-md font-medium">
            Quản lý và khám phá các lớp học tại
          </p>
          <div className="flex items-center gap-2 text-primary font-black text-[12px] uppercase tracking-[0.2em] mb-2">
            <School className="w-3.5 h-3.5" />
            {user?.school?.name} ({user?.school?.shortname})
          </div>
        </div>
      </div>

      {/* 24h Urgent Action Alerts Section */}
      <UrgentAlertsSection />

      {/* Search, Subject Filter & Action Modals */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3.5">
        <div className="relative flex-1">
          <DebouncedSearchBar
            value={search}
            onSearch={handleSearch}
            placeholder="Tìm lớp học bằng tên lớp, tên giảng viên, môn học..."
          />
        </div>

        {/* Searchable Subject Combobox */}
        <div className="shrink-0">
          <SubjectFilterCombobox
            selectedSubjectId={subjectId}
            onSelectSubject={handleSubjectChange}
          />
        </div>

        {/* Action Modals */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Find Class by Code */}
          <FindClassModal
            defaultCode={joinCode}
            onCloseComplete={() => {
              if (joinCode) {
                updateParams({ joinCode: null });
              }
            }}
          />
          {/* Create Class (Teacher) */}
          {user?.role === 'teacher' && <CreateClassModal />}
        </div>
      </div>

      {/* Tabs Section */}
      <Tabs
        value={tab}
        onValueChange={(value) => handleTabChange(value as ClassTabs)}
        className="space-y-10"
      >
        <div className="overflow-x-auto no-scrollbar">
          <TabsList className="bg-transparent h-auto">
            {CLASSES_FILTER_TABS.filter(
              (tabItem) => !(user?.role !== 'teacher' && tabItem.value === 'created'),
            ).map((tabItem) => (
              <TabsTrigger
                key={tabItem.value}
                value={tabItem.value}
                className={cn(
                  'p-4 bg-transparent rounded-none font-bold text-base transition-all duration-200 cursor-pointer',
                  'text-gray-400 hover:text-gray-600 active:text-primary',
                  'data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-b-primary',
                )}
              >
                {tabItem.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Class List */}
        <TabsContent value={tab} className="mt-0">
          <ClassList
            key={tab}
            initialData={tab === (initialParams.tab || ClassTabs.DISCOVERY) ? initialData : null}
            params={listParams}
            onPageChange={handlePageChange}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
