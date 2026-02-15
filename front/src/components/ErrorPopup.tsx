'use client';

import Portal from './Portal';
import styles from '@/styles/components/errorPopup.module.scss';
import type { ErrorPopupProps } from '@/utils/types';

export default function ErrorPopup({ message, onClose }: ErrorPopupProps) {
  return (
    <Portal>
      <div className={styles.overlay} onClick={onClose}>
        <div className={styles.popup} onClick={(e) => e.stopPropagation()}>
          <div className={styles.header}>
            <span className={styles.title}>Error</span>
            <button
              className={styles.closeButton}
              onClick={onClose}
              aria-label="Close"
            >
              &times;
            </button>
          </div>
          <div className={styles.body}>
            <p className={styles.message}>{message}</p>
          </div>
          <div className={styles.footer}>
            <button className={styles.button} onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
