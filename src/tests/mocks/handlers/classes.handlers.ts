import { http, HttpResponse } from 'msw';

export const classesHandlers = [
  http.get('/api/v1/classes', () => {
    return HttpResponse.json({
      success: true,
      data: [
        {
          id: 'cls-1',
          title: 'Lập trình Web Nâng Cao',
          description: 'Học Next.js 16 và React 19',
          courseCode: 'WEB101',
          status: 'ACTIVE',
          maxStudents: 50,
          totalStudents: 30,
          subject: { id: 'sub-1', name: 'Công nghệ phần mềm' },
          creator: { id: 'usr-1', name: 'Thầy Giáo Viên' },
        },
      ],
    });
  }),
];
