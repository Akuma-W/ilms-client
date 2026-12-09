import { clientApiClient } from '@/lib/api/client-api-client';
import type { FeedbackMetrics } from '@/types/site-settings';

export const feedbackMetricsService = {
  // Fetches lightweight recorded feedback counter for Admin CMS display
  async getMetrics(): Promise<FeedbackMetrics> {
    const res = await clientApiClient<FeedbackMetrics>('/site-settings/feedback-metrics');
    if (res.success === false || !res.data) {
      return { recordedCount: 0, lastSubmittedAt: null };
    }
    return res.data;
  },

  // Increments lightweight feedback submission counter after successful external delivery
  async recordPing(): Promise<FeedbackMetrics> {
    const res = await clientApiClient<FeedbackMetrics>('/site-settings/feedback-ping', {
      method: 'POST',
    });
    if (res.success === false || !res.data) {
      throw new Error(res.message || 'Không thể ghi nhận lượt phản hồi');
    }
    return res.data;
  },
};
