import type { RefObject } from 'react';

export type BrowserStatus =
  | 'disconnected'
  | 'connecting'
  | 'starting'
  | 'ready'
  | 'stopped'
  | 'error';

export type MouseButton = 'left' | 'right';

export interface Viewport {
  width: number;
  height: number;
}

export interface MousePosition {
  x: number;
  y: number;
}

export interface Service {
  name: string;
  icon: string;
}

export interface ErrorPopupProps {
  message: string;
  onClose: () => void;
}

export interface LoaderProps {
  message?: string;
}

export interface BrowserViewerProps {
  service: string;
  onClose: () => void;
  onError?: (error: string) => void;
}

export interface ServiceButtonProps {
  name: string;
  icon: string;
  service: string;
  onClick?: (service: string) => void;
}

export interface MouseMovePayload {
  x: number;
  y: number;
}

export interface MouseClickPayload extends MouseMovePayload {
  button: MouseButton;
}

export interface KeyPayload {
  key: string;
}

export interface ScrollPayload {
  deltaX: number;
  deltaY: number;
}

export interface StatusPayload {
  status: BrowserStatus;
}

export type SocketAction =
  | { type: 'mouse:move'; payload: MouseMovePayload }
  | { type: 'mouse:click'; payload: MouseClickPayload }
  | { type: 'mouse:down'; payload: { button: MouseButton } }
  | { type: 'mouse:up'; payload: { button: MouseButton } }
  | { type: 'keyboard:press'; payload: KeyPayload }
  | { type: 'keyboard:down'; payload: KeyPayload }
  | { type: 'keyboard:up'; payload: KeyPayload }
  | { type: 'keyboard:type'; payload: { text: string } }
  | { type: 'scroll'; payload: ScrollPayload }
  | { type: 'start'; payload: { service: string } }
  | { type: 'stop'; payload?: undefined };

export interface UseBrowserSocketReturn {
  status: BrowserStatus;
  error: string | null;
  viewport: Viewport;
  videoRef: RefObject<HTMLVideoElement | null>;
  start: (service: string) => void;
  stop: () => void;
  emit: (action: SocketAction) => void;
}
