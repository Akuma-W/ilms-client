import { clientApiClient } from '@/lib/api/client-api-client';
import type {
  ClassAnalyticsOverview,
  SendClassReminderInput,
  SendReminderResponse,
  StudentDrilldown,
} from '@/types/analytics';

export const analyticsService = {
  // Fetches classroom KPIs, score distribution, topic progress, and student risk table
  async getClassOverview(
    classId: string,
    params?: { scoreThreshold?: number; completionThreshold?: number },
  ): Promise<ClassAnalyticsOverview> {
    const query = new URLSearchParams();
    if (params?.scoreThreshold !== undefined) {
      query.set('scoreThreshold', String(params.scoreThreshold));
    }
    if (params?.completionThreshold !== undefined) {
      query.set('completionThreshold', String(params.completionThreshold));
    }
    const qs = query.toString();
    const res = await clientApiClient<ClassAnalyticsOverview>(
      `/classes/${classId}/analytics/overview${qs ? `?${qs}` : ''}`,
    );
    if (res.success !== false && res.data) {
      return res.data;
    }
    throw new Error(res.message || 'Không thể tải dữ liệu thống kê lớp học');
  },

  // Fetches single student drill-down metrics compared to class averages
  async getStudentDrilldown(classId: string, studentId: string): Promise<StudentDrilldown> {
    const res = await clientApiClient<StudentDrilldown>(
      `/classes/${classId}/analytics/students/${studentId}`,
    );
    if (res.success !== false && res.data) {
      return res.data;
    }
    throw new Error(res.message || 'Không thể tải chi tiết sinh viên');
  },

  // Dispatches bulk reminder notifications to selected students
  async sendReminders(
    classId: string,
    input: SendClassReminderInput,
  ): Promise<SendReminderResponse> {
    const res = await clientApiClient<SendReminderResponse>(
      `/classes/${classId}/analytics/remind`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    );
    if (res.success !== false && res.data) {
      return res.data;
    }
    throw new Error(res.message || 'Không thể gửi thông báo nhắc nhở');
  },

  // Downloads analytics report (.xlsx or .csv) via authenticated fetch blob
  async downloadExportFile(
    classId: string,
    format: 'xlsx' | 'csv',
    params?: { scoreThreshold?: number; completionThreshold?: number },
  ): Promise<void> {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
    const query = new URLSearchParams({ format });
    if (params?.scoreThreshold !== undefined) {
      query.set('scoreThreshold', String(params.scoreThreshold));
    }
    if (params?.completionThreshold !== undefined) {
      query.set('completionThreshold', String(params.completionThreshold));
    }

    const response = await fetch(
      `${baseUrl}/classes/${classId}/analytics/export?${query.toString()}`,
      {
        method: 'GET',
        credentials: 'include',
      },
    );

    if (!response.ok) {
      throw new Error('Không thể xuất báo cáo thống kê');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `class-analytics-${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
  },
};
