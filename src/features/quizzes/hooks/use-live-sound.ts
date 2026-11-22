'use client';

import { useCallback, useRef } from 'react';
import { useLiveQuizStore } from '../stores/live-quiz.store';

// Custom hook providing synthesized cosmic sound effects using Web Audio API
export function useLiveSound() {
  const isMuted = useLiveQuizStore((state) => state.isMuted);
  const toggleMute = useLiveQuizStore((state) => state.toggleMute);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Initialize or resume browser AudioContext on user interaction
  const getAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
      if (!audioCtxRef.current) {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioContextClass();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  // Play a synthesized single frequency tone
  const playTone = useCallback(
    (freq: number, durationSec: number, type: OscillatorType = 'sine') => {
      if (isMuted) return;
      const ctx = getAudioContext();
      if (!ctx) return;

      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + durationSec);
      } catch {
        // Ignore audio playback exceptions
      }
    },
    [isMuted, getAudioContext],
  );

  // Play short countdown tick tone
  const playTick = useCallback(() => {
    playTone(880, 0.08, 'sine');
  }, [playTone]);

  // Play pleasant harmonious chime on correct answer
  const playCorrect = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.1, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.35);
      });
    } catch {
      // Ignore audio playback exceptions
    }
  }, [isMuted, getAudioContext]);

  // Play subtle low buzz on incorrect answer
  const playIncorrect = useCallback(() => {
    playTone(220, 0.25, 'sawtooth');
  }, [playTone]);

  // Play energetic start game sweep
  const playStart = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);

        gain.gain.setValueAtTime(0.12, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.4);
      });
    } catch {
      // Ignore audio playback exceptions
    }
  }, [isMuted, getAudioContext]);

  // Play celebratory podium fanfare sequence
  const playPodium = useCallback(() => {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.15);

        gain.gain.setValueAtTime(0.15, now + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.15 + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.15);
        osc.stop(now + idx * 0.15 + 0.6);
      });
    } catch {
      // Ignore audio playback exceptions
    }
  }, [isMuted, getAudioContext]);

  return {
    isMuted,
    toggleMute,
    playTick,
    playCorrect,
    playIncorrect,
    playStart,
    playPodium,
  };
}
