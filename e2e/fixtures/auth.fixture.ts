/* eslint-disable react-hooks/rules-of-hooks */
import { test as base, Page } from '@playwright/test';

export interface UserSession {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'teacher' | 'student';
  schoolId: string;
}

export const mockUsers: Record<'admin' | 'teacher' | 'student', UserSession> = {
  admin: {
    id: 'u-admin-1',
    email: 'admin@ilms.edu.vn',
    fullName: 'Quản Trị Viên Hệ Thống',
    role: 'admin',
    schoolId: 'sch-1',
  },
  teacher: {
    id: 'u-teacher-1',
    email: 'teacher@hcmut.edu.vn',
    fullName: 'TS. Nguyễn Văn Toàn',
    role: 'teacher',
    schoolId: 'sch-1',
  },
  student: {
    id: 'u-student-1',
    email: 'student@hcmut.edu.vn',
    fullName: 'Nguyễn Văn An',
    role: 'student',
    schoolId: 'sch-1',
  },
};

/**
 * Setup route interception for API requests to ensure reliable, isolated, and fast E2E testing
 */
export async function setupApiMocks(page: Page, currentUser: UserSession) {
  await page.route('**/api/v1/**', async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    // 1. Auth routes
    if (url.includes('/auth/me')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Success',
          data: currentUser,
        }),
      });
    }

    if (url.includes('/auth/login')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Đăng nhập thành công',
          data: currentUser,
        }),
      });
    }

    // 2. Schools
    if (url.includes('/schools')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Success',
          data: [
            {
              id: 'sch-1',
              name: 'Đại học Bách Khoa',
              shortname: 'HCMUT',
              status: 'active',
              address: '268 Lý Thường Kiệt',
              city: 'TP.HCM',
            },
          ],
        }),
      });
    }

    // 3. Classes
    if (url.includes('/classes')) {
      if (method === 'POST') {
        const postData = route.request().postDataJSON() || {};
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            message: 'Tạo lớp học thành công',
            data: {
              id: 'cls-new-1',
              title: postData.title || 'Lớp Học Mới',
              courseCode: 'NEW2026',
              subject: 'Khoa học máy tính',
              maxStudents: 50,
              totalStudents: 1,
              isPrivate: false,
              schoolId: 'sch-1',
              teacherId: currentUser.id,
              createdAt: new Date().toISOString(),
            },
          }),
        });
      }

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Success',
          data: [
            {
              id: 'cls-1',
              title: 'Lập Trình Web Next.js 2026',
              courseCode: 'WEB2026',
              subject: 'Khoa học máy tính',
              status: 'ACTIVE',
              maxStudents: 50,
              totalStudents: 35,
              createdAt: new Date().toISOString(),
              isPrivate: false,
              school: { id: 'sch-1', name: 'Đại học Bách Khoa', shortname: 'HCMUT' },
              teacher: { id: 'u-teacher-1', fullName: 'TS. Nguyễn Văn Toàn' },
              enrollment: {
                id: 'enr-1',
                status: 'approved',
                roleIn: currentUser.role,
                isStarred: false,
                joinedAt: new Date().toISOString(),
              },
            },
          ],
        }),
      });
    }

    // 4. Enrollments join
    if (url.includes('/enrollments/join')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Tham gia lớp học thành công',
          data: {
            id: 'enr-join-1',
            classId: 'cls-1',
            userId: currentUser.id,
            status: 'approved',
            roleIn: 'student',
            isStarred: false,
            joinedAt: new Date().toISOString(),
          },
        }),
      });
    }

    // 5. Topics
    if (url.includes('/topics')) {
      if (method === 'POST') {
        const postData = route.request().postDataJSON() || {};
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            message: 'Tạo chủ đề thành công',
            data: {
              id: 'top-new-1',
              title: postData.title || 'Chủ đề mới',
              classId: 'cls-1',
              materials: [],
              assignments: [],
              quizzes: [],
            },
          }),
        });
      }

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Success',
          data: [
            {
              id: 'top-1',
              title: 'Chương 1: Kiến trúc Web hiện đại',
              classId: 'cls-1',
              materials: [
                {
                  id: 'mat-1',
                  title: 'Slide Bài Giảng Chương 1.pdf',
                  materialType: 'pdf',
                  fileUrl: 'https://example.com/slide1.pdf',
                },
              ],
              assignments: [],
              quizzes: [],
            },
          ],
        }),
      });
    }

    // 6. Assignments
    if (url.includes('/assignments')) {
      if (method === 'POST') {
        const postData = route.request().postDataJSON() || {};
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            message: 'Giao bài tập thành công',
            data: {
              id: 'asg-new-1',
              title: postData.title || 'Bài tập mới',
              maxScore: postData.maxScore || 10,
              dueAt: postData.dueAt || new Date().toISOString(),
              classId: 'cls-1',
            },
          }),
        });
      }

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Success',
          data: [
            {
              id: 'asg-1',
              title: 'Bài tập 01: Thiết kế giao diện Next.js 16',
              maxScore: 10,
              dueAt: '2026-12-31T23:59:59.000Z',
              classId: 'cls-1',
              createdBy: 'u-teacher-1',
            },
          ],
        }),
      });
    }

    // 7. Submissions
    if (url.includes('/submissions')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Nộp bài tập thành công',
          data: {
            id: 'sub-1',
            assignmentId: 'asg-1',
            studentId: currentUser.id,
            score: null,
            submittedAt: new Date().toISOString(),
          },
        }),
      });
    }

    // 8. Meetings
    if (url.includes('/meetings')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Success',
          data: {
            id: 'meet-1',
            title: 'Buổi học trực tuyến tuần 1',
            token: 'mock-livekit-token-sample',
            serverUrl: 'wss://livekit.lms.edu.vn',
          },
        }),
      });
    }

    // 9. Quizzes
    if (url.includes('/quizzes')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Success',
          data: {
            id: 'quiz-1',
            title: 'Đề thi trắc nghiệm giữa kỳ',
            timeLimit: 15,
            questions: [
              {
                id: 'q-1',
                content: 'Server Components trong React 19 chạy ở đâu?',
                options: [
                  { id: 'opt-1', content: 'Chạy trực tiếp trên server' },
                  { id: 'opt-2', content: 'Chỉ chạy trên browser client' },
                ],
              },
            ],
          },
        }),
      });
    }

    // 10. Admin
    if (url.includes('/admin')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Success',
          data: {
            overview: {
              totalUsers: 1250,
              totalStudents: 1100,
              totalTeachers: 140,
              totalAdmins: 10,
              lockedUsers: 5,
              totalSchools: 15,
              activeSchools: 14,
              inactiveSchools: 1,
              totalClasses: 85,
              activeClasses: 80,
              archivedClasses: 5,
              totalEnrollments: 4200,
              totalQuizzes: 340,
              publicQuizzes: 200,
              privateQuizzes: 140,
              totalAttempts: 1200,
              totalAIRequests: 95,
            },
            schools: [
              {
                id: 'sch-1',
                name: 'Đại học Bách Khoa',
                shortname: 'HCMUT',
                status: 'active',
                totalStudents: 1100,
                totalTeachers: 140,
                totalClasses: 85,
              },
            ],
            users: [
              {
                id: 'u-1',
                fullName: 'Nguyễn Văn An',
                email: 'an@lms.edu.vn',
                role: 'student',
                status: 'active',
                school: { id: 'sch-1', name: 'Đại học Bách Khoa', shortname: 'HCMUT' },
              },
            ],
            classes: [
              {
                id: 'cls-1',
                title: 'Lập Trình Web Next.js 2026',
                courseCode: 'WEB2026',
                teacher: {
                  id: 'u-teacher-1',
                  fullName: 'TS. Nguyễn Văn Toàn',
                  email: 'toan@lms.edu.vn',
                  avatarUrl: null,
                },
                school: { id: 'sch-1', name: 'Đại học Bách Khoa', shortname: 'HCMUT' },
                subjectRef: { id: 'sub-1', code: 'IT101', name: 'Lập trình Web' },
                totalStudents: 35,
                maxStudents: 50,
                isPrivate: false,
                isArchived: false,
                createdAt: new Date().toISOString(),
              },
            ],
          },
        }),
      });
    }

    // Default fallback
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        message: 'Success',
        data: null,
      }),
    });
  });
}

export const test = base.extend<{
  teacherPage: Page;
  studentPage: Page;
  adminPage: Page;
}>({
  teacherPage: async ({ page }, use) => {
    await setupApiMocks(page, mockUsers.teacher);
    await use(page);
  },
  studentPage: async ({ page }, use) => {
    await setupApiMocks(page, mockUsers.student);
    await use(page);
  },
  adminPage: async ({ page }, use) => {
    await setupApiMocks(page, mockUsers.admin);
    await use(page);
  },
});

export { expect } from '@playwright/test';
