'use client';

import { useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { disconnectLiveQuizSocket, getLiveQuizSocket } from '@/lib/socket';
import type {
  LiveAnswerAck,
  LiveAnswerProgress,
  LiveGameStatus,
  LiveLeaderboardEntry,
  LivePlayer,
  LiveQuestion,
  LiveQuestionEnded,
  LiveRoomMeta,
} from '@/types/quiz-live';
import { useLiveQuizStore } from '../stores/live-quiz.store';
import { useLiveSound } from './use-live-sound';

// Orchestrator hook managing realtime Socket.io communication for live quiz
export function useLiveQuiz() {
  const store = useLiveQuizStore();
  const sound = useLiveSound();
  const socketRef = useRef(getLiveQuizSocket());

  // Setup socket connection and event listeners
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket.connected) {
      socket.connect();
    }

    // Host join acknowledgement
    const onHostJoined = (data: { meta: LiveRoomMeta; players: LivePlayer[] }) => {
      store.setRoom(data.meta.pin, data.meta, true);
      store.setPlayers(data.players);
    };

    // Participant join acknowledgement
    const onJoinSuccess = (data: {
      pin: string;
      quizTitle: string;
      totalQuestions: number;
      player: LivePlayer;
      classId?: string;
      publicationId?: string;
      status?: LiveGameStatus;
      currentQuestionIndex?: number;
      currentQuestion?: LiveQuestion;
    }) => {
      store.setPin(data.pin);
      store.setMyPlayer(data.player);
      if (data.classId && data.publicationId && typeof window !== 'undefined') {
        sessionStorage.setItem('ilms_live_class_id', data.classId);
        sessionStorage.setItem('ilms_live_pub_id', data.publicationId);
      }
      if (
        data.status &&
        data.status !== 'LOBBY' &&
        data.currentQuestion &&
        (data.status === 'QUESTION_ACTIVE' || data.status === 'QUESTION_ENDED')
      ) {
        store.setCurrentQuestion({
          question: data.currentQuestion,
          questionIndex: data.currentQuestionIndex ?? 0,
          totalQuestions: data.totalQuestions,
          timeLimitSeconds: data.currentQuestion.timeLimitSeconds,
        });
        store.setStatus(data.status);
      } else {
        store.setStatus(data.status || 'LOBBY');
      }
    };

    // Participant reconnect acknowledgement restoring live game state
    const onReconnectSuccess = (data: {
      meta: LiveRoomMeta;
      player: LivePlayer;
      currentQuestion?: LiveQuestion;
    }) => {
      store.setRoom(data.meta.pin, data.meta, false);
      store.setMyPlayer(data.player);
      if (
        data.currentQuestion &&
        (data.meta.status === 'QUESTION_ACTIVE' || data.meta.status === 'QUESTION_ENDED')
      ) {
        store.setCurrentQuestion({
          question: data.currentQuestion,
          questionIndex: data.meta.currentQuestionIndex,
          totalQuestions: data.meta.totalQuestions,
          timeLimitSeconds: data.currentQuestion.timeLimitSeconds,
        });
      }
      store.setStatus(data.meta.status);
    };

    // Broadcast new player joined waiting room
    const onPlayerJoined = (data: { player: LivePlayer; totalPlayers: number }) => {
      store.addPlayer(data.player, data.totalPlayers);
    };

    // Broadcast player presence status change
    const onPlayerStatusChanged = (data: { userId: string; isOnline: boolean }) => {
      store.setPlayerStatus(data.userId, data.isOnline);
    };

    // Broadcast player left or kicked
    const onPlayerLeft = (data: { playerId: string; totalPlayers: number }) => {
      store.removePlayer(data.playerId, data.totalPlayers);
    };

    // Notification when player themselves are kicked
    const onPlayerKicked = (data: { reason: string }) => {
      store.resetGame();
      disconnectLiveQuizSocket();
      alert(data.reason || 'Bạn đã bị mời ra khỏi phòng thi');
    };

    // WebSocket exception error handling
    const onWsError = (err: { message?: string }) => {
      toast.error(err?.message || 'Có lỗi xảy ra trong phòng thi');
    };

    // Broadcast game starting countdown
    const onGameStarting = () => {
      store.setStatus('STARTING');
      sound.playStart();
    };

    // Broadcast next question to participant players
    const onQuestionStarted = (data: {
      questionId: string;
      title: string;
      content: string;
      questionType: LiveQuestion['questionType'];
      options: LiveQuestion['options'];
      questionIndex: number;
      totalQuestions: number;
      timeLimitSeconds: number;
    }) => {
      store.setCurrentQuestion({
        question: {
          id: data.questionId,
          title: data.title,
          content: data.content,
          questionType: data.questionType,
          points: 1,
          timeLimitSeconds: data.timeLimitSeconds,
          options: data.options,
        },
        questionIndex: data.questionIndex,
        totalQuestions: data.totalQuestions,
        timeLimitSeconds: data.timeLimitSeconds,
      });
    };

    // Broadcast next question to host with full question details
    const onQuestionStartedHost = (data: {
      question: LiveQuestion;
      questionIndex: number;
      totalQuestions: number;
      timeLimitSeconds: number;
    }) => {
      store.setCurrentQuestion(data);
    };

    // Real-time answer submission progress
    const onAnswerProgress = (data: LiveAnswerProgress) => {
      store.updateAnswerProgress(data.answeredCount, data.totalPlayers);
    };

    // Personal scoring acknowledgement for submitted answer
    const onAnswerAck = (result: LiveAnswerAck) => {
      store.setMyAnswerResult(result);
    };

    // Round ended with distribution chart and answer reveal
    const onQuestionEnded = (result: LiveQuestionEnded) => {
      store.setQuestionResult(result);
      const latestAnswer = useLiveQuizStore.getState().myAnswerResult;
      if (latestAnswer) {
        if (latestAnswer.isCorrect) {
          sound.playCorrect();
        } else {
          sound.playIncorrect();
        }
      }
    };

    // Top 5 leaderboard updated
    const onLeaderboardUpdated = (data: { leaderboard: LiveLeaderboardEntry[] }) => {
      store.setLeaderboard(data.leaderboard);
    };

    // Game finished with podium winners
    const onGameFinished = (data: {
      podium: LiveLeaderboardEntry[];
      totalParticipants: number;
    }) => {
      store.setPodium(data.podium, data.totalParticipants);
      sound.playPodium();
    };

    socket.on('host_joined', onHostJoined);
    socket.on('join_success', onJoinSuccess);
    socket.on('reconnect_success', onReconnectSuccess);
    socket.on('player_joined', onPlayerJoined);
    socket.on('player_status_changed', onPlayerStatusChanged);
    socket.on('player_left', onPlayerLeft);
    socket.on('player_kicked', onPlayerKicked);
    socket.on('game_starting', onGameStarting);
    socket.on('question_started', onQuestionStarted);
    socket.on('question_started_host', onQuestionStartedHost);
    socket.on('answer_progress', onAnswerProgress);
    socket.on('answer_ack', onAnswerAck);
    socket.on('question_ended', onQuestionEnded);
    socket.on('leaderboard_updated', onLeaderboardUpdated);
    socket.on('game_finished', onGameFinished);
    socket.on('error', onWsError);

    return () => {
      socket.off('host_joined', onHostJoined);
      socket.off('join_success', onJoinSuccess);
      socket.off('reconnect_success', onReconnectSuccess);
      socket.off('player_joined', onPlayerJoined);
      socket.off('player_status_changed', onPlayerStatusChanged);
      socket.off('player_left', onPlayerLeft);
      socket.off('player_kicked', onPlayerKicked);
      socket.off('game_starting', onGameStarting);
      socket.off('question_started', onQuestionStarted);
      socket.off('question_started_host', onQuestionStartedHost);
      socket.off('answer_progress', onAnswerProgress);
      socket.off('answer_ack', onAnswerAck);
      socket.off('question_ended', onQuestionEnded);
      socket.off('leaderboard_updated', onLeaderboardUpdated);
      socket.off('game_finished', onGameFinished);
      socket.off('error', onWsError);
    };
  }, [store, sound]);

  // Host joins the session room
  const joinAsHost = useCallback((pin: string) => {
    const socket = socketRef.current;
    if (!socket.connected) socket.connect();
    socket.emit('host_join', { pin });
  }, []);

  // Player joins the waiting lobby
  const joinAsPlayer = useCallback((pin: string) => {
    useLiveQuizStore.getState().setPin(pin);
    const socket = socketRef.current;
    if (!socket.connected) socket.connect();
    socket.emit('player_join', { pin });
  }, []);

  // Host starts the match
  const startGame = useCallback(() => {
    const pin = useLiveQuizStore.getState().pin;
    if (!pin) return;
    socketRef.current.emit('host_start_game', { pin });
  }, []);

  // Host advances to the next question
  const nextQuestion = useCallback(() => {
    const pin = useLiveQuizStore.getState().pin;
    if (!pin) return;
    socketRef.current.emit('host_next_question', { pin });
  }, []);

  // Player submits selected answers
  const submitAnswer = useCallback((optionIds: string[], elapsedMs: number) => {
    const state = useLiveQuizStore.getState();
    const activePin =
      state.pin ||
      (typeof window !== 'undefined'
        ? sessionStorage.getItem('ilms_live_pin')
        : null);
    if (!activePin || !state.currentQuestion) return;
    state.setAnswerSubmitted(true);
    socketRef.current.emit('player_submit_answer', {
      pin: activePin,
      questionId: state.currentQuestion.id,
      optionIds,
      elapsedMs: Math.round(elapsedMs),
    });
  }, []);

  // Host locks current question
  const lockQuestion = useCallback(() => {
    const pin = useLiveQuizStore.getState().pin;
    if (!pin) return;
    socketRef.current.emit('host_lock_question', { pin });
  }, []);

  // Host displays leaderboard
  const showLeaderboard = useCallback(() => {
    const pin = useLiveQuizStore.getState().pin;
    if (!pin) return;
    socketRef.current.emit('host_show_leaderboard', { pin });
  }, []);

  // Host kicks a participant
  const kickPlayer = useCallback((playerId: string) => {
    const pin = useLiveQuizStore.getState().pin;
    if (!pin) return;
    socketRef.current.emit('host_kick_player', {
      pin,
      playerId,
    });
  }, []);

  // Host ends the game
  const endGame = useCallback(() => {
    const pin = useLiveQuizStore.getState().pin;
    if (!pin) return;
    socketRef.current.emit('host_end_game', { pin });
  }, []);

  // Leave room and reset socket
  const leaveRoom = useCallback(() => {
    disconnectLiveQuizSocket();
    useLiveQuizStore.getState().resetGame();
  }, []);

  return {
    ...store,
    joinAsHost,
    joinAsPlayer,
    startGame,
    nextQuestion,
    submitAnswer,
    lockQuestion,
    showLeaderboard,
    kickPlayer,
    endGame,
    leaveRoom,
  };
}
