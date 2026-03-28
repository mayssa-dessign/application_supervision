import { useState, useEffect } from 'react';
import { Activity, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import StatCard from '../components/ui/StatCard';

const Dashboard = () => {
  const [stats, setStats] = useState({ totalOrders: 0, successRate: 0, failureRate: 0, activeServices: 0, activeAlerts: 0 });
  const [loading, setLoading] = useState(true);

  // MOCK DATA: Format strictement aligné sur les JSON de Spring Boot (camelCase, ISO 8601 pour les dates)
  const mockOrderEvolution = [
    { timestamp: "2024-03-01T00:00:00.000Z", successCount: 150, failureCount: 12 },
    { timestamp: "2024-03-02T00:00:00.000Z", successCount: 180, failureCount: 15 },
    { timestamp: "2024-03-03T00:00:00.000Z", successCount: 120, failureCount: 8 },
    { timestamp: "2024-03-04T00:00:00.000Z", successCount: 200, failureCount: 25 },
    { timestamp: "2024-03-05T00:00:00.000Z", successCount: 190, failureCount: 10 },
    { timestamp: "2024-03-06T00:00:00.000Z", successCount: 210, failureCount: 18 },
    { timestamp: "2024-03-07T00:00:00.000Z", successCount: 240, failureCount: 14 }
  ];

  const mockMarketDistribution = [
    { marketName: "GSM", totalVolume: 840 },
    { marketName: "ADSL", totalVolume: 405 }
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  useEffect(() => {
    // Simulation d'un appel API (fetch vers le backend Spring Boot)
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

        {/* Line Chart : Évolution */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">📈 Évolution des Commandes</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockOrderEvolution} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis
                  dataKey="timestamp"
                  stroke="#94a3b8"
                  tickFormatter={(val) => {
                    const date = new Date(val);
                    return `${date.getDate()}/${date.getMonth() + 1}`;
                  }}
                />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                  labelFormatter={(val) => new Date(val).toLocaleDateString()}
                />
                <Legend />
                <Line type="monotone" dataKey="successCount" name="Succès" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="failureCount" name="Échecs" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart : Répartition des Marchés */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 flex flex-col items-center">
          <h3 className="text-lg font-semibold text-white mb-4 self-start">🌐 Répartition par Marché</h3>
          <div className="h-72 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={mockMarketDistribution}
                   cx="50%"
                   cy="50%"
                   innerRadius={70}
                   outerRadius={100}
                   paddingAngle={5}
                   dataKey="totalVolume"
                   nameKey="marketName"
                   label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
                     const RADIAN = Math.PI / 180;
                     const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                     const x = cx + radius * Math.cos(-midAngle * RADIAN);
                     const y = cy + radius * Math.sin(-midAngle * RADIAN);

                     return (
                       <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                         {`${(percent * 100).toFixed(0)}%`}
                       </text>
                     );
                   }}
                 >
                   {mockMarketDistribution.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                 </Pie>
                 <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }} />
                 <Legend verticalAlign="bottom" height={36}/>
               </PieChart>
             </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;