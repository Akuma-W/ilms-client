'use client';

import { useState } from 'react';
import Link from 'next/link';
import { GraduationCap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import useSWR from 'swr';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { enrollmentService } from '@/features/classes/services/enrollment.service';
import { membersService } from '@/features/members/services/members.service';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';
import type { RandomRosterFormat, RandomWheelItem } from '@/types/random-wheel';
import { createWheelItem, formatStudentLabel } from '../utils/wheel-geometry.util';

interface RandomClassImportTabProps {
  isSpinning: boolean;
  onReplaceItems: (next: RandomWheelItem[], saveBackup?: boolean) => void;
}

// Loads approved students from an enrolled class into the random wheel
export function RandomClassImportTab({ isSpinning, onReplaceItems }: RandomClassImportTabProps) {
  const { user } = useCurrentUser();
  const [selectedClassId, setSelectedClassId] = useState('');
  const [rosterFormat, setRosterFormat] = useState<RandomRosterFormat>('name');
  const [isImportingRoster, setIsImportingRoster] = useState(false);

  const { data: myClassesRes, isLoading: loadingClasses } = useSWR(
    user ? 'random-tool/my-classes' : null,
    () => enrollmentService.getMyEnrollments({ status: 'approved', isArchived: false, limit: 50 }),
  );
  const myClasses = myClassesRes?.data || [];

  const handleImportClass = async () => {
    if (!selectedClassId) {
      toast.error('Vui lòng chọn lớp học');
      return;
    }
    setIsImportingRoster(true);
    try {
      const members = await membersService.getMembers(selectedClassId);
      const students = members.filter((m) => m.role === 'student' && m.status === 'approved');
      if (students.length === 0) {
        toast.error('Lớp học chưa có sinh viên nào được duyệt');
        return;
      }
      const rosterItems = students.map((m) =>
        createWheelItem(formatStudentLabel(m, rosterFormat), 1),
      );
      onReplaceItems(rosterItems, true);
      toast.success(`Đã nạp ${rosterItems.length} sinh viên từ lớp học`);
    } catch {
      toast.error('Không thể tải danh sách thành viên lớp học');
    } finally {
      setIsImportingRoster(false);
    }
  };

  if (!user) {
    return (
      <div className="p-5 rounded-2xl border border-dashed border-border text-center space-y-3">
        <p className="text-sm text-muted-foreground">
          Đăng nhập tài khoản Giảng viên hoặc Sinh viên để nạp nhanh danh sách lớp học của bạn.
        </p>
        <Button asChild size="sm">
          <Link href="/login">Đăng nhập ngay</Link>
        </Button>
      </div>
    );
  }

  if (loadingClasses) {
    return (
      <div className="flex items-center justify-center py-8 text-sm text-muted-foreground gap-2">
        <Loader2 className="size-4 animate-spin" />
        <span>Đang tải danh sách lớp học...</span>
      </div>
    );
  }

  if (myClasses.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-8 border border-dashed border-border rounded-xl">
        Bạn chưa tham gia hoặc giảng dạy lớp học nào.
      </p>
    );
  }

  return (
    <div className="space-y-3 p-4 rounded-2xl border border-border bg-muted/20">
      <div className="space-y-1.5">
        <span className="text-xs font-medium text-muted-foreground">Chọn lớp học</span>
        <Select value={selectedClassId} onValueChange={setSelectedClassId}>
          <SelectTrigger>
            <SelectValue placeholder="Chọn một lớp học..." />
          </SelectTrigger>
          <SelectContent>
            {myClasses.map((cls) => (
              <SelectItem key={cls.id} value={cls.id}>
                {cls.title} {cls.courseCode ? `(${cls.courseCode})` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium text-muted-foreground">Định dạng nhãn</span>
        <Select
          value={rosterFormat}
          onValueChange={(v) => setRosterFormat(v as RandomRosterFormat)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name">Chỉ Họ và tên</SelectItem>
            <SelectItem value="name_code">Họ và tên (MSSV)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        type="button"
        disabled={isSpinning || isImportingRoster || !selectedClassId}
        onClick={handleImportClass}
        className="w-full gap-2"
      >
        {isImportingRoster ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <GraduationCap className="size-4" />
        )}
        <span>Nạp danh sách sinh viên đã duyệt</span>
      </Button>
    </div>
  );
}
