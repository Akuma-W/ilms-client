'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { GuestClassInfo } from '@/features/classes/components/info/guest-class-info';
import { StudentClassInfo } from '@/features/classes/components/info/student-class-info';
import { TeacherClassInfo } from '@/features/classes/components/info/teacher-class-info';
import { enrollmentService } from '@/features/classes/services/enrollment.service';
import type { Class } from '@/types/class';
import type { Enrollment } from '@/types/enrollment';
import { useCurrentUser } from '@/features/user/hooks/use-current-user';

interface InfoClientProps {
  initialClassData: Class | null;
  relation: Enrollment | null;
}

export function InfoClient({ initialClassData, relation }: InfoClientProps) {
  const { user: currentUser } = useCurrentUser();
  const [classData, setClassData] = useState<Class | null>(initialClassData);

  const { data: dynamicRelation } = useSWR<Enrollment | null>(
    classData?.id ? `/enrollments/me/${classData.id}` : null,
    () => enrollmentService.getMyRelationInClass(classData!.id),
    {
      fallbackData: relation,
      revalidateOnFocus: true,
    },
  );

  const activeRelation = dynamicRelation ?? relation;

  if (!classData) return null;

  const isTeacher = Boolean(
    (activeRelation?.roleIn === 'teacher' || classData?.teacherId === currentUser?.id) &&
    currentUser,
  );
  const roleCanEdit = isTeacher || currentUser?.role === 'admin';
  const isJoined = Boolean(activeRelation && activeRelation.status === 'approved');

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Case 1: Guest / Non-enrolled user */}
      {!isJoined && !roleCanEdit && (
        <GuestClassInfo classData={classData} relation={activeRelation} />
      )}

      {/* Case 2: Class Teacher */}
      {roleCanEdit && currentUser && (
        <TeacherClassInfo
          classData={classData}
          userData={currentUser}
          onClassUpdated={(updated) => setClassData(updated)}
        />
      )}

      {/* Case 3: Enrolled Student */}
      {isJoined && !roleCanEdit && currentUser && activeRelation && (
        <StudentClassInfo classData={classData} userData={currentUser} relation={activeRelation} />
      )}
    </div>
  );
}
