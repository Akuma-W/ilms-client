export interface MeetingAttendanceLogSegment {
  joinedAt: string;
  leftAt: string | null;
  lastPingAt: string;
  durationSeconds: number;
}

export interface MeetingSession {
  id: string;
  title: string;
  description?: string | null;
  roomName: string;
  startTime: string;
  endTime?: string | null;
  expectedDurationSeconds?: number;
  isLive: boolean;
  isGraded: boolean;
  recordingUrl?: string | null;
  classId: string;
  attendanceCount?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface MeetingAttendance {
  id: string;
  sessionId: string;
  classId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  identityCode?: string | null;
  avatarUrl?: string | null;
  joinedAt: string;
  durationSeconds?: number | null;
  durationMinutes?: number | null;
  leaveCount?: number;
  attendanceRatePercent?: number;
  expectedDurationSeconds?: number;
  attendanceLogs?: MeetingAttendanceLogSegment[];
}

export interface MeetingTokenResponse {
  token: string;
  serverUrl: string;
  roomName: string;
  session: MeetingSession;
}

export interface CreateMeetingInput {
  title: string;
  description?: string;
  startTime: string;
  notifyStudents?: boolean;
  language?: 'vi' | 'en';
  isGraded?: boolean;
  recurringWeeks?: number;
  expectedDurationSeconds?: number;
}

export interface UpdateMeetingInput {
  title?: string;
  description?: string;
  startTime?: string;
  isGraded?: boolean;
  expectedDurationSeconds?: number;
}

export interface CloseMeetingInput {
  recordingUrl?: string;
  forceCloseRoom?: boolean;
}
