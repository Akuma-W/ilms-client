'use client';

import { useEffect } from 'react';
import { meetingsService } from '../services/meetings.service';

const MEETING_HEARTBEAT_MS = 30000;

interface UseMeetingHeartbeatOptions {
  meetingId: string;
  active: boolean;
}

// Dispatches 30s attendance heartbeats and keepalive leave signal on exit
export function useMeetingHeartbeat({ meetingId, active }: UseMeetingHeartbeatOptions) {
  useEffect(() => {
    if (!meetingId || !active) return;

    const timer = setInterval(() => {
      void meetingsService.sendHeartbeat(meetingId);
    }, MEETING_HEARTBEAT_MS);

    const handleBeforeUnload = () => {
      meetingsService.sendLeaveKeepalive(meetingId);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      meetingsService.sendLeaveKeepalive(meetingId);
    };
  }, [meetingId, active]);
}
