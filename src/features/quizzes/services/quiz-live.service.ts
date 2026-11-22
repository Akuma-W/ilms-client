import { clientApiClient } from '@/lib/api/client-api-client';
import type {
  CreateLiveRoomPayload,
  LiveGameSummary,
  LiveRoomCreated,
  LiveRoomInfo,
  SyncLiveGradesPayload,
} from '@/types/quiz-live';

export const quizLiveService = {
  // Create a new live arena game room for host teacher
  async createRoom(payload: CreateLiveRoomPayload): Promise<LiveRoomCreated> {
    const res = await clientApiClient<LiveRoomCreated>('/quizzes/live/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res?.success !== false && res?.data) {
      return res.data;
    }
    throw new Error(res?.message || 'Không thể tạo phòng đấu trực tiếp');
  },

  // Validate 6-digit PIN code and retrieve room session information
  async getRoomInfo(pin: string): Promise<LiveRoomInfo> {
    const res = await clientApiClient<LiveRoomInfo>(`/quizzes/live/rooms/${pin}`);
    if (res?.success !== false && res?.data) {
      return res.data;
    }
    throw new Error(res?.message || 'Phòng đấu không tồn tại hoặc đã kết thúc');
  },

  // Check whether an active live room exists for a publication ID
  async getActiveRoom(publicationId: string): Promise<{ hasActiveRoom: boolean; pin?: string }> {
    const res = await clientApiClient<{ hasActiveRoom: boolean; pin?: string }>(
      `/quizzes/live/active/${publicationId}`,
    );
    if (res?.success !== false && res?.data) {
      return res.data;
    }
    return { hasActiveRoom: false };
  },

  // Retrieve post-game summary and podium leaderboard
  async getSummary(pin: string): Promise<LiveGameSummary> {
    const res = await clientApiClient<LiveGameSummary>(`/quizzes/live/rooms/${pin}/summary`);
    if (res?.success !== false && res?.data) {
      return res.data;
    }
    throw new Error(res?.message || 'Không thể tải bảng tổng kết trận đấu');
  },

  // Synchronize scores into classroom gradebook category
  async syncGrades(
    pin: string,
    payload: SyncLiveGradesPayload,
  ): Promise<{ syncedStudentsCount: number; categoryName: string }> {
    const res = await clientApiClient<{
      syncedStudentsCount: number;
      categoryName: string;
    }>(`/quizzes/live/rooms/${pin}/sync-grades`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res?.success !== false && res?.data) {
      return res.data;
    }
    throw new Error(res?.message || 'Không thể đồng bộ điểm vào sổ điểm');
  },
};
