import { gradebookService } from '@/features/grades/services/gradebook.service';
import type { StudentClassProgress } from '@/types/class';

export const studentProgressService = {
  // Retrieves student's current real progress from gradebook record in a specific class
  async getStudentProgress(classId: string, studentId?: string): Promise<StudentClassProgress> {
    try {
      const record = await gradebookService.getStudentGradeRecord(classId, studentId);
      const att = record.attendanceSummary;

      return {
        averageScore: record.finalScore ?? 0,
        assignmentsCompleted: att?.submittedAssignments ?? 0,
        totalAssignments: att?.totalAssignments ?? 0,
        assignmentRate: att?.assignmentRate ?? 0,
        quizzesCompleted: att?.attemptedQuizzes ?? 0,
        totalQuizzes: att?.totalQuizzes ?? 0,
        quizRate: att?.quizRate ?? 0,
        meetAttended: att?.attendedSessions ?? 0,
        totalMeetings: att?.totalSessions ?? 0,
        meetRate: att?.sessionRate ?? 0,
      };
    } catch {
      return {
        averageScore: 0,
        assignmentsCompleted: 0,
        totalAssignments: 0,
        assignmentRate: 0,
        quizzesCompleted: 0,
        totalQuizzes: 0,
        quizRate: 0,
        meetAttended: 0,
        totalMeetings: 0,
        meetRate: 0,
      };
    }
  },
};
