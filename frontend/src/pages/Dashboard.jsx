import { useState, useEffect } from 'react';
import { Activity, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import StatCard from '../components/ui/StatCard';

const Dashboard = () => {
  const [stats, setStats] = useState({ totalOrders: 0, successRate: 0, failureRate: 0, activeServices: 0, activeAlerts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setStats({ totalOrders: 1245, successRate: 87, failureRate: 13, activeServices: 8, activeAlerts: 3 });
      setLoading(false);
    }, 500);
  }, []);

  if (loading) return <div className="text-white">Chargement...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">📊 Tableau de Bord</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Commandes" value={stats.totalOrders.toLocaleString()} trend="12% vs semaine dernière" trendUp={true} icon={Activity} color="#3b82f6" />
        <StatCard title="Taux de Succès" value={`${stats.successRate}%`} trend="2% vs semaine dernière" trendUp={true} icon={CheckCircle} color="#10b981" />
        <StatCard title="Taux d'Échec" value={`${stats.failureRate}%`} trend="1% vs semaine dernière" trendUp={false} icon={XCircle} color="#ef4444" />
        <StatCard title="Services Actifs" value={`${stats.activeServices}/10`} trend={`${stats.activeAlerts} alertes actives`} trendUp={stats.activeAlerts === 0} icon={AlertTriangle} color="#f59e0b" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">📈 Évolution des Commandes</h3>
          <div className="h-64 flex items-center justify-center text-gray-400">Graphique à intégrer (Recharts)</div>
        </div>
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">🌐 Répartition par Marché</h3>
          <div className="h-64 flex items-center justify-center text-gray-400">Graphique à intégrer (Recharts)</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;