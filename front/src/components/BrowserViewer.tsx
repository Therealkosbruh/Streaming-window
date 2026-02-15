'use client';

import { useRef, useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Portal from './Portal';
import Loader from './Loader';
import ErrorPopup from './ErrorPopup';
import { useBrowserSocket } from '@/hooks/useBrowserSocket';
import { throttle, getScaledCoordinates } from '@/utils/helpers';
import {
  SPECIAL_KEYS,
  MOUSE_THROTTLE_MS,
  STATUS_MESSAGES,
} from '@/utils/constants';
import styles from '@/styles/components/browserViewer.module.scss';
import type { BrowserViewerProps, MouseButton } from '@/utils/types';

const STATUS_COLOR_MAP: Record<string, string> = {
  ready: styles.statusReady,
  connecting: styles.statusConnecting,
  starting: styles.statusStarting,
  error: styles.statusError,
  disconnected: styles.statusDisconnected,
  stopped: styles.statusStopped,
};

export default function BrowserViewer({
  service,
  onClose,
}: BrowserViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoMounted, setIsVideoMounted] = useState(false);

  const { status, error, viewport, isReady, start, stop, emit } =
    useBrowserSocket({ videoRef });

  const isLoading = status === 'starting' || status === 'connecting';
  const hasError = status === 'error' || !!error;

  const videoCallbackRef = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    setIsVideoMounted(!!node);
  }, []);

  useEffect(() => {
    if (!isVideoMounted) return;

    start(service);
    return () => stop();
  }, [service, isVideoMounted, start, stop]);

  useEffect(() => {
    if (isReady) {
      containerRef.current?.focus();
    }
  }, [isReady]);

  const throttledMouseMove = useMemo(
    () =>
      throttle((x: number, y: number) => {
        emit({ type: 'mouse:move', payload: { x, y } });
      }, MOUSE_THROTTLE_MS),
    [emit],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isReady) return;
      const coords = getScaledCoordinates(e, containerRef.current, viewport);
      throttledMouseMove(coords.x, coords.y);
    },
    [isReady, viewport, throttledMouseMove],
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isReady) return;
      e.preventDefault();
      containerRef.current?.focus();

      const coords = getScaledCoordinates(e, containerRef.current, viewport);
      const button: MouseButton = e.button === 2 ? 'right' : 'left';

      emit({ type: 'mouse:click', payload: { ...coords, button } });
    },
    [isReady, viewport, emit],
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (!isReady) return;
      e.preventDefault();
      emit({ type: 'scroll', payload: { deltaX: e.deltaX, deltaY: e.deltaY } });
    },
    [isReady, emit],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!isReady) return;
      e.preventDefault();

      if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        emit({ type: 'keyboard:type', payload: { text: e.key } });
      } else if (SPECIAL_KEYS.has(e.key)) {
        emit({ type: 'keyboard:down', payload: { key: e.key } });
      }
    },
    [isReady, emit],
  );

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!isReady) return;
      e.preventDefault();

      if (SPECIAL_KEYS.has(e.key)) {
        emit({ type: 'keyboard:up', payload: { key: e.key } });
      }
    },
    [isReady, emit],
  );

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  const handleClose = useCallback(() => {
    stop();
    onClose();
  }, [stop, onClose]);

  const handleErrorClose = useCallback(() => {
    stop();
    onClose();
  }, [stop, onClose]);

  return (
    <Portal>
      <div className={styles.overlay}>
        <div className={styles.viewer}>
          <div className={styles.header}>
            <span
              className={`${styles.status} ${STATUS_COLOR_MAP[status] || ''}`}
            >
              {STATUS_MESSAGES[status] || status}
            </span>
            <button className={styles.closeButton} onClick={handleClose}>
              <Image
                src="/icons/close.svg"
                alt="Close"
                width={16}
                height={16}
              />
            </button>
          </div>

          <div
            ref={containerRef}
            className={styles.browserFrame}
            tabIndex={0}
            onMouseMove={handleMouseMove}
            onClick={handleClick}
            onWheel={handleWheel}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onContextMenu={handleContextMenu}
          >
            <video
              ref={videoCallbackRef}
              className={styles.video}
              autoPlay
              playsInline
              muted={false}
            />
          </div>
        </div>
      </div>

      {isLoading && <Loader message={STATUS_MESSAGES[status]} />}
      {hasError && error && (
        <ErrorPopup message={error} onClose={handleErrorClose} />
      )}
    </Portal>
  );
}
