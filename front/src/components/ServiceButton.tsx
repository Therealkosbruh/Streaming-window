import Image from 'next/image';
import styles from '@/styles/components/button.module.scss';
import type { ServiceButtonProps } from '@/utils/types';

export default function ServiceButton({
  name,
  icon,
  service,
  onClick,
}: ServiceButtonProps) {
  return (
    <button
      className={`${styles.serviceButton} ${styles[service]}`}
      onClick={() => onClick?.(service)}
    >
      <Image src={icon} alt={name} width={20} height={20} />
      <span>{name}</span>
    </button>
  );
}
