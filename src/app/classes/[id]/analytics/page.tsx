import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { classServerService } from '@/features/classes/services/class.server.service';
import { enrollmentServerService } from '@/features/classes/services/enrollment.server.service';
import { userServerService } from '@/features/user/services/user.server.service';
import { AnalyticsClient } from './analytics-client';

export const metadata: Metadata = {
  title: 'Thống kê lớp học',
};

interface ClassAnalyticsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ClassAnalyticsPage({ params }: ClassAnalyticsPageProps) {
  const { id } = await params;

  const [classData, relation, currentUser] = await Promise.all([
    classServerService.getClassData(id),
    enrollmentServerService.getMyRelationInClass(id).catch(() => null),
    userServerService.getMe().catch(() => null),
  ]);

  const isTeacherOrAdmin = Boolean(
    currentUser?.role === 'admin' ||
    relation?.roleIn === 'teacher' ||
    (classData && currentUser && classData.teacherId === currentUser.id),
  );

  if (!isTeacherOrAdmin) {
    redirect(`/classes/${id}/overview`);
  }

  return <AnalyticsClient classId={id} />;
}
