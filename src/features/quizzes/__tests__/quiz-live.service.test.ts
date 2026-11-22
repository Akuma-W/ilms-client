import { describe, it, expect, vi, beforeEach } from 'vitest';
import { quizLiveService } from '../services/quiz-live.service';
import { clientApiClient } from '@/lib/api/client-api-client';

vi.mock('@/lib/api/client-api-client', () => ({
  clientApiClient: vi.fn(),
}));

describe('quizLiveService Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create room successfully when clientApiClient returns valid data', async () => {
    const mockCreated = {
      pin: '654321',
      publicationId: 'pub-1',
      classId: 'class-1',
      quizTitle: 'Toán 12',
      totalQuestions: 10,
      joinUrl: 'http://localhost:3000/live/654321',
    };

    vi.mocked(clientApiClient).mockResolvedValueOnce({
      success: true,
      message: 'Created room successfully',
      data: mockCreated,
      statusCode: 201,
    });

    const result = await quizLiveService.createRoom({ publicationId: 'pub-1' });
    expect(clientApiClient).toHaveBeenCalledWith('/quizzes/live/rooms', {
      method: 'POST',
      body: JSON.stringify({ publicationId: 'pub-1' }),
    });
    expect(result).toEqual(mockCreated);
  });

  it('should throw error when createRoom fails', async () => {
    vi.mocked(clientApiClient).mockResolvedValueOnce({
      success: false,
      message: 'Publication not found',
      data: null,
      statusCode: 404,
    });

    await expect(quizLiveService.createRoom({ publicationId: 'pub-invalid' })).rejects.toThrow(
      'Publication not found',
    );
  });

  it('should fetch room info by pin', async () => {
    const mockInfo = {
      pin: '123456',
      quizTitle: 'Vật lý 10',
      status: 'LOBBY' as const,
      totalQuestions: 5,
      currentQuestionIndex: 0,
      timeLimitSeconds: 20,
    };

    vi.mocked(clientApiClient).mockResolvedValueOnce({
      success: true,
      message: 'Room info retrieved',
      data: mockInfo,
      statusCode: 200,
    });

    const result = await quizLiveService.getRoomInfo('123456');
    expect(clientApiClient).toHaveBeenCalledWith('/quizzes/live/rooms/123456');
    expect(result).toEqual(mockInfo);
  });

  it('should retrieve room summary by pin', async () => {
    const mockSummary = {
      pin: '123456',
      quizTitle: 'Hóa học 11',
      totalParticipants: 20,
      podium: [],
      players: [],
    };

    vi.mocked(clientApiClient).mockResolvedValueOnce({
      success: true,
      message: 'Summary retrieved',
      data: mockSummary,
      statusCode: 200,
    });

    const result = await quizLiveService.getSummary('123456');
    expect(clientApiClient).toHaveBeenCalledWith('/quizzes/live/rooms/123456/summary');
    expect(result).toEqual(mockSummary);
  });

  it('should sync grades to gradebook with bonus points', async () => {
    const mockSyncResult = {
      syncedStudentsCount: 15,
      categoryName: 'Điểm cộng thi trực tiếp',
    };

    vi.mocked(clientApiClient).mockResolvedValueOnce({
      success: true,
      message: 'Synced grades successfully',
      data: mockSyncResult,
      statusCode: 200,
    });

    const result = await quizLiveService.syncGrades('123456', {
      categoryId: 'cat-1',
      bonusTop1: 0.5,
      bonusTop2: 0.3,
      bonusTop3: 0.2,
    });

    expect(clientApiClient).toHaveBeenCalledWith('/quizzes/live/rooms/123456/sync-grades', {
      method: 'POST',
      body: JSON.stringify({
        categoryId: 'cat-1',
        bonusTop1: 0.5,
        bonusTop2: 0.3,
        bonusTop3: 0.2,
      }),
    });
    expect(result).toEqual(mockSyncResult);
  });
});
