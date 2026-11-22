'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useLiveQuiz } from '@/features/quizzes/hooks/use-live-quiz';
import { LiveHostLobby } from '@/features/quizzes/components/live/live-host-lobby';
import { LiveHostArena } from '@/features/quizzes/components/live/live-host-arena';
import { LiveChartResult } from '@/features/quizzes/components/live/live-chart-result';
import { LiveLeaderboard } from '@/features/quizzes/components/live/live-leaderboard';
import { LivePodium } from '@/features/quizzes/components/live/live-podium';

interface LiveHostClientProps {
  pin: string;
}

export function LiveHostClient({ pin }: LiveHostClientProps) {
  const router = useRouter();
  const {
    meta,
    status,
    players,
    totalPlayers,
    currentQuestion,
    currentQuestionIndex,
    totalQuestions,
    answeredCount,
    questionResult,
    leaderboard,
    podium,
    isMuted,
    joinAsHost,
    startGame,
    lockQuestion,
    nextQuestion,
    showLeaderboard,
    endGame,
    kickPlayer,
    toggleMute,
    leaveRoom,
  } = useLiveQuiz();

  // Connect socket and join as host on mount, preserving host session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('ilms_live_pin', pin);
    }
    joinAsHost(pin);
  }, [pin, joinAsHost]);

  // Navigate back to the quiz publication or previous page on exit
  const handleExit = () => {
    leaveRoom();
    if (meta?.classId && meta?.publicationId) {
      router.push(`/classes/${meta.classId}/quizzes/${meta.publicationId}`);
    } else {
      router.back();
    }
  };

  // State 1: Lobby - Waiting for participants to join with PIN & QR Code
  if (status === 'LOBBY') {
    if (!meta) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
          <Loader2 className="h-8 w-8 text-purple-500 animate-spin mb-3" />
          <p className="text-sm text-slate-400">Đang khởi tạo phòng thi...</p>
        </div>
      );
    }

    return (
      <LiveHostLobby
        meta={meta}
        players={players}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onStartGame={startGame}
        onKickPlayer={kickPlayer}
      />
    );
  }

  // State 1.5: Countdown transition to Question 1
  if (status === 'STARTING' && !currentQuestion) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-6 relative overflow-hidden select-none">
        <div className="absolute top-1/3 -left-20 w-96 h-96 bg-purple-600/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 -right-20 w-96 h-96 bg-pink-600/25 rounded-full blur-3xl pointer-events-none" />

        <div className="z-10 text-center space-y-6 max-w-md animate-in fade-in zoom-in-95 duration-500">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-sm font-semibold tracking-wide">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-ping" />
            Trận đấu đang khởi động...
          </div>

          <h2 className="text-4xl sm:text-6xl font-black tracking-tight text-white drop-shadow-md">
            Sẵn sàng!
          </h2>

          <p className="text-sm sm:text-base text-slate-300 font-medium">
            Câu hỏi số 1 chuẩn bị xuất hiện. Hãy hướng mắt lên màn hình!
          </p>

          <div className="pt-4 flex justify-center">
            <Loader2 className="w-10 h-10 text-purple-400 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  // State 2: Active Question Round or Starting Countdown
  if ((status === 'STARTING' || status === 'QUESTION_ACTIVE') && currentQuestion) {
    return (
      <LiveHostArena
        key={currentQuestion.id}
        question={currentQuestion}
        questionIndex={currentQuestionIndex}
        totalQuestions={totalQuestions}
        answeredCount={answeredCount}
        totalPlayers={totalPlayers}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onLockQuestion={lockQuestion}
        onEndGame={endGame}
      />
    );
  }

  // State 3: Round Ended - Distribution Chart View
  if (status === 'QUESTION_ENDED' && currentQuestion && questionResult) {
    return (
      <LiveChartResult
        key={currentQuestion.id}
        question={currentQuestion}
        questionIndex={currentQuestionIndex}
        totalQuestions={totalQuestions}
        result={questionResult}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onNext={nextQuestion}
        onShowLeaderboard={showLeaderboard}
        onEndGame={endGame}
      />
    );
  }

  // State 4: Mid-game Leaderboard Reveal
  if (status === 'LEADERBOARD') {
    return (
      <LiveLeaderboard
        leaderboard={leaderboard}
        isHost={true}
        questionIndex={currentQuestionIndex}
        totalQuestions={totalQuestions}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onNextQuestion={nextQuestion}
        onEndGame={endGame}
      />
    );
  }

  // State 5: Game Finished - Podium Celebration & Gradebook Sync
  if (status === 'FINISHED') {
    return (
      <LivePodium
        pin={pin}
        podium={podium}
        players={players}
        totalParticipants={totalPlayers}
        isHost={true}
        classId={meta?.classId}
        onExit={handleExit}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
      <Loader2 className="h-8 w-8 text-purple-500 animate-spin mb-3" />
      <p className="text-sm text-slate-400">Đang đồng bộ trạng thái trận đấu...</p>
    </div>
  );
}
