import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAdminUsers } from '../hooks/use-admin-users';
import { server } from '@/tests/mocks/server';
import { http, HttpResponse } from 'msw';

describe('useAdminUsers Hook Unit Tests', () => {
  it('should fetch and return paginated user list from API via SWR', async () => {
    server.use(
      http.get('*/api/v1/admin/users', () => {
        return HttpResponse.json({
          success: true,
          data: {
            data: [
              {
                id: 'admin-u-1',
                email: 'teacher1@lms.edu.vn',
                fullName: 'Thầy Nguyễn Văn A',
                role: 'teacher',
                status: 'active',
                school: { id: 'sch-1', name: 'Đại học Quốc Gia' },
                createdAt: new Date().toISOString(),
              },
            ],
            meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
          },
        });
      }),
    );

    const { result } = renderHook(() =>
      useAdminUsers({ page: 1, limit: 10, role: 'teacher' }),
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.users).toHaveLength(1);
      expect(result.current.total).toBe(1);
      expect(result.current.users[0].fullName).toBe('Thầy Nguyễn Văn A');
    });
  });

  it('should handle API failure gracefully with empty user array', async () => {
    server.use(
      http.get('*/api/v1/admin/users', () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { result } = renderHook(() =>
      useAdminUsers({ page: 1, limit: 10 }),
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.users).toHaveLength(0);
      expect(result.current.total).toBe(0);
    });
  });
});
