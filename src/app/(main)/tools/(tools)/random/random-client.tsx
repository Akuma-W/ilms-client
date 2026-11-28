'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Dices, Scale, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RandomItemsPanel } from '@/features/tools/random/components/random-items-panel';
import { RandomWheelCanvas } from '@/features/tools/random/components/random-wheel-canvas';
import { RandomWinnerDialog } from '@/features/tools/random/components/random-winner-dialog';
import { useRandomWheelStore } from '@/features/tools/random/stores/random-wheel.store';
import {
  computeNextSpinTarget,
  computeWinnerIndex,
} from '@/features/tools/random/utils/wheel-geometry.util';
import {
  playWheelTickSound,
  playWinnerChimeSound,
} from '@/features/tools/random/utils/wheel-sound.util';

const SPIN_DURATION_MS = 4200;

export function RandomClient() {
  const {
    items,
    backupItems,
    history,
    removeWinnerAfterSpin,
    soundEnabled,
    weightModeEnabled,
    replaceItems,
    addItem,
    removeItemById,
    updateItemWeight,
    shuffle,
    deduplicate,
    restoreBackup,
    resetToDefault,
    toggleRemoveWinner,
    toggleSound,
    toggleWeightMode,
    recordSpin,
    clearHistory,
    purgeIfExpired,
  } = useRandomWheelStore();

  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<{ id: string; label: string } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    purgeIfExpired();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (tickTimerRef.current) clearInterval(tickTimerRef.current);
    };
  }, [purgeIfExpired]);

  const handleSpin = useCallback(() => {
    if (items.length < 2 || isSpinning) return;

    setWinner(null);
    setIsSpinning(true);
    const snapshotItems = [...items];
    const useWeights = weightModeEnabled;
    const targetRotation = computeNextSpinTarget(rotation, snapshotItems, useWeights);
    setRotation(targetRotation);

    if (soundEnabled) {
      tickTimerRef.current = setInterval(() => {
        playWheelTickSound();
      }, 160);
    }

    timerRef.current = setTimeout(() => {
      if (tickTimerRef.current) {
        clearInterval(tickTimerRef.current);
        tickTimerRef.current = null;
      }

      const winIdx = computeWinnerIndex(targetRotation, snapshotItems, useWeights);
      const chosen = snapshotItems[winIdx] || snapshotItems[0];
      setIsSpinning(false);
      setWinner({ id: chosen.id, label: chosen.label });

      if (soundEnabled) {
        playWinnerChimeSound();
      }
      try {
        void confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
      } catch {
        // Ignore confetti failures in headless or canvas-less environments
      }
    }, SPIN_DURATION_MS);
  }, [isSpinning, items, rotation, soundEnabled, weightModeEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      handleSpin();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSpin]);

  const handleCloseKeep = () => {
    if (winner) {
      recordSpin(winner.label);
    }
    setWinner(null);
  };

  const handleRemoveAndClose = () => {
    if (winner) {
      recordSpin(winner.label, winner.id);
    }
    setWinner(null);
  };

  return (
    <>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-galaxy-blue/10 dark:bg-blue-500/15 rounded-2xl">
            <Dices className="w-8 h-8 text-galaxy-blue dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">
              Vòng quay ngẫu nhiên
            </h1>
            <p className="text-muted-foreground text-base">
              Gọi tên sinh viên từ lớp học, chia nhóm hoặc chọn lựa công bằng theo trọng số.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch
              id="toggle-weight-mode"
              checked={weightModeEnabled}
              onCheckedChange={toggleWeightMode}
            />
            <Label
              htmlFor="toggle-weight-mode"
              className="text-sm cursor-pointer flex items-center gap-1"
            >
              <Scale className="size-3.5 text-indigo-500" />
              <span>Trọng số</span>
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="toggle-auto-remove"
              checked={removeWinnerAfterSpin}
              onCheckedChange={toggleRemoveWinner}
            />
            <Label htmlFor="toggle-auto-remove" className="text-sm cursor-pointer">
              Tự loại lựa chọn
            </Label>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="size-4 text-emerald-500" />
            ) : (
              <VolumeX className="size-4 text-muted-foreground" />
            )}
            <span>{soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
          </button>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="rounded-3xl border-border shadow-xl">
          <CardContent className="p-6 sm:p-8 flex flex-col lg:flex-row gap-10 items-center lg:items-start">
            <RandomWheelCanvas
              items={items}
              weightModeEnabled={weightModeEnabled}
              rotation={rotation}
              isSpinning={isSpinning}
              onSpin={handleSpin}
            />

            <div className="flex-1 w-full">
              <RandomItemsPanel
                items={items}
                backupItems={backupItems}
                history={history}
                weightModeEnabled={weightModeEnabled}
                isSpinning={isSpinning}
                onAddItem={addItem}
                onReplaceItems={(next, saveBackup) => {
                  setWinner(null);
                  replaceItems(next, saveBackup);
                }}
                onRemoveItemById={removeItemById}
                onUpdateWeight={updateItemWeight}
                onShuffle={shuffle}
                onDeduplicate={deduplicate}
                onRestoreBackup={() => {
                  setWinner(null);
                  restoreBackup();
                }}
                onResetDefault={() => {
                  setWinner(null);
                  resetToDefault();
                }}
                onClearHistory={clearHistory}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <RandomWinnerDialog
        winner={winner?.label ?? null}
        autoRemoveEnabled={removeWinnerAfterSpin}
        onCloseKeep={handleCloseKeep}
        onRemoveAndClose={handleRemoveAndClose}
      />
    </>
  );
}
