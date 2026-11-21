import { test, expect } from './fixtures/auth.fixture';

test.describe('E2E Critical Journey 4: Admin Governance & System Operations Workflow', () => {
  test('Admin can access Dashboard, manage schools, users, classes and quizzes', async ({
    adminPage: page,
  }) => {
    // 1. Visit Admin Dashboard
    await page.goto('/admin');
    await expect(page.getByText(/quản trị hệ thống|tổng quan|dashboard/i).first()).toBeVisible({
      timeout: 10000,
    });

    // 2. Visit Schools Management
    await page.goto('/admin/schools');
    await expect(page.getByText(/quản lý trường học|danh sách trường/i).first()).toBeVisible();

    // 3. Visit Users Management
    await page.goto('/admin/users');
    await expect(page.getByText(/quản lý người dùng|danh sách người dùng/i).first()).toBeVisible();

    // 4. Visit Classes Monitoring
    await page.goto('/admin/classes');
    await expect(page.getByText(/giám sát lớp học|danh sách lớp/i).first()).toBeVisible();

    // 5. Visit Quizzes Bank Governance
    await page.goto('/admin/quizzes');
    await expect(page.getByText(/ngân hàng đề thi|quản lý đề thi/i).first()).toBeVisible();
  });
});
