import { describe, it, expect, beforeEach } from 'vitest';
import { useLiveQuizStore } from '../stores/live-quiz.store';
import type { LivePlayer, LiveQuestion, LiveRoomMeta } from '@/types/quiz-live';

describe('useLiveQuizStore Unit Tests', () => {
  beforeEach(() => {
    useLiveQuizStore.getState().resetGame();
  });

  it('should initialize with default empty state', () => {
    const state = useLiveQuizStore.getState();
    expect(state.meta).toBeNull();
    expect(state.status).toBe('LOBBY');
    expect(state.players).toEqual([]);
    expect(state.currentQuestion).toBeNull();
    expect(state.selectedOptionIds).toEqual([]);
    expect(state.isAnswerSubmitted).toBe(false);
    expect(state.myAnswerResult).toBeNull();
    expect(state.isMuted).toBe(false);
  });

  it('should update pin on setPin', () => {
    useLiveQuizStore.getState().setPin('987654');
    expect(useLiveQuizStore.getState().pin).toBe('987654');
  });

  it('should update room and status on setRoom', () => {
    const meta: LiveRoomMeta = {
      pin: '123456',
      publicationId: 'pub-1',
      classId: 'class-1',
      hostId: 'host-1',
      quizTitle: 'Toán học vui',
      status: 'LOBBY',
      currentQuestionIndex: 0,
      totalQuestions: 5,
      timeLimitSeconds: 20,
      createdAt: Date.now(),
    };

    useLiveQuizStore.getState().setRoom('123456', meta, true);
    const state = useLiveQuizStore.getState();
    expect(state.pin).toBe('123456');
    expect(state.meta).toEqual(meta);
    expect(state.isHost).toBe(true);
    expect(state.status).toBe('LOBBY');
    expect(state.totalQuestions).toBe(5);
  });

  it('should add new players and update existing player online status', () => {
    const player1: LivePlayer = {
      userId: 'p1',
      fullName: 'Nguyễn Văn A',
      score: 0,
      streak: 0,
      isOnline: true,
    };

    useLiveQuizStore.getState().addPlayer(player1);
    expect(useLiveQuizStore.getState().players).toHaveLength(1);
    expect(useLiveQuizStore.getState().players[0].fullName).toBe('Nguyễn Văn A');

    const updatedPlayer1: LivePlayer = {
      ...player1,
      isOnline: false,
    };
    useLiveQuizStore.getState().addPlayer(updatedPlayer1);
    expect(useLiveQuizStore.getState().players).toHaveLength(1);
    expect(useLiveQuizStore.getState().players[0].isOnline).toBe(false);
  });

  it('should remove player when removePlayer is invoked', () => {
    useLiveQuizStore.getState().setPlayers([
      { userId: 'p1', fullName: 'A', score: 0, streak: 0, isOnline: true },
      { userId: 'p2', fullName: 'B', score: 0, streak: 0, isOnline: true },
    ]);

    useLiveQuizStore.getState().removePlayer('p1');
    const remaining = useLiveQuizStore.getState().players;
    expect(remaining).toHaveLength(1);
    expect(remaining[0].userId).toBe('p2');
  });

  it('should handle single selection versus multiple selection options', () => {
    const singleQuestion: LiveQuestion = {
      id: 'q1',
      title: 'Câu 1',
      content: 'Thủ đô của Việt Nam là gì?',
      questionType: 'multiple_choice',
      points: 10,
      timeLimitSeconds: 20,
      options: [
        { id: 'opt1', content: 'Hà Nội' },
        { id: 'opt2', content: 'Hồ Chí Minh' },
      ],
    };

    useLiveQuizStore.getState().setCurrentQuestion({
      question: singleQuestion,
      questionIndex: 0,
      totalQuestions: 3,
      timeLimitSeconds: 20,
    });
    expect(useLiveQuizStore.getState().currentQuestion).toEqual(singleQuestion);
    expect(useLiveQuizStore.getState().status).toBe('QUESTION_ACTIVE');
    expect(useLiveQuizStore.getState().selectedOptionIds).toEqual([]);

    useLiveQuizStore.getState().setOptionSelected('opt1', false);
    expect(useLiveQuizStore.getState().selectedOptionIds).toEqual(['opt1']);

    useLiveQuizStore.getState().setOptionSelected('opt2', false);
    expect(useLiveQuizStore.getState().selectedOptionIds).toEqual(['opt2']);

    const multiQuestion: LiveQuestion = {
      id: 'q2',
      title: 'Câu 2',
      content: 'Chọn các số nguyên tố',
      questionType: 'multiple_select',
      points: 10,
      timeLimitSeconds: 20,
      options: [
        { id: 'opt1', content: '2' },
        { id: 'opt2', content: '3' },
        { id: 'opt3', content: '4' },
      ],
    };

    useLiveQuizStore.getState().setCurrentQuestion({
      question: multiQuestion,
      questionIndex: 1,
      totalQuestions: 3,
      timeLimitSeconds: 20,
    });
    useLiveQuizStore.getState().setOptionSelected('opt1', true);
    useLiveQuizStore.getState().setOptionSelected('opt2', true);
    expect(useLiveQuizStore.getState().selectedOptionIds).toEqual(['opt1', 'opt2']);

    useLiveQuizStore.getState().setOptionSelected('opt1', true);
    expect(useLiveQuizStore.getState().selectedOptionIds).toEqual(['opt2']);
  });

  it('should record answer result and update myPlayer score and streak', () => {
    useLiveQuizStore.getState().setMyPlayer({
      userId: 'p1',
      fullName: 'Học sinh A',
      score: 0,
      streak: 0,
      isOnline: true,
    });

    useLiveQuizStore.getState().setMyAnswerResult({
      isCorrect: true,
      pointsEarned: 950,
      totalScore: 950,
      rank: 1,
      streak: 1,
    });

    const state = useLiveQuizStore.getState();
    expect(state.myAnswerResult?.isCorrect).toBe(true);
    expect(state.myPlayer?.score).toBe(950);
    expect(state.myPlayer?.streak).toBe(1);
  });

  it('should toggle sound mute state', () => {
    expect(useLiveQuizStore.getState().isMuted).toBe(false);
    useLiveQuizStore.getState().toggleMute();
    expect(useLiveQuizStore.getState().isMuted).toBe(true);
    useLiveQuizStore.getState().toggleMute();
    expect(useLiveQuizStore.getState().isMuted).toBe(false);
  });

  it('should reset state completely when resetGame is called', () => {
    useLiveQuizStore.getState().setStatus('FINISHED');
    useLiveQuizStore.getState().resetGame();

    expect(useLiveQuizStore.getState().status).toBe('LOBBY');
    expect(useLiveQuizStore.getState().meta).toBeNull();
    expect(useLiveQuizStore.getState().players).toEqual([]);
  });
});
