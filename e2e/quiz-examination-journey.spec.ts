import { test, expect } from './fixtures/auth.fixture';

test.describe('E2E Critical Journey 3: Quiz Studio & Examination Arena Workflow', () => {
  test('Teacher can enter Quiz Studio and examine quiz creation interface', async ({
    teacherPage: page,
  }) => {
    // 1. Visit Quiz Studio Create Page
    await page.goto('/quizzes/create');

    // 2. Verify Quiz Studio header and inputs
    await expect(page.getByPlaceholder(/nhập tên bài trắc nghiệm/i).first()).toBeVisible({
      timeout: 10000,
    });
    await expect(page.getByRole('button', { name: /lưu|xuất bản/i }).first()).toBeVisible();

    // 3. Navigate to classroom quizzes list
    await page.goto('/classes/cls-1/quizzes');
    await expect(page.getByText(/trắc nghiệm|bài kiểm tra/i).first()).toBeVisible();
  });

  test('Student can navigate to class quizzes and inspect exam status', async ({
    studentPage: page,
  }) => {
    // 1. Visit Quizzes Tab in Classroom
    await page.goto('/classes/cls-1/quizzes');
    await expect(page.getByText(/trắc nghiệm|kiểm tra/i).first()).toBeVisible();
  });
});
