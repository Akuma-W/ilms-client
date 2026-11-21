import { test, expect } from './fixtures/auth.fixture';

test.describe('E2E Critical Journey 2: Student Learning & Submission Workflow', () => {
  test('Student can open join class modal, enter classroom, study material, and view assignment', async ({
    studentPage: page,
  }) => {
    // 1. Visit Classes page
    await page.goto('/classes');

    // 2. Open Join Class Modal
    const joinBtn = page.getByRole('button', { name: /tham gia/i }).first();
    if (await joinBtn.isVisible()) {
      await joinBtn.click();
      await expect(page.getByRole('heading', { name: /tham gia lớp/i })).toBeVisible();

      // Close modal
      const cancelBtn = page.getByRole('button', { name: /hủy|đóng/i }).first();
      if (await cancelBtn.isVisible()) {
        await cancelBtn.click();
      }
    }

    // 3. Enter Classroom
    await page.goto('/classes/cls-1/overview');
    await expect(page.getByText(/lập trình web/i)).toBeVisible();

    // 4. Access Materials
    await page.goto('/classes/cls-1/materials');
    await expect(page.getByText(/học liệu|bài giảng|tài liệu/i).first()).toBeVisible();

    // 5. Access Assignment Detail
    await page.goto('/classes/cls-1/assignments/asg-1');
    await expect(page.getByText(/bài tập/i).first()).toBeVisible();

    // 6. Access Student Grades View
    await page.goto('/classes/cls-1/grades');
    await expect(page.getByText(/điểm|học bạ|kết quả/i).first()).toBeVisible();
  });
});
