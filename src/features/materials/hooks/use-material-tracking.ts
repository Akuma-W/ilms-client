'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { materialsService } from '../services/materials.service';
import type { Material } from '@/types/material';

const HEARTBEAT_INTERVAL_MS = 15000;

interface UseMaterialTrackingOptions {
  material: Material | null;
  enabled: boolean;
}

// Tracks active reading/viewing progress (paused when tab hidden) and download floor
export function useMaterialTracking({ material, enabled }: UseMaterialTrackingOptions) {
  const materialId = material?.id ?? null;
  const requiredDuration = material?.requiredDurationSeconds ?? 300;
  const initialPct = material?.progressPercent ?? (material?.isCompleted ? 100 : 0);
  const initialTime = material?.timeSpentSeconds ?? 0;
  const initialDownloaded = material?.isDownloaded ?? false;

  const [session, setSession] = useState<{
    id: string;
    progress: number;
    timeSpent: number;
    downloaded: boolean;
  } | null>(null);

  const activeMaterialIdRef = useRef<string | null>(materialId);
  const pendingDeltaRef = useRef<number>(0);
  const latestProgressRef = useRef<number>(initialPct);
  const totalTimeRef = useRef<number>(initialTime);

  useEffect(() => {
    if (activeMaterialIdRef.current !== materialId) {
      activeMaterialIdRef.current = materialId;
      latestProgressRef.current = initialPct;
      totalTimeRef.current = initialTime;
      pendingDeltaRef.current = 0;
      return;
    }
    latestProgressRef.current = Math.max(latestProgressRef.current, initialPct);
    totalTimeRef.current = Math.max(totalTimeRef.current, initialTime);
  }, [materialId, initialPct, initialTime]);

  const flushProgress = useCallback(
    async (explicitPercent?: number) => {
      if (!materialId || !enabled) return;

      const delta = pendingDeltaRef.current;
      pendingDeltaRef.current = 0;

      const computedFromTime =
        requiredDuration > 0
          ? Math.min(100, Math.round((totalTimeRef.current / requiredDuration) * 100))
          : 100;
      const nextPercent = Math.max(
        latestProgressRef.current,
        explicitPercent ?? 0,
        computedFromTime,
      );

      if (delta === 0 && nextPercent <= latestProgressRef.current) {
        return;
      }

      latestProgressRef.current = nextPercent;
      setSession((prev) => ({
        id: materialId,
        progress: nextPercent,
        timeSpent: Math.max(totalTimeRef.current, prev?.id === materialId ? prev.timeSpent : 0),
        downloaded: prev?.id === materialId ? prev.downloaded : false,
      }));

      const res = await materialsService.trackMaterialProgress(materialId, {
        progressPercent: nextPercent,
        timeSpentDeltaSeconds: delta,
      });

      if (res.data) {
        latestProgressRef.current = Math.max(latestProgressRef.current, res.data.progressPercent);
        setSession((prev) => ({
          id: materialId,
          progress: latestProgressRef.current,
          timeSpent: Math.max(totalTimeRef.current, prev?.id === materialId ? prev.timeSpent : 0),
          downloaded: prev?.id === materialId ? prev.downloaded : false,
        }));
      }
    },
    [materialId, requiredDuration, enabled],
  );

  const activeSession = materialId && session?.id === materialId ? session : null;
  const progressPercent = activeSession ? Math.max(initialPct, activeSession.progress) : initialPct;

  // Active 1s tick (counts only while tab is visible, stops once 100% reached) + 15s backend heartbeat
  useEffect(() => {
    if (!materialId || !enabled || progressPercent >= 100) return;

    const secondTick = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }
      if (latestProgressRef.current >= 100) {
        return;
      }
      pendingDeltaRef.current += 1;
      totalTimeRef.current += 1;

      const derived =
        requiredDuration > 0
          ? Math.min(100, Math.round((totalTimeRef.current / requiredDuration) * 100))
          : 100;
      if (derived > latestProgressRef.current) {
        latestProgressRef.current = derived;
      }

      setSession((prev) => ({
        id: materialId,
        progress: latestProgressRef.current,
        timeSpent: totalTimeRef.current,
        downloaded: prev?.id === materialId ? prev.downloaded : false,
      }));
    }, 1000);

    const heartbeat = setInterval(() => {
      void flushProgress();
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      clearInterval(secondTick);
      clearInterval(heartbeat);
      void flushProgress();
    };
  }, [materialId, requiredDuration, enabled, progressPercent, flushProgress]);

  const reportProgress = useCallback(
    (percent: number) => {
      const clamped = Math.min(100, Math.max(0, Math.round(percent)));
      if (clamped > latestProgressRef.current) {
        void flushProgress(clamped);
      }
    },
    [flushProgress],
  );

  const reportDownload = useCallback(async () => {
    if (!materialId || !enabled) return null;
    const res = await materialsService.trackMaterialDownload(materialId);
    if (res.data) {
      latestProgressRef.current = Math.max(latestProgressRef.current, res.data.progressPercent);
      setSession((prev) => ({
        id: materialId,
        progress: latestProgressRef.current,
        timeSpent: Math.max(totalTimeRef.current, prev?.id === materialId ? prev.timeSpent : 0),
        downloaded: true,
      }));
    }
    return res.data ?? null;
  }, [materialId, enabled]);

  const timeSpentSeconds = activeSession
    ? Math.max(initialTime, activeSession.timeSpent)
    : initialTime;
  const isDownloaded = initialDownloaded || Boolean(activeSession?.downloaded);

  return {
    progressPercent,
    timeSpentSeconds,
    isDownloaded,
    reportProgress,
    reportDownload,
  };
}
