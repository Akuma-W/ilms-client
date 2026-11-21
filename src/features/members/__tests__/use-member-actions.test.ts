import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useMemberActions } from '../hooks/use-member-actions';
import { membersService } from '../services/members.service';
import { EnrollmentStatus, Role } from '@/types/enum';
import type { ClassMember } from '@/types/member';
import type { User } from '@/types/user';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('useMemberActions Hook Unit Tests', () => {
  const classId = 'cls-test-1';
  let members: ClassMember[];
  let setMembers: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    members = [
      {
        id: 'mem-1',
        userId: 'u-1',
        status: EnrollmentStatus.pending,
        role: Role.student,
        joinedAt: new Date().toISOString(),
        user: { id: 'u-1', fullName: 'Sinh Viên A', email: 'sva@lms.edu.vn' } as unknown as User,
      },
    ];
    setMembers = vi.fn().mockImplementation((updater) => {
      members = typeof updater === 'function' ? updater(members) : updater;
    });
  });

  it('should approve member and update member status to approved', async () => {
    vi.spyOn(membersService, 'approveMember').mockResolvedValueOnce({
      success: true,
      message: 'Đã phê duyệt sinh viên vào lớp học!',
    });

    const { result } = renderHook(() =>
      useMemberActions({ classId, setMembers }),
    );

    await act(async () => {
      await result.current.handleApprove('mem-1');
    });

    expect(membersService.approveMember).toHaveBeenCalledWith(classId, 'mem-1');
    expect(toast.success).toHaveBeenCalledWith('Đã phê duyệt sinh viên vào lớp học!');
    expect(members[0].status).toBe(EnrollmentStatus.approved);
  });

  it('should reject member and update status to rejected', async () => {
    vi.spyOn(membersService, 'rejectMember').mockResolvedValueOnce({
      success: true,
      message: 'Đã từ chối sinh viên!',
    });

    const { result } = renderHook(() =>
      useMemberActions({ classId, setMembers }),
    );

    await act(async () => {
      await result.current.handleReject('mem-1');
    });

    expect(membersService.rejectMember).toHaveBeenCalledWith(classId, 'mem-1');
    expect(toast.success).toHaveBeenCalledWith('Đã từ chối sinh viên!');
    expect(members[0].status).toBe(EnrollmentStatus.rejected);
  });

  it('should remove member from member list when handleRemove succeeds', async () => {
    vi.spyOn(membersService, 'removeMember').mockResolvedValueOnce({
      success: true,
      message: 'Đã xóa thành viên khỏi lớp học!',
    });

    const { result } = renderHook(() =>
      useMemberActions({ classId, setMembers }),
    );

    await act(async () => {
      await result.current.handleRemove('mem-1');
    });

    expect(membersService.removeMember).toHaveBeenCalledWith(classId, 'mem-1');
    expect(members).toHaveLength(0);
  });
});
