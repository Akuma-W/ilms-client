import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMaterialTracking } from '../hooks/use-material-tracking';
import { materialsService } from '../services/materials.service';
import type { Material } from '@/types/material';

describe('useMaterialTracking', () => {
  const sampleMaterial: Material = {
    id: 'mat-1',
    title: 'Slide Chương 1',
    materialType: 'pdf',
    fileUrl: 'uploads/materials/ch1.pdf',
    externalUrl: null,
    requiredDurationSeconds: 100,
    topicId: 'topic-1',
    createdAt: '2026-11-28T00:00:00Z',
    progressPercent: 10,
    timeSpentSeconds: 10,
    isDownloaded: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  it('tracks active tab time monotonically and upgrades floor on download', async () => {
    const progressSpy = vi.spyOn(materialsService, 'trackMaterialProgress').mockResolvedValue({
      success: true,
      data: {
        materialId: 'mat-1',
        progressPercent: 25,
        timeSpentSeconds: 25,
        isDownloaded: false,
        isCompleted: false,
      },
    });
    const downloadSpy = vi.spyOn(materialsService, 'trackMaterialDownload').mockResolvedValue({
      success: true,
      data: {
        materialId: 'mat-1',
        progressPercent: 50,
        timeSpentSeconds: 25,
        isDownloaded: true,
        isCompleted: false,
        appliedFloorPercent: 50,
      },
    });

    const { result, unmount } = renderHook(() =>
      useMaterialTracking({ material: sampleMaterial, enabled: true }),
    );

    expect(result.current.progressPercent).toBe(10);

    await act(async () => {
      vi.advanceTimersByTime(15000);
    });

    expect(result.current.timeSpentSeconds).toBe(25);
    expect(result.current.progressPercent).toBe(25);
    expect(progressSpy).toHaveBeenCalled();

    await act(async () => {
      await result.current.reportDownload();
    });

    expect(downloadSpy).toHaveBeenCalledWith('mat-1');
    expect(result.current.progressPercent).toBe(50);
    expect(result.current.isDownloaded).toBe(true);

    unmount();
    vi.useRealTimers();
  });

  it('stops ticking and heartbeat requests once progress reaches 100%', async () => {
    const progressSpy = vi.spyOn(materialsService, 'trackMaterialProgress').mockResolvedValue({
      success: true,
      data: {
        materialId: 'mat-done',
        progressPercent: 100,
        timeSpentSeconds: 100,
        isDownloaded: false,
        isCompleted: true,
      },
    });

    const completedMaterial: Material = {
      ...sampleMaterial,
      id: 'mat-done',
      progressPercent: 100,
      timeSpentSeconds: 100,
      isCompleted: true,
    };

    const { result, unmount } = renderHook(() =>
      useMaterialTracking({ material: completedMaterial, enabled: true }),
    );

    await act(async () => {
      vi.advanceTimersByTime(30000);
    });

    expect(result.current.progressPercent).toBe(100);
    expect(result.current.timeSpentSeconds).toBe(100);
    expect(progressSpy).not.toHaveBeenCalled();

    unmount();
    vi.useRealTimers();
  });
});
