import { useState } from 'react';
import OrdersTable from '../components/ui/OrdersTable';
import AlertBanner from '../components/ui/AlertBanner';

const Orders = () => {
  const [orders] = useState([
    { id: 'ORD-001', market: 'GSM', action: 'Activation', status: 'success', time: '10:30' },
    { id: 'ORD-002', market: 'GSM', action: 'Activation', status: 'failed', time: '10:35' },
    { id: 'ORD-003', market: 'ADSL', action: 'Suspension', status: 'success', time: '10:40' },
  ]);

  const handleViewDetails = (order) => alert(`Détails de la commande ${order.id}`);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">📋 Historique des Commandes</h1>
      <AlertBanner type="info" message="Affichage des 50 dernières commandes" />
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
        <OrdersTable orders={orders} onViewDetails={handleViewDetails} />
      </div>
    </div>
  );
};

export default Orders;