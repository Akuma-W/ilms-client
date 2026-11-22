import type { QuestionType } from './enum';

export type LiveGameStatus =
  | 'LOBBY'
  | 'STARTING'
  | 'QUESTION_ACTIVE'
  | 'QUESTION_ENDED'
  | 'LEADERBOARD'
  | 'FINISHED';

export interface LiveQuestionOption {
  id: string;
  content: string;
  isCorrect?: boolean;
}

export interface LiveQuestion {
  id: string;
  title: string;
  content: string;
  questionType: QuestionType;
  points: number;
  timeLimitSeconds: number;
  explanation?: string | null;
  options: LiveQuestionOption[];
}

export interface LivePlayer {
  userId: string;
  fullName: string;
  avatarUrl?: string | null;
  score: number;
  streak: number;
  isOnline: boolean;
  socketId?: string;
  joinedAt?: number;
}

export interface LiveRoomMeta {
  pin: string;
  publicationId: string;
  classId: string;
  hostId: string;
  quizTitle: string;
  status: LiveGameStatus;
  currentQuestionIndex: number;
  totalQuestions: number;
  timeLimitSeconds: number;
  questionStartTime?: number;
  createdAt: number;
}

export interface LiveLeaderboardEntry {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  score: number;
  streak: number;
  rank: number;
  rankChange: number;
}

export interface LiveAnswerAck {
  isCorrect: boolean;
  pointsEarned: number;
  totalScore: number;
  rank: number;
  streak: number;
}

export interface LiveAnswerProgress {
  answeredCount: number;
  totalPlayers: number;
}

export interface LiveQuestionEnded {
  correctOptionIds: string[];
  explanation?: string | null;
  distribution: Record<string, number>;
}

export interface LiveGameSummary {
  pin: string;
  quizTitle: string;
  totalParticipants: number;
  podium: LiveLeaderboardEntry[];
  players: (LivePlayer & { rank: number })[];
}

export interface CreateLiveRoomPayload {
  publicationId: string;
  timeLimitSeconds?: number;
}

export interface LiveRoomCreated {
  pin: string;
  publicationId: string;
  classId: string;
  quizTitle: string;
  totalQuestions: number;
  joinUrl: string;
}

export interface LiveRoomInfo {
  pin: string;
  quizTitle: string;
  status: LiveGameStatus;
  totalQuestions: number;
  currentQuestionIndex: number;
  timeLimitSeconds: number;
}

export interface SyncLiveGradesPayload {
  categoryId: string;
  bonusTop1?: number;
  bonusTop2?: number;
  bonusTop3?: number;
}
