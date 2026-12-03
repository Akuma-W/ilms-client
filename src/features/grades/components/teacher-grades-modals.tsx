'use client';

import { AttendanceSummaryDrawer } from './attendance-summary-drawer';
import { CalculateAttendanceModal } from './calculate-attendance-modal';
import { CategoryManagementModal } from './category-management-modal';
import { GradeBreakdownModal } from './grade-breakdown-modal';
import { PublishGradesModal } from './publish-grades-modal';
import { SyncGradesModal } from './sync-grades-modal';
import type { GradeCategory } from '@/types/grade';

interface TeacherGradesModalsProps {
  classId: string;
  categories: GradeCategory[];
  isArchived: boolean;
  isCategoryModalOpen: boolean;
  setIsCategoryModalOpen: (open: boolean) => void;
  isAttendanceModalOpen: boolean;
  setIsAttendanceModalOpen: (open: boolean) => void;
  attendanceTargetCategoryId: string;
  isSyncModalOpen: boolean;
  setIsSyncModalOpen: (open: boolean) => void;
  syncTargetCategoryId: string;
  isAttendanceDrawerOpen: boolean;
  setIsAttendanceDrawerOpen: (open: boolean) => void;
  breakdownModal: {
    isOpen: boolean;
    categoryId: string;
    categoryName: string;
    studentId: string;
    studentName: string;
  };
  onCloseBreakdown: () => void;
  publishModal: {
    isOpen: boolean;
    categoryId?: string;
    categoryName?: string;
    unpublishedCount: number;
  };
  onClosePublish: () => void;
  onSaveCategories?: (
    updated: {
      id?: string;
      name: string;
      weightPercent: number;
      orderIndex?: number;
      isDeleted?: boolean;
      sourceType?: GradeCategory['sourceType'];
      sourceId?: string | null;
      config?: GradeCategory['config'];
    }[],
  ) => Promise<void>;
  onRefresh?: () => Promise<void>;
}

// Coordinates configuration, sync, calculation, summary drawer, and breakdown modals
export function TeacherGradesModals({
  classId,
  categories,
  isArchived,
  isCategoryModalOpen,
  setIsCategoryModalOpen,
  isAttendanceModalOpen,
  setIsAttendanceModalOpen,
  attendanceTargetCategoryId,
  isSyncModalOpen,
  setIsSyncModalOpen,
  syncTargetCategoryId,
  isAttendanceDrawerOpen,
  setIsAttendanceDrawerOpen,
  breakdownModal,
  onCloseBreakdown,
  publishModal,
  onClosePublish,
  onSaveCategories,
  onRefresh,
}: TeacherGradesModalsProps) {
  return (
    <>
      {onSaveCategories && !isArchived && (
        <CategoryManagementModal
          classId={classId}
          isOpen={isCategoryModalOpen}
          onOpenChange={setIsCategoryModalOpen}
          categories={categories}
          onSaveCategories={onSaveCategories}
        />
      )}

      {classId && (
        <>
          <CalculateAttendanceModal
            classId={classId}
            categories={categories}
            isOpen={isAttendanceModalOpen}
            onOpenChange={setIsAttendanceModalOpen}
            onSuccess={onRefresh}
            defaultCategoryId={attendanceTargetCategoryId}
            onChangeCalculationType={() => setIsCategoryModalOpen(true)}
          />

          <SyncGradesModal
            classId={classId}
            categories={categories}
            isOpen={isSyncModalOpen}
            onOpenChange={setIsSyncModalOpen}
            onSuccess={onRefresh}
            defaultCategoryId={syncTargetCategoryId}
            onChangeCalculationType={() => setIsCategoryModalOpen(true)}
          />

          <AttendanceSummaryDrawer
            classId={classId}
            isOpen={isAttendanceDrawerOpen}
            onOpenChange={setIsAttendanceDrawerOpen}
          />

          <GradeBreakdownModal
            classId={classId}
            categoryId={breakdownModal.categoryId}
            categoryName={breakdownModal.categoryName}
            studentId={breakdownModal.studentId}
            studentName={breakdownModal.studentName}
            isOpen={breakdownModal.isOpen}
            onOpenChange={(open) => !open && onCloseBreakdown()}
          />

          <PublishGradesModal
            classId={classId}
            isOpen={publishModal.isOpen}
            onOpenChange={(open) => !open && onClosePublish()}
            categoryId={publishModal.categoryId}
            categoryName={publishModal.categoryName}
            unpublishedCount={publishModal.unpublishedCount}
            onPublished={onRefresh}
          />
        </>
      )}
    </>
  );
}
