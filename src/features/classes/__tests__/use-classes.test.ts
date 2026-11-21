import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useClasses } from '../hooks/use-classes';
import { server } from '@/tests/mocks/server';
import { http, HttpResponse } from 'msw';
import { ClassTabs } from '@/types/enum';

describe('useClasses Hook Unit Tests', () => {
  it('should return initialData immediately when provided as fallback', () => {
    const mockInitialData = {
      data: [
        {
          id: 'cls-fallback-1',
          title: 'Lớp Học Mẫu Ban Đầu',
          description: 'Mô tả lớp học',
          courseCode: 'CS101',
          status: 'ACTIVE' as const,
          maxStudents: 50,
          totalStudents: 10,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isPrivate: false,
        },
      ],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    };

    const { result } = renderHook(() =>
      useClasses({
        tab: 'discovery' as ClassTabs,
        initialData: mockInitialData as unknown as import('@/types/api').PaginatedResult<
          import('@/types/class').Class
        >,
      }),
    );

    expect(result.current.classes).toHaveLength(1);
    expect(result.current.classes[0].title).toBe('Lớp Học Mẫu Ban Đầu');
  });

  it('should fetch and update class list from API network via SWR', async () => {
    server.use(
      http.get('*/api/v1/classes', () => {
        return HttpResponse.json({
          success: true,
          data: {
            data: [
              {
                id: 'cls-swr-1',
                title: 'Lớp Lập Trình React 19',
                courseCode: 'REACT19',
                status: 'ACTIVE',
                maxStudents: 40,
                totalStudents: 25,
              },
            ],
            meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
          },
        });
      }),
    );

    const { result } = renderHook(() =>
      useClasses({
        tab: 'discovery' as ClassTabs,
      }),
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.classes).toHaveLength(1);
      expect(result.current.classes[0].title).toBe('Lớp Lập Trình React 19');
    });
  });
});
