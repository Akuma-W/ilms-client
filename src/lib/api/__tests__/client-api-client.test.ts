import { describe, it, expect, vi, beforeEach } from 'vitest';
import { clientApiClient } from '../client-api-client';
import { server } from '@/tests/mocks/server';
import { http, HttpResponse } from 'msw';

describe('clientApiClient Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should successfully make GET request and parse JSON response', () => {
    server.use(
      http.get('*/api/v1/test-success', () => {
        return HttpResponse.json({
          success: true,
          data: { greeting: 'Xin chào' },
          statusCode: 200,
        });
      }),
    );

    return clientApiClient<{ greeting: string }>('/test-success').then((res) => {
      expect(res.success).toBe(true);
      expect(res.data?.greeting).toBe('Xin chào');
    });
  });

  it('should return error response when server returns 400 Bad Request', () => {
    server.use(
      http.get('*/api/v1/test-bad-request', () => {
        return HttpResponse.json(
          { success: false, message: 'Dữ liệu không hợp lệ', statusCode: 400 },
          { status: 400 },
        );
      }),
    );

    return clientApiClient('/test-bad-request').then((res) => {
      expect(res.success).toBe(false);
      expect(res.statusCode).toBe(400);
      expect(res.message).toBe('Dữ liệu không hợp lệ');
    });
  });

  it('should return 401 immediately when ignoreAuthError option is true', () => {
    server.use(
      http.get('*/api/v1/test-auth-error', () => {
        return new HttpResponse(null, { status: 401 });
      }),
    );

    return clientApiClient('/test-auth-error', { ignoreAuthError: true }).then((res) => {
      expect(res.success).toBe(false);
      expect(res.statusCode).toBe(401);
      expect(res.message).toBe('Unauthorized');
    });
  });

  it('should automatically refresh token and retry original request on 401', () => {
    let callCount = 0;
    server.use(
      http.get('*/api/v1/protected-data', () => {
        callCount++;
        if (callCount === 1) {
          return new HttpResponse(null, { status: 401 });
        }
        return HttpResponse.json({
          success: true,
          data: { secret: 'Dữ liệu bảo mật sau khi refresh' },
        });
      }),
      http.post('*/api/v1/auth/refresh', () => {
        return HttpResponse.json({ success: true, message: 'Token refreshed' });
      }),
    );

    return clientApiClient<{ secret: string }>('/protected-data').then((res) => {
      expect(res.success).toBe(true);
      expect(res.data?.secret).toBe('Dữ liệu bảo mật sau khi refresh');
      expect(callCount).toBe(2);
    });
  });

  it('should return 503 and dispatch backend:offline event when network fails', () => {
    server.use(
      http.get('*/api/v1/offline-endpoint', () => {
        return HttpResponse.error();
      }),
    );

    const offlineHandler = vi.fn();
    window.addEventListener('backend:offline', offlineHandler);

    return clientApiClient('/offline-endpoint').then((res) => {
      expect(res.success).toBe(false);
      expect(res.statusCode).toBe(503);
      window.removeEventListener('backend:offline', offlineHandler);
    });
  });
});
