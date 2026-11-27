'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSWRConfig } from 'swr';
import {
  Archive,
  ArchiveRestore,
  BookOpen,
  Calendar,
  Globe,
  GraduationCap,
  Info,
  Pencil,
  QrCode,
  Trash2,
  User2,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ConfirmDeleteModal } from '@/components/common/confirm-delete-modal';
import { InfoItem } from '@/features/classes/components/items/info-item';
import { classService } from '@/features/classes/services/class.service';
import { EditClassModal } from '../modals/edit-class-modal';
import { ArchiveClassDialog } from '../modals/archive-class-dialog';
import { ClassQrModal } from '../modals/class-qr-modal';
import { getClassTheme, getSubjectTheme } from '@/lib/ui/utils';
import { cn } from '@/lib/utils';
import type { Class } from '@/types/class';
import type { User } from '@/types/user';

interface TeacherClassInfoProps {
  classData: Class;
  userData: User;
  onClassUpdated?: (updated: Class) => void;
}

export function TeacherClassInfo({ classData, userData, onClassUpdated }: TeacherClassInfoProps) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [currentClass, setCurrentClass] = useState<Class>(classData);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const classTheme = getClassTheme(currentClass);
  const subjectTheme = getSubjectTheme(currentClass?.subject);
  const studentCount = currentClass.totalStudents ?? 0;

  const handleClassUpdated = (updated: Class) => {
    setCurrentClass(updated);
    onClassUpdated?.(updated);
  };

  const handleToggleArchive = async () => {
    setIsArchiving(true);
    try {
      const isCurrentlyArchived = Boolean(currentClass.isArchived);
      const res = isCurrentlyArchived
        ? await classService.unarchiveClass(currentClass.id)
        : await classService.archiveClass(currentClass.id);

      if (res && res.success === false) {
        throw new Error(res.message || 'Thao tác thất bại');
      }

      const updated = { ...currentClass, isArchived: !isCurrentlyArchived };
      setCurrentClass(updated);
      onClassUpdated?.(updated);
      await mutate(() => true, undefined, { revalidate: true });
      toast.success(
        isCurrentlyArchived ? 'Đã mở lại lớp học thành công.' : 'Đã lưu trữ lớp học thành công.',
      );
      setIsArchiveModalOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Thao tác thất bại. Vui lòng thử lại sau.',
      );
    } finally {
      setIsArchiving(false);
    }
  };

  const handleDeleteClass = async () => {
    setIsDeleting(true);
    try {
      const res = await classService.deleteClass(currentClass.id);
      if (res && res.success === false) {
        throw new Error(res.message || 'Xóa lớp học thất bại');
      }
      await mutate(() => true, undefined, { revalidate: true });
      toast.success('Lớp học đã được xóa vĩnh viễn thành công.');
      setIsDeleteModalOpen(false);
      router.refresh();
      router.replace('/classes?tab=created');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Xóa lớp học thất bại. Vui lòng thử lại sau.',
      );
      setIsDeleting(false);
    }
  };

  const classInfoItems = [
    {
      icon: Calendar,
      label: 'Học kỳ & Năm học',
      value: currentClass.semester,
      subtleBg: classTheme.subtleBg,
      iconClass: classTheme.icon,
    },
    {
      icon: BookOpen,
      label: 'Mã lớp học',
      value: currentClass.courseCode,
      subtleBg: classTheme.subtleBg,
      iconClass: classTheme.icon,
    },
    {
      icon: GraduationCap,
      label: 'Môn học',
      value: currentClass.subjectRef
        ? `[${currentClass.subjectRef.code}] ${currentClass.subjectRef.name} (${currentClass.subjectRef.credits} tín chỉ)`
        : currentClass.subject,
      subtleBg: subjectTheme.subtleBg,
      iconClass: subjectTheme.icon,
    },
    {
      icon: Users,
      label: 'Sĩ số học sinh',
      value: `${studentCount} / ${currentClass.maxStudents ?? 60} sinh viên`,
      subtleBg: classTheme.subtleBg,
      iconClass: classTheme.icon,
    },
    {
      icon: Globe,
      label: 'Chế độ lớp học',
      value: currentClass.isPrivate ? 'Riêng tư' : 'Công khai',
      subtleBg: classTheme.subtleBg,
      iconClass: classTheme.icon,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Teacher Management Control Center */}
      <div className="p-5 rounded-2xl border border-primary/20 bg-primary/5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="space-y-0.5 text-center sm:text-left">
          <h3 className="font-bold text-foreground">Bảng quản trị lớp học</h3>
          <p className="text-sm text-muted-foreground">
            Bạn đang quản lý lớp với vai trò{' '}
            {userData.role === 'admin' ? (
              <span className="text-red-600 font-semibold">Quản trị viên</span>
            ) : (
              <span className="text-foreground font-semibold">Giảng viên phụ trách</span>
            )}
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentClass.courseCode && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsQrModalOpen(true)}
              className="border-cyan-500/30 text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20 font-semibold h-9 px-3.5 text-sm rounded-xl gap-1.5 shadow-xs"
            >
              <QrCode className="size-3.5" />
              <span>Mã QR lớp</span>
            </Button>
          )}

          <Button
            type="button"
            onClick={() => setIsEditModalOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-9 px-4 text-sm rounded-xl gap-1.5 shadow-xs"
          >
            <Pencil className="size-3.5" />
            <span>Sửa thông tin</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setIsArchiveModalOpen(true)}
            className={cn(
              'text-sm font-semibold h-9 px-3.5 rounded-xl gap-1.5 shadow-xs transition-colors',
              currentClass.isArchived
                ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10 hover:bg-emerald-500/20'
                : 'border-amber-500/30 text-amber-600 bg-amber-500/10 hover:bg-amber-500/20',
            )}
          >
            {currentClass.isArchived ? (
              <>
                <ArchiveRestore className="size-3.5" />
                <span>Mở lại lớp</span>
              </>
            ) : (
              <>
                <Archive className="size-3.5" />
                <span>Lưu trữ lớp</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={() => setIsDeleteModalOpen(true)}
            className="font-semibold h-9 px-3 text-sm rounded-xl gap-1.5 shadow-xs"
          >
            <Trash2 className="size-3.5" />
            <span>Xóa lớp</span>
          </Button>
        </div>
      </div>

      {/* 2. Teacher Profile Card */}
      <Card className="rounded-2xl border border-border shadow-xs overflow-hidden pt-0">
        <CardHeader className="bg-slate-100 dark:bg-slate-800/80 border-b border-border/80 px-5 h-14">
          <CardTitle className="text-base font-bold text-foreground flex items-center gap-2 py-4">
            <User2 className="size-4 text-primary" />
            <span>Thông tin bản thân tại lớp</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <Avatar className="size-16 rounded-2xl border border-primary/20 shrink-0 overflow-hidden shadow-2xs">
              <AvatarImage
                src={userData.avatar || undefined}
                alt={userData.fullName}
                className="object-cover size-full rounded-2xl"
              />
              <AvatarFallback className="rounded-2xl bg-primary/10 text-primary font-bold text-xl">
                {userData.fullName?.charAt(0) || <User2 className="size-6" />}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 space-y-2 text-center sm:text-left">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-foreground">{userData.fullName}</h3>
                <p className="text-xs text-muted-foreground">{userData.email}</p>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary font-semibold">
                  Vai trò: Giảng viên chủ nhiệm
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-muted text-foreground font-medium">
                  Mã lớp: <strong>{currentClass.courseCode}</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-muted text-muted-foreground">
                  Sĩ số: {studentCount} sinh viên
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Class Overview Details Card */}
      <Card className="rounded-2xl border border-border shadow-xs overflow-hidden pt-0">
        <CardHeader className="bg-slate-100 dark:bg-slate-800/80 border-b border-border/80 px-5 h-14">
          <CardTitle className="text-base font-bold text-foreground flex items-center gap-2 py-4">
            <Info className="size-4 text-primary" />
            <span>Thông tin chi tiết môn học</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {currentClass.description && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Mô tả môn học
              </h4>
              <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                {currentClass.description}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
            {classInfoItems.map((item, index) => (
              <InfoItem
                key={index}
                icon={item.icon}
                label={item.label}
                value={item.value}
                subtleBg={item.subtleBg}
                iconClass={item.iconClass}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Class Modal */}
      <EditClassModal
        isOpen={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        classData={currentClass}
        onSuccess={handleClassUpdated}
      />

      {/* Archive / Unarchive Class Modal */}
      <ArchiveClassDialog
        isOpen={isArchiveModalOpen}
        onOpenChange={setIsArchiveModalOpen}
        isArchived={Boolean(currentClass.isArchived)}
        isArchiving={isArchiving}
        onConfirm={handleToggleArchive}
      />

      {/* Delete Class Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title="Xác nhận xóa lớp học vĩnh viễn"
        description={
          studentCount > 0
            ? `Cảnh báo: Lớp học hiện có ${studentCount} sinh viên. Nếu xóa, toàn bộ dữ liệu bài tập, bài nộp và bảng điểm sẽ bị mất vĩnh viễn. Chúng tôi khuyến nghị bạn nên Lưu trữ lớp thay vì Xóa.`
            : `Hành động này không thể hoàn tác. Toàn bộ dữ liệu của lớp "${currentClass.title}" sẽ bị xóa vĩnh viễn.`
        }
        itemTypeLabel="lớp học"
        itemName={currentClass.title}
        isDeleting={isDeleting}
        onConfirm={handleDeleteClass}
      />

      {currentClass.courseCode && (
        <ClassQrModal
          isOpen={isQrModalOpen}
          onOpenChange={setIsQrModalOpen}
          classTitle={currentClass.title}
          courseCode={currentClass.courseCode}
        />
      )}
    </div>
  );
}
