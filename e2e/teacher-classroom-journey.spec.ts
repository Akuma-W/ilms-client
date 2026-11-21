import { test, expect } from './fixtures/auth.fixture';

test.describe('E2E Critical Journey 1: Teacher Classroom Management Workflow', () => {
  test('Teacher can view classes, trigger class creation modal, and navigate classroom tabs', async ({
    teacherPage: page,
  }) => {
    // 1. Visit Classes Dashboard
    await page.goto('/classes');

    // 2. Expect class card to be visible
    await expect(page.getByText('Lập Trình Web Next.js 2026')).toBeVisible({ timeout: 10000 });

    // 3. Trigger Create Class Modal
    const createClassBtn = page.getByRole('button', { name: /tạo lớp/i }).first();
    if (await createClassBtn.isVisible()) {
      await createClassBtn.click();
      await expect(page.getByRole('heading', { name: /tạo lớp học/i })).toBeVisible();
      // Close modal
      const closeBtn = page.getByRole('button', { name: /hủy|đóng/i }).first();
      if (await closeBtn.isVisible()) {
        await closeBtn.click();
      }
    }

    // 4. Enter classroom
    await page.goto('/classes/cls-1/overview');

    // 5. Verify classroom overview renders tabs and header
    await expect(page.getByText(/lập trình web/i)).toBeVisible();

    // 6. Navigate to Materials tab
    await page.goto('/classes/cls-1/materials');
    await expect(page.getByText(/học liệu|bài giảng/i).first()).toBeVisible();

    // 7. Navigate to Assignments tab
    await page.goto('/classes/cls-1/assignments');
    await expect(page.getByText(/bài tập/i).first()).toBeVisible();

    // 8. Navigate to Gradebook
    await page.goto('/classes/cls-1/grades');
    await expect(page.getByText(/bảng điểm|sổ điểm/i).first()).toBeVisible();
  });
});
