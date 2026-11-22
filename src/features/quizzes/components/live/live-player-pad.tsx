'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Lock, Send, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { LiveAnswerAck, LiveQuestion, LiveQuestionEnded } from '@/types/quiz-live';
import { LivePlayerResultBanner } from './live-player-result-banner';

const OPTION_THEMES = [
  {
    letter: 'A',
    badge: 'bg-red-500/20 text-red-400 border border-red-500/40',
    border: 'border-slate-800 hover:border-red-500/60',
    selected: 'border-red-500 bg-red-500/10 shadow-lg shadow-red-500/20',
  },
  {
    letter: 'B',
    badge: 'bg-blue-500/20 text-blue-400 border border-blue-500/40',
    border: 'border-slate-800 hover:border-blue-500/60',
    selected: 'border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/20',
  },
  {
    letter: 'C',
    badge: 'bg-amber-500/20 text-amber-400 border border-amber-500/40',
    border: 'border-slate-800 hover:border-amber-500/60',
    selected: 'border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/20',
  },
  {
    letter: 'D',
    badge: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40',
    border: 'border-slate-800 hover:border-emerald-500/60',
    selected: 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/20',
  },
];

interface LivePlayerPadProps {
  question: LiveQuestion;
  questionIndex: number;
  totalQuestions: number;
  playerScore?: number;
  selectedOptionIds: string[];
  isSubmitted: boolean;
  answerResult: LiveAnswerAck | null;
  questionResult: LiveQuestionEnded | null;
  isMuted: boolean;
  onToggleMute: () => void;
  onSelectOption: (optionId: string, isMultiple: boolean) => void;
  onSubmitAnswer: (optionIds: string[], elapsedMs: number) => void;
}

// Student responder pad with instant answer locking and transparent result comparison
export function LivePlayerPad({
  question,
  questionIndex,
  totalQuestions,
  playerScore = 0,
  selectedOptionIds,
  isSubmitted,
  answerResult,
  questionResult,
  isMuted,
  onToggleMute,
  onSelectOption,
  onSubmitAnswer,
}: LivePlayerPadProps) {
  const [timeLeft, setTimeLeft] = useState(question.timeLimitSeconds);
  const [isLockedLocally, setIsLockedLocally] = useState(false);

  const isMultipleSelect = question.questionType === 'multiple_select';
  const isTrueFalse = question.questionType === 'true_false';

  // Derived effective time remaining, immediately zeroed when round ends
  const effectiveTimeLeft = questionResult ? 0 : timeLeft;
  const isLocked =
    isLockedLocally || isSubmitted || effectiveTimeLeft <= 0 || Boolean(questionResult);

  // Determine correctness with double defense: prioritized answerResult, fallback to match check
  const isCorrect = answerResult
    ? answerResult.isCorrect
    : selectedOptionIds.length > 0 &&
      questionResult?.correctOptionIds.length === selectedOptionIds.length &&
      questionResult.correctOptionIds.every((id) =>
        selectedOptionIds.map((s) => s.toLowerCase()).includes(id.toLowerCase()),
      );

  const pointsEarned = answerResult?.pointsEarned ?? (isCorrect ? 1000 : 0);
  const baseScore = isCorrect ? Math.max(0, playerScore - pointsEarned) : playerScore;

  // Countdown timer halted immediately when question is finalized by host
  useEffect(() => {
    if (questionResult) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [questionResult]);

  const autoSubmittedRef = useRef(false);

  // Auto-submit selected answers if time expires or host finalizes question
  useEffect(() => {
    if (
      (effectiveTimeLeft <= 0 || Boolean(questionResult)) &&
      !isSubmitted &&
      !autoSubmittedRef.current &&
      selectedOptionIds.length > 0
    ) {
      autoSubmittedRef.current = true;
      const elapsedMs = Math.max(100, question.timeLimitSeconds * 1000);
      onSubmitAnswer(selectedOptionIds, elapsedMs);
    }
  }, [
    effectiveTimeLeft,
    questionResult,
    isSubmitted,
    selectedOptionIds,
    question.timeLimitSeconds,
    onSubmitAnswer,
  ]);

  // Handle card click to select answer
  const handleCardClick = (optionId: string) => {
    if (isLocked) return;
    onSelectOption(optionId, isMultipleSelect);
  };

  // Submit confirmed answer selection with immediate local screen lock
  const handleConfirmSubmit = () => {
    if (isLocked || selectedOptionIds.length === 0) return;
    setIsLockedLocally(true);
    const elapsedMs = Math.max(100, (question.timeLimitSeconds - effectiveTimeLeft) * 1000);
    onSubmitAnswer(selectedOptionIds, elapsedMs);
  };

  const timerRatio = Math.max(0, effectiveTimeLeft / question.timeLimitSeconds);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-4 sm:p-6 relative select-none">
      {/* Top Header with Question Tracker, Animated Score and Audio Controls */}
      <header className="flex items-center justify-between z-10 pb-2 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-900/60 border border-purple-500/40 text-purple-300">
            Câu {questionIndex + 1}/{totalQuestions}
          </span>
          <span className="text-xs text-slate-400 font-medium hidden sm:inline">
            {isMultipleSelect ? 'Nhiều đáp án' : isTrueFalse ? 'Đúng / Sai' : 'Trắc nghiệm'}
          </span>
        </div>

        {/* Dynamic Header Score */}
        <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-900/90 border border-amber-500/30 text-amber-300 font-bold text-sm shadow-md">
          <Trophy className="h-4 w-4 text-amber-400" />
          <span>{baseScore.toLocaleString()} pts</span>
          {questionResult && isCorrect && (
            <span className="text-emerald-400 font-black text-xs animate-bounce bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded-full">
              +{pointsEarned.toLocaleString()}
            </span>
          )}
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={onToggleMute}
          className="border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300"
          title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4 text-red-400" />
          ) : (
            <Volume2 className="h-4 w-4 text-emerald-400" />
          )}
        </Button>
      </header>

      {/* Countdown Progress Bar */}
      <div className="w-full bg-slate-800/80 h-2 rounded-full overflow-hidden my-3 z-10">
        <div
          className={`h-full transition-all duration-1000 ease-linear rounded-full ${
            effectiveTimeLeft <= 5
              ? 'bg-red-500 animate-pulse'
              : 'bg-linear-to-r from-purple-500 to-pink-500'
          }`}
          style={{ width: `${timerRatio * 100}%` }}
        />
      </div>

      {/* Question Content Snippet */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 sm:p-5 rounded-2xl mb-4 z-10 text-center shadow-lg backdrop-blur">
        <h2 className="text-base sm:text-lg font-bold text-slate-100 line-clamp-3">
          {question.content}
        </h2>
      </div>

      {/* Main Options Area */}
      <main className="flex-1 flex flex-col justify-center z-10 max-w-3xl mx-auto w-full">
        {/* Result Feedback Banner */}
        <LivePlayerResultBanner
          questionResult={questionResult}
          isLocked={isLocked}
          isCorrect={isCorrect}
          pointsEarned={pointsEarned}
          answerResult={answerResult}
          selectedOptionIds={selectedOptionIds}
          question={question}
        />

        {/* Compact Option Cards */}
        <div
          className={`grid gap-3 w-full ${
            isTrueFalse ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {question.options.map((opt, idx) => {
            const theme = OPTION_THEMES[idx % OPTION_THEMES.length];
            const isSelected = selectedOptionIds.includes(opt.id);
            const isCorrectAnswer = questionResult?.correctOptionIds.includes(opt.id);
            const isWrongSelection = questionResult && isSelected && !isCorrectAnswer;

            // Compute card appearance based on game state
            let cardStyle = `${theme.border} bg-slate-900/80`;
            if (questionResult) {
              if (isCorrectAnswer) {
                cardStyle = 'border-emerald-500 bg-emerald-500/20 shadow-emerald-500/30';
              } else if (isWrongSelection) {
                cardStyle = 'border-rose-500 bg-rose-500/20 shadow-rose-500/30';
              } else {
                cardStyle = 'border-slate-800/60 bg-slate-900/40 opacity-40';
              }
            } else if (isSelected) {
              cardStyle = theme.selected;
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={isLocked}
                onClick={() => handleCardClick(opt.id)}
                className={`relative flex items-center gap-3 p-3.5 sm:p-4 rounded-xl border-2 transition-all duration-150 text-left min-h-16 ${
                  isLocked ? 'cursor-default pointer-events-none' : 'cursor-pointer active:scale-98'
                } ${cardStyle} ${
                  isLocked && !isSelected && !questionResult ? 'opacity-40 grayscale-20' : ''
                }`}
              >
                <div
                  className={`h-8 w-8 rounded-lg font-black text-sm flex items-center justify-center shrink-0 ${theme.badge}`}
                >
                  {theme.letter}
                </div>

                <span className="text-sm sm:text-base font-semibold text-slate-100 flex-1 leading-snug">
                  {opt.content}
                </span>

                {/* State Icons */}
                {questionResult ? (
                  isCorrectAnswer ? (
                    <div className="h-6 w-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
                      <Check className="h-4 w-4 stroke-3" />
                    </div>
                  ) : isWrongSelection ? (
                    <div className="h-6 w-6 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
                      <X className="h-4 w-4 stroke-3" />
                    </div>
                  ) : null
                ) : isSelected ? (
                  isLocked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/50 shadow-sm shrink-0">
                      <Lock className="w-3 h-3 text-purple-300" />
                      Đã chốt
                    </span>
                  ) : (
                    <div className="h-6 w-6 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0">
                      <Check className="h-4 w-4 stroke-3" />
                    </div>
                  )
                ) : null}
              </button>
            );
          })}
        </div>
      </main>

      {/* Footer Confirmation or Locked State */}
      {!questionResult && (
        <footer className="pt-4 z-10 max-w-3xl mx-auto w-full">
          {isLocked ? (
            <Button
              disabled
              className="w-full h-12 font-bold text-sm bg-slate-900 border border-purple-500/30 text-purple-300 rounded-xl cursor-not-allowed opacity-90 shadow-inner"
            >
              <Lock className="h-4 w-4 mr-2 text-purple-400" />
              Đã chốt đáp án — Không thể chỉnh sửa
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={handleConfirmSubmit}
              disabled={selectedOptionIds.length === 0 || effectiveTimeLeft <= 0}
              className="w-full h-12 font-bold text-base bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-xl shadow-lg transition-all"
            >
              {isMultipleSelect ? (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Xác nhận nộp bài ({selectedOptionIds.length})
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 mr-2" />
                  Chốt đáp án
                </>
              )}
            </Button>
          )}
        </footer>
      )}
    </div>
  );
}
