// Formats a date value into localized dd/MM/yyyy Vietnamese calendar text
export function formatDateVi(date?: string | Date | null, fallback = ''): string {
  if (!date) return fallback;
  const parsed = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

// Formats a timestamp into localized HH:mm dd/MM/yyyy Vietnamese date-time text
export function formatDateTimeVi(date?: string | Date | null, fallback = '-'): string {
  if (!date) return fallback;
  const parsed = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

// Converts a Date or ISO timestamp into local YYYY-MM-DDTHH:mm string for datetime-local inputs
export function formatDatetimeLocalInput(date?: string | Date | null): string {
  if (!date) return '';
  const parsed = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return '';
  const tzOffsetMs = parsed.getTimezoneOffset() * 60000;
  return new Date(parsed.getTime() - tzOffsetMs).toISOString().slice(0, 16);
}

// Formats seconds into clock string MM:SS or HH:MM:SS
export function formatDurationClock(totalSeconds?: number | null): string {
  const secs = Math.max(0, Math.floor(totalSeconds ?? 0));
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const rem = secs % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(rem)}`;
  }
  return `${pad(minutes)}:${pad(rem)}`;
}

// Formats seconds into human-readable Vietnamese duration text (e.g. "30 phút 0s" or "45 giây")
export function formatDurationText(totalSeconds?: number | null): string {
  const secs = Math.max(0, Math.round(totalSeconds ?? 0));
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return mins > 0 ? `${mins} phút ${rem}s` : `${rem} giây`;
}
