'use client';

import Image from 'next/image';
import Portal from './Portal';
import styles from '@/styles/components/loader.module.scss';
import type { LoaderProps } from '@/utils/types';

export default function Loader({ message = 'Loading...' }: LoaderProps) {
  return (
    <Portal>
      <div className={styles.overlay}>
        <div className={styles.content}>
          <Image
            src="/icons/loader.svg"
            alt="Loading"
            width={48}
            height={48}
            className={styles.icon}
          />
          <span className={styles.message}>{message}</span>
        </div>
      </div>
    </Portal>
  );
}
