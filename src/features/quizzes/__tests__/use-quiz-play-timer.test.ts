import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useQuizPlayTimer } from '../hooks/use-quiz-play-timer';

describe('useQuizPlayTimer Hook Unit Tests', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should calculate initial remaining seconds accurately', () => {
    const startedAt = new Date().toISOString();
    const timeLimit = 30; // 30 minutes
    const onTimeUp = vi.fn();

    const { result } = renderHook(() =>
      useQuizPlayTimer({ startedAt, timeLimit, onTimeUp }),
    );

    expect(result.current.isTimeLimitActive).toBe(true);
    expect(result.current.remainingSeconds).toBe(1800);
    expect(result.current.isUrgent).toBe(false);
  });

  it('should countdown every second and trigger onTimeUp when time runs out', () => {
    // Started 9 minutes and 58 seconds ago for a 10-minute quiz (2 seconds left)
    const now = Date.now();
    vi.setSystemTime(now);
    const startedAt = new Date(now - (10 * 60 - 2) * 1000).toISOString();
    const timeLimit = 10;
    const onTimeUp = vi.fn();

    const { result } = renderHook(() =>
      useQuizPlayTimer({ startedAt, timeLimit, onTimeUp }),
    );

    expect(result.current.remainingSeconds).toBe(2);
    expect(result.current.isUrgent).toBe(true);

    // Fast-forward 2 seconds
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(onTimeUp).toHaveBeenCalledTimes(1);
    expect(result.current.remainingSeconds).toBe(0);
  });

  it('should not activate timer when timeLimit is 0', () => {
    const startedAt = new Date().toISOString();
    const timeLimit = 0;
    const onTimeUp = vi.fn();

    const { result } = renderHook(() =>
      useQuizPlayTimer({ startedAt, timeLimit, onTimeUp }),
    );

    expect(result.current.isTimeLimitActive).toBe(false);
    expect(result.current.remainingSeconds).toBe(0);
    expect(result.current.isUrgent).toBe(false);
  });
});
