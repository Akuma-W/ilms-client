'use client';

import useSWR from 'swr';
import { analyticsService } from '../services/analytics.service';
import type { ClassAnalyticsOverview } from '@/types/analytics';

export function useClassAnalytics(
  classId: string,
  scoreThreshold: number,
  completionThreshold: number,
) {
  const { data, error, isLoading, mutate } = useSWR<ClassAnalyticsOverview>(
    classId
      ? `/classes/${classId}/analytics/overview?s=${scoreThreshold}&c=${completionThreshold}`
      : null,
    () =>
      analyticsService.getClassOverview(classId, {
        scoreThreshold,
        completionThreshold,
      }),
    { revalidateOnFocus: false },
  );

  return {
    overview: data ?? null,
    error,
    isLoading,
    refresh: mutate,
  };
}
