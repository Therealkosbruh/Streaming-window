'use client';

import { useState } from 'react';
import ServiceButton from './ServiceButton';
import BrowserViewer from './BrowserViewer';
import servicesData from '@/configs/services.json';
import styles from '@/styles/components/dashboard.module.scss';

export default function Dashboard() {
  const [activeService, setActiveService] = useState<string | null>(null);

  const services = Object.entries(servicesData).map(([key, value]) => ({
    id: key,
    ...value,
  }));

  return (
    <section>
      <h1>Services</h1>
      <div className={styles.dashboard}>
        {services.map((service) => (
          <ServiceButton
            key={service.id}
            name={service.name}
            icon={service.icon}
            service={service.id}
            onClick={setActiveService}
          />
        ))}
      </div>

      {activeService && (
        <BrowserViewer
          service={activeService}
          onClose={() => setActiveService(null)}
        />
      )}
    </section>
  );
}
