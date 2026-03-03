import { useState } from 'react';
import AlertBanner from '../components/ui/AlertBanner';

const Alerts = () => {
  const [alerts] = useState([
    { id: 1, type: 'error', title: 'Billing-Service DOWN', message: '0/2 instances actives', priority: 'critique' },
    { id: 2, type: 'warning', title: "Taux d'erreur élevé", message: 'GSM > 20%', priority: 'haute' },
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">🚨 Gestion des Alertes</h1>
      <div className="space-y-4">
        {alerts.map((alert) => (
          <AlertBanner key={alert.id} type={alert.type} title={alert.title} message={alert.message} />
        ))}
      </div>
    </div>
  );
};

export default Alerts;