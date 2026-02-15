import type { Viewport } from './types';

export const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

export const MIME_TYPE = 'video/webm;codecs=vp8';

export const DEFAULT_VIEWPORT: Viewport = {
  width: 1280,
  height: 720,
};

export const MOUSE_THROTTLE_MS = 30;

export const SPECIAL_KEYS = new Set([
  'Backspace',
  'Delete',
  'Enter',
  'Tab',
  'Escape',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Control',
  'Alt',
  'Shift',
  'Meta',
  'F1',
  'F2',
  'F3',
  'F4',
  'F5',
  'F6',
  'F7',
  'F8',
  'F9',
  'F10',
  'F11',
  'F12',
]);

export const STATUS_MESSAGES: Record<string, string> = {
  disconnected: 'Disconnected',
  connecting: 'Connecting...',
  starting: 'Starting browser...',
  ready: 'Connected',
  stopped: 'Stopped',
  error: 'Error',
};
