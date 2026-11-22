'use client';

import { io, Socket } from 'socket.io-client';
import { WS_SERVER_URL } from '@/config';

let liveQuizSocket: Socket | null = null;

// Initialize or return existing singleton socket client for /quiz-live namespace
export function getLiveQuizSocket(): Socket {
  if (!liveQuizSocket) {
    liveQuizSocket = io(`${WS_SERVER_URL}/quiz-live`, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  }
  return liveQuizSocket;
}

// Disconnect and clean up live quiz socket connection
export function disconnectLiveQuizSocket(): void {
  if (liveQuizSocket) {
    liveQuizSocket.removeAllListeners();
    liveQuizSocket.disconnect();
    liveQuizSocket = null;
  }
}
