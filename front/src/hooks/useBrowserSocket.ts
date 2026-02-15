'use client';

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type RefObject,
} from 'react';
import { io, Socket } from 'socket.io-client';
import { SOCKET_URL, DEFAULT_VIEWPORT } from '@/utils/constants';
import type { BrowserStatus, Viewport, SocketAction } from '@/utils/types';

interface UseBrowserSocketProps {
  videoRef: RefObject<HTMLVideoElement | null>;
}

interface UseBrowserSocketReturn {
  status: BrowserStatus;
  error: string | null;
  viewport: Viewport;
  isReady: boolean;
  start: (service: string) => void;
  stop: () => void;
  emit: (action: SocketAction) => void;
}

export function useBrowserSocket({
  videoRef,
}: UseBrowserSocketProps): UseBrowserSocketReturn {
  const socketRef = useRef<Socket | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [status, setStatus] = useState<BrowserStatus>('disconnected');
  const [error, setError] = useState<string | null>(null);
  const [viewport, setViewport] = useState<Viewport>(DEFAULT_VIEWPORT);

  const isReady = status === 'ready';

  const initCanvas = useCallback(() => {
    const video = videoRef.current;
    if (!video) return false;

    if (!canvasRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = DEFAULT_VIEWPORT.width;
      canvas.height = DEFAULT_VIEWPORT.height;
      canvas.style.display = 'block';
      canvas.style.maxWidth = '100%';
      canvas.style.maxHeight = '100%';

      if (video.parentElement) {
        video.style.display = 'none';
        video.parentElement.appendChild(canvas);
        canvasRef.current = canvas;
      }
    }

    return true;
  }, [videoRef]);

  const start = useCallback(
    (service: string) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit('start', { service });
        return;
      }

      if (!initCanvas()) {
        setError('Failed to initialize canvas');
        return;
      }

      setStatus('connecting');
      setError(null);

      const socket = io(SOCKET_URL, { transports: ['websocket'] });
      socketRef.current = socket;

      socket.on('connect', () => {
        setStatus('starting');
        socket.emit('start', { service });
      });

      socket.on('status', (data: { status: BrowserStatus }) => {
        setStatus(data.status);
        if (data.status === 'error') {
          setError('Browser failed to start');
        }
      });

      socket.on('viewport', (newViewport: Viewport) => {
        setViewport(newViewport);
        if (canvasRef.current) {
          canvasRef.current.width = newViewport.width;
          canvasRef.current.height = newViewport.height;
        }
      });

      socket.on('stream', (chunk: ArrayBuffer) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const blob = new Blob([chunk], { type: 'image/jpeg' });
        const img = new Image();
        const url = URL.createObjectURL(blob);

        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
        };

        img.onerror = () => {
          URL.revokeObjectURL(url);
        };

        img.src = url;
      });

      socket.on('error', (data: { message: string }) => {
        setError(data.message);
        setStatus('error');
      });

      socket.on('disconnect', () => {
        setStatus('disconnected');
      });

      socket.on('connect_error', () => {
        setError('Connection failed');
        setStatus('error');
      });
    },
    [initCanvas],
  );

  const stop = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit('stop');
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    if (canvasRef.current) {
      canvasRef.current.remove();
      canvasRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.style.display = '';
    }

    setStatus('disconnected');
    setError(null);
  }, [videoRef]);

  const emit = useCallback(
    (action: SocketAction) => {
      if (socketRef.current?.connected && isReady) {
        socketRef.current.emit(action.type, action.payload);
      }
    },
    [isReady],
  );

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.emit('stop');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      if (canvasRef.current) {
        canvasRef.current.remove();
        canvasRef.current = null;
      }
    };
  }, []);

  return {
    status,
    error,
    viewport,
    isReady,
    start,
    stop,
    emit,
  };
}
