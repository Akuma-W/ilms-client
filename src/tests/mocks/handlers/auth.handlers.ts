import { http, HttpResponse } from 'msw';

export const authHandlers = [
  http.post('/api/v1/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    if (body.email === 'teacher@lms.edu.vn' && body.password === 'Password@123') {
      return HttpResponse.json({
        success: true,
        data: {
          user: { id: 'usr-1', email: body.email, role: 'teacher', name: 'Thầy Giáo Viên' },
          accessToken: 'mock-jwt-token',
        },
      });
    }
    return HttpResponse.json(
      { success: false, message: 'Email hoặc mật khẩu không chính xác' },
      { status: 401 },
    );
  }),

  http.get('/api/v1/users/me', () => {
    return HttpResponse.json({
      success: true,
      data: {
        id: 'usr-1',
        email: 'teacher@lms.edu.vn',
        role: 'teacher',
        name: 'Thầy Giáo Viên',
        schoolId: 'sch-1',
      },
    });
  }),
];
