'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useLiveQuiz } from '@/features/quizzes/hooks/use-live-quiz';
import { LivePlayerLobby } from '@/features/quizzes/components/live/live-player-lobby';
import { LivePlayerPad } from '@/features/quizzes/components/live/live-player-pad';
import { LiveLeaderboard } from '@/features/quizzes/components/live/live-leaderboard';
import { LivePodium } from '@/features/quizzes/components/live/live-podium';

interface LivePlayerClientProps {
  pin: string;
}

// Coordinator client component orchestrating the student player experience
export function LivePlayerClient({ pin }: LivePlayerClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    meta,
    status,
    myPlayer,
    totalPlayers,
    currentQuestion,
    currentQuestionIndex,
    totalQuestions,
    selectedOptionIds,
    isAnswerSubmitted,
    myAnswerResult,
    questionResult,
    leaderboard,
    podium,
    isMuted,
    joinAsPlayer,
    setOptionSelected,
    submitAnswer,
    toggleMute,
    leaveRoom,
  } = useLiveQuiz();

  // Connect socket and join room as student player, preserving session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('ilms_live_pin', pin);
      const cId = searchParams.get('classId');
      const pId = searchParams.get('publicationId');
      if (cId) sessionStorage.setItem('ilms_live_class_id', cId);
      if (pId) sessionStorage.setItem('ilms_live_pub_id', pId);
    }
    joinAsPlayer(pin);
  }, [pin, joinAsPlayer, searchParams]);

  // Navigate back to the classroom quiz publication or home on exit
  const handleExit = () => {
    leaveRoom();
    const classId =
      meta?.classId ||
      searchParams.get('classId') ||
      (typeof window !== 'undefined'
        ? sessionStorage.getItem('ilms_live_class_id')
        : null);
    const pubId =
      meta?.publicationId ||
      searchParams.get('publicationId') ||
      (typeof window !== 'undefined'
        ? sessionStorage.getItem('ilms_live_pub_id')
        : null);

    if (classId && pubId) {
      router.push(`/classes/${classId}/quizzes/${pubId}`);
    } else if (classId) {
      router.push(`/classes/${classId}/quizzes`);
    } else {
      router.push('/');
    }
  };

  // State 1: Lobby - Waiting for host to start game
  if (status === 'LOBBY' || status === 'STARTING') {
    if (!myPlayer) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
          <Loader2 className="h-8 w-8 text-purple-500 animate-spin mb-3" />
          <p className="text-sm text-slate-400">Đang kết nối vào phòng thi...</p>
        </div>
      );
    }

    return (
      <LivePlayerLobby
        pin={pin}
        quizTitle={meta?.quizTitle}
        player={myPlayer}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onExit={handleExit}
      />
    );
  }

  // State 2: Active Question Round or Round Ended
  if ((status === 'QUESTION_ACTIVE' || status === 'QUESTION_ENDED') && currentQuestion) {
    return (
      <LivePlayerPad
        key={currentQuestion.id}
        question={currentQuestion}
        questionIndex={currentQuestionIndex}
        totalQuestions={totalQuestions}
        playerScore={myPlayer?.score || 0}
        selectedOptionIds={selectedOptionIds}
        isSubmitted={isAnswerSubmitted}
        answerResult={myAnswerResult}
        questionResult={questionResult}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onSelectOption={setOptionSelected}
        onSubmitAnswer={submitAnswer}
      />
    );
  }

  // State 3: Mid-game Leaderboard Reveal
  if (status === 'LEADERBOARD') {
    return (
      <LiveLeaderboard
        leaderboard={leaderboard}
        isHost={false}
        questionIndex={currentQuestionIndex}
        totalQuestions={totalQuestions}
        isMuted={isMuted}
        onToggleMute={toggleMute}
      />
    );
  }

  // State 4: Game Finished - Podium Celebration
  if (status === 'FINISHED') {
    return (
      <LivePodium
        pin={pin}
        podium={podium}
        totalParticipants={totalPlayers}
        isHost={false}
        classId={meta?.classId}
        onExit={handleExit}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
      <Loader2 className="h-8 w-8 text-purple-500 animate-spin mb-3" />
      <p className="text-sm text-slate-400">Đang đồng bộ kết quả trực tiếp...</p>
    </div>
  );
}
