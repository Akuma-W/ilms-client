import { clientApiClient } from '@/lib/api/client-api-client';
import type {
  CloseMeetingInput,
  CreateMeetingInput,
  MeetingAttendance,
  MeetingSession,
  MeetingTokenResponse,
  UpdateMeetingInput,
} from '@/types/meeting';

export const meetingsService = {
  // Retrieves list of virtual meeting sessions for a classroom
  async getClassMeetings(classId: string): Promise<MeetingSession[]> {
    try {
      const res = await clientApiClient<MeetingSession[]>(`/classes/${classId}/meetings`);
      if (res.success && res.data) {
        return Array.isArray(res.data) ? res.data : Object.values(res.data);
      }
    } catch {
      // Fallback
    }
    return [];
  },

  // Retrieves single meeting session details
  async getMeetingById(meetingId: string): Promise<MeetingSession | null> {
    try {
      const res = await clientApiClient<MeetingSession>(`/meetings/${meetingId}`);
      if (res.success && res.data) {
        return res.data;
      }
    } catch {
      // Fallback
    }
    return null;
  },

  // Creates a new online meeting session and optionally broadcasts email notification
  async createMeeting(classId: string, input: CreateMeetingInput): Promise<MeetingSession> {
    const res = await clientApiClient<MeetingSession>(`/classes/${classId}/meetings`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
    if (!res.success || !res.data) {
      throw new Error(res.message || 'Không thể tạo buổi họp trực tuyến');
    }
    return res.data;
  },

  // Updates scheduled meeting session details before it goes live
  async updateMeeting(meetingId: string, input: UpdateMeetingInput): Promise<MeetingSession> {
    const res = await clientApiClient<MeetingSession>(`/meetings/${meetingId}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    if (!res.success || !res.data) {
      throw new Error(res.message || 'Không thể cập nhật buổi họp trực tuyến');
    }
    return res.data;
  },

  // Requests LiveKit access token and logs student attendance
  async joinMeeting(meetingId: string): Promise<MeetingTokenResponse> {
    const res = await clientApiClient<MeetingTokenResponse>(`/meetings/${meetingId}/join`, {
      method: 'POST',
    });
    if (!res.success || !res.data) {
      throw new Error(res.message || 'Không thể tham gia phòng họp');
    }
    return res.data;
  },

  // Sends 30s attendance heartbeat while student stays inside room
  async sendHeartbeat(meetingId: string): Promise<void> {
    try {
      await clientApiClient(`/meetings/${meetingId}/heartbeat`, {
        method: 'POST',
      });
    } catch {
      // Ignore silent network glitches during live meetings
    }
  },

  // Closes active attendance segment on intentional room exit
  async leaveMeeting(meetingId: string): Promise<void> {
    try {
      await clientApiClient(`/meetings/${meetingId}/leave`, {
        method: 'POST',
      });
    } catch {
      // Ignore leave cleanup error
    }
  },

  // Sends keepalive leave ping on tab unload so segment closes reliably
  sendLeaveKeepalive(meetingId: string): void {
    const apiBase = process.env.NEXT_PUBLIC_CLIENT_API_URL || 'http://localhost:5000/api/v1';
    try {
      void fetch(`${apiBase}/meetings/${meetingId}/leave`, {
        method: 'POST',
        keepalive: true,
        credentials: 'include',
      });
    } catch {
      // Ignore beacon errors
    }
  },

  // Closes an active meeting session with optional video recording link
  async closeMeeting(meetingId: string, input?: CloseMeetingInput): Promise<MeetingSession> {
    const res = await clientApiClient<MeetingSession>(`/meetings/${meetingId}/close`, {
      method: 'PATCH',
      body: JSON.stringify(input || {}),
    });
    if (!res.success || !res.data) {
      throw new Error(res.message || 'Không thể kết thúc buổi họp');
    }
    return res.data;
  },

  // Permanently deletes a scheduled or concluded meeting session
  async deleteMeeting(meetingId: string): Promise<boolean> {
    const res = await clientApiClient<{ success: boolean; message: string }>(
      `/meetings/${meetingId}`,
      {
        method: 'DELETE',
      },
    );
    if (!res.success) {
      throw new Error(res.message || 'Không thể xóa buổi họp');
    }
    return true;
  },

  // Retrieves attendance logs for a specific meeting session
  async getAttendances(meetingId: string): Promise<MeetingAttendance[]> {
    try {
      const res = await clientApiClient<MeetingAttendance[]>(`/meetings/${meetingId}/attendances`);
      if (res.success && res.data) {
        return Array.isArray(res.data) ? res.data : Object.values(res.data);
      }
    } catch {
      // Fallback
    }
    return [];
  },
};
