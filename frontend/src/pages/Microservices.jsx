import { useState } from 'react';
import ServiceStatus from '../components/ui/ServiceStatus';

const Microservices = () => {
  const [services] = useState([
    { name: 'Order-Service', status: 'UP', instances: 3, cpu: '45%', memory: '60%' },
    { name: 'Billing-Service', status: 'DOWN', instances: 0, cpu: '—', memory: '—' },
    { name: 'Provisioning-Service', status: 'UP', instances: 2, cpu: '32%', memory: '48%' },
  ]);

  const handleCheckHealth = (serviceName) => alert(`Health check: ${serviceName}`);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">⚙️ Microservices</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <ServiceStatus key={service.name} service={service} onCheckHealth={handleCheckHealth} />
        ))}
      </div>
    </div>
  );
};

export default Microservices;