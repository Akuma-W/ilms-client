import { create } from 'zustand';
import type {
  LiveAnswerAck,
  LiveGameStatus,
  LiveLeaderboardEntry,
  LivePlayer,
  LiveQuestion,
  LiveQuestionEnded,
  LiveRoomMeta,
} from '@/types/quiz-live';

export interface LiveQuizState {
  isHost: boolean;
  pin: string | null;
  status: LiveGameStatus;
  meta: LiveRoomMeta | null;
  myPlayer: LivePlayer | null;
  players: LivePlayer[];
  currentQuestion: LiveQuestion | null;
  currentQuestionIndex: number;
  totalQuestions: number;
  timeLimitSeconds: number;
  answeredCount: number;
  totalPlayers: number;
  selectedOptionIds: string[];
  isAnswerSubmitted: boolean;
  myAnswerResult: LiveAnswerAck | null;
  questionResult: LiveQuestionEnded | null;
  leaderboard: LiveLeaderboardEntry[];
  podium: LiveLeaderboardEntry[];
  isMuted: boolean;

  // Actions
  setPin: (pin: string) => void;
  setRoom: (pin: string, meta: LiveRoomMeta, isHost: boolean) => void;
  setStatus: (status: LiveGameStatus) => void;
  setMyPlayer: (player: LivePlayer) => void;
  setPlayers: (players: LivePlayer[]) => void;
  addPlayer: (player: LivePlayer, totalCount?: number) => void;
  removePlayer: (playerId: string, totalCount?: number) => void;
  setPlayerStatus: (userId: string, isOnline: boolean) => void;
  setCurrentQuestion: (payload: {
    question: LiveQuestion;
    questionIndex: number;
    totalQuestions: number;
    timeLimitSeconds: number;
  }) => void;
  setOptionSelected: (optionId: string, isMultipleSelect: boolean) => void;
  clearSelectedOptions: () => void;
  setAnswerSubmitted: (submitted: boolean) => void;
  setMyAnswerResult: (result: LiveAnswerAck) => void;
  updateAnswerProgress: (answeredCount: number, totalPlayers: number) => void;
  setQuestionResult: (result: LiveQuestionEnded) => void;
  setLeaderboard: (leaderboard: LiveLeaderboardEntry[]) => void;
  setPodium: (podium: LiveLeaderboardEntry[], totalParticipants?: number) => void;
  toggleMute: () => void;
  resetGame: () => void;
}

const initialState = {
  isHost: false,
  pin: null,
  status: 'LOBBY' as LiveGameStatus,
  meta: null,
  myPlayer: null,
  players: [],
  currentQuestion: null,
  currentQuestionIndex: 0,
  totalQuestions: 0,
  timeLimitSeconds: 30,
  answeredCount: 0,
  totalPlayers: 0,
  selectedOptionIds: [],
  isAnswerSubmitted: false,
  myAnswerResult: null,
  questionResult: null,
  leaderboard: [],
  podium: [],
  isMuted: false,
};

export const useLiveQuizStore = create<LiveQuizState>((set) => ({
  ...initialState,

  // Set active room PIN
  setPin: (pin) =>
    set((state) => {
      if (state.pin === pin) return state;
      return { pin };
    }),

  // Initialize room with PIN and meta
  setRoom: (pin, meta, isHost) =>
    set({
      pin,
      meta,
      status: meta.status,
      isHost,
      totalQuestions: meta.totalQuestions,
      timeLimitSeconds: meta.timeLimitSeconds,
    }),

  // Set game progression state status
  setStatus: (status) => set({ status }),

  // Set active participant player
  setMyPlayer: (player) => set({ myPlayer: player }),

  // Set entire participant player roster
  setPlayers: (players) =>
    set({
      players,
      totalPlayers: players.length,
    }),

  // Add new player to room roster
  addPlayer: (player, totalCount) =>
    set((state) => {
      const exists = state.players.some((p) => p.userId === player.userId);
      const players = exists
        ? state.players.map((p) => (p.userId === player.userId ? player : p))
        : [...state.players, player];
      return {
        players,
        totalPlayers: totalCount ?? players.length,
      };
    }),

  // Remove player who was kicked or left
  removePlayer: (playerId, totalCount) =>
    set((state) => {
      const players = state.players.filter((p) => p.userId !== playerId);
      return {
        players,
        totalPlayers: totalCount ?? players.length,
      };
    }),

  // Update presence indicator for a player
  setPlayerStatus: (userId, isOnline) =>
    set((state) => ({
      players: state.players.map((p) => (p.userId === userId ? { ...p, isOnline } : p)),
    })),

  // Set active round question and reset answer states
  setCurrentQuestion: (payload) =>
    set({
      currentQuestion: payload.question,
      currentQuestionIndex: payload.questionIndex,
      totalQuestions: payload.totalQuestions,
      timeLimitSeconds: payload.timeLimitSeconds,
      status: 'QUESTION_ACTIVE',
      selectedOptionIds: [],
      isAnswerSubmitted: false,
      myAnswerResult: null,
      questionResult: null,
      answeredCount: 0,
    }),

  // Toggle or select option IDs for current question
  setOptionSelected: (optionId, isMultipleSelect) =>
    set((state) => {
      if (isMultipleSelect) {
        const selected = state.selectedOptionIds.includes(optionId)
          ? state.selectedOptionIds.filter((id) => id !== optionId)
          : [...state.selectedOptionIds, optionId];
        return { selectedOptionIds: selected };
      }
      return { selectedOptionIds: [optionId] };
    }),

  // Clear all selected option IDs
  clearSelectedOptions: () => set({ selectedOptionIds: [] }),

  // Mark answer as currently submitted to backend
  setAnswerSubmitted: (submitted) => set({ isAnswerSubmitted: submitted }),

  // Store scoring ack response from backend
  setMyAnswerResult: (result) =>
    set((state) => ({
      myAnswerResult: result,
      myPlayer: state.myPlayer
        ? {
            ...state.myPlayer,
            score: result.totalScore,
            streak: result.streak,
          }
        : null,
    })),

  // Update room answer submission progress
  updateAnswerProgress: (answeredCount, totalPlayers) => set({ answeredCount, totalPlayers }),

  // Store question distribution and correct options, updating score if not yet acked
  setQuestionResult: (result) =>
    set((state) => {
      let updatedPlayer = state.myPlayer;
      if (
        updatedPlayer &&
        !state.myAnswerResult &&
        state.selectedOptionIds.length > 0
      ) {
        const isMatch =
          result.correctOptionIds.length === state.selectedOptionIds.length &&
          result.correctOptionIds.every((id) =>
            state.selectedOptionIds
              .map((s) => s.toLowerCase())
              .includes(id.toLowerCase()),
          );
        if (isMatch) {
          updatedPlayer = {
            ...updatedPlayer,
            score: updatedPlayer.score + 1000,
            streak: (updatedPlayer.streak || 0) + 1,
          };
        }
      }
      return {
        questionResult: result,
        status: 'QUESTION_ENDED',
        myPlayer: updatedPlayer,
      };
    }),

  // Update top 5 leaderboard list
  setLeaderboard: (leaderboard) =>
    set({
      leaderboard,
      status: 'LEADERBOARD',
    }),

  // Store podium winners and finish game
  setPodium: (podium, totalParticipants) =>
    set({
      podium,
      totalPlayers: totalParticipants ?? podium.length,
      status: 'FINISHED',
    }),

  // Toggle sound effects on/off
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  // Reset entire store state back to initial
  resetGame: () => set(initialState),
}));
