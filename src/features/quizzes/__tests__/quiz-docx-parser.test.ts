import { describe, it, expect } from 'vitest';
import { parseQuizText } from '../utils/quiz-docx-parser.util';
import { QuestionType } from '@/types/enum';

describe('quiz-docx-parser Unit Tests', () => {
  it('should parse metadata and single choice question correctly', () => {
    const rawDocxContent = `
[TÊN ĐỀ THI]: Kiểm tra kiến thức Next.js 16
[THỜI GIAN]: 45
[MÔ TẢ]: Đề thi trắc nghiệm học phần Lập trình Web

NỘI DUNG ĐỀ THI
Câu 1: [1.0 điểm] Server Component trong Next.js App Router là gì?
*A. Component chạy mặc định trên server và không gửi JS bundle về client
B. Component chỉ chạy trên trình duyệt client
C. Component dùng để render HTML tĩnh không hỗ trợ async
D. Component chạy trên Web Worker
Giải thích: Server Component giúp giảm kích thước JS bundle cho client.
    `.trim();

    const result = parseQuizText(rawDocxContent);

    expect(result.title).toBe('Kiểm tra kiến thức Next.js 16');
    expect(result.timeLimit).toBe(45);
    expect(result.description).toBe('Đề thi trắc nghiệm học phần Lập trình Web');
    expect(result.questions).toHaveLength(1);

    const q1 = result.questions[0];
    expect(q1.content).toBe('Server Component trong Next.js App Router là gì?');
    expect(q1.points).toBe(1.0);
    expect(q1.questionType).toBe(QuestionType.multiple_choice);
    expect(q1.options).toHaveLength(4);
    expect(q1.options[0].isCorrect).toBe(true);
    expect(q1.options[1].isCorrect).toBe(false);
    expect(q1.explanation).toBe(
      'Server Component giúp giảm kích thước JS bundle cho client.',
    );
  });

  it('should detect multiple select question type from explicit tag', () => {
    const rawDocxContent = `
Câu 1: [nhiều đáp án] Các tính năng mới trong React 19 là gì?
*A. Actions và useActionState
*B. Server Components
C. Class components lifecycle mới
D. Redux tích hợp sẵn
Đáp án: A, B
    `.trim();

    const result = parseQuizText(rawDocxContent);
    expect(result.questions).toHaveLength(1);
    const q = result.questions[0];
    expect(q.questionType).toBe(QuestionType.multiple_select);
    expect(q.options[0].isCorrect).toBe(true);
    expect(q.options[1].isCorrect).toBe(true);
    expect(q.options[2].isCorrect).toBe(false);
  });
});
