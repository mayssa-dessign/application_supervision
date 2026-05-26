import { useState, useEffect } from 'react';
import { Activity, CheckCircle, XCircle, AlertTriangle, RefreshCw, Loader2, Shield } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area, BarChart, Bar
} from 'recharts';
import StatCard from '../components/ui/StatCard';
import AlertBanner from '../components/ui/AlertBanner';
import { ordersService } from '../services/ordersService';
import { alertService } from '../services/alertService';

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, succes: 0, echecs: 0, tauxSucces: 0 });
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marketStats, setMarketStats] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const COLORS = ['#3b82f6', '#ef4444', '#06b6d4', '#f59e0b'];



  const parseDate = (dateValue) => {
    if (!dateValue) return null;

    // 1. Support du format tableau JSON [YYYY, MM, DD, HH, mm]
    if (Array.isArray(dateValue)) {
      return new Date(dateValue[0], dateValue[1] - 1, dateValue[2], dateValue[3] || 0, dateValue[4] || 0);
    }

    // 2. Si ce n'est pas une chaîne, on tente la conversion directe
    if (typeof dateValue !== 'string') {
      const d = new Date(dateValue);
      return isNaN(d.getTime()) ? null : d;
    }

    // 3. Support du format dd/MM/yyyy
    if (dateValue.includes('/')) {
      const p = dateValue.split(/[\s/:]+/);
      if (p.length >= 3) {
        // Supposons jour/mois/année
        const day = parseInt(p[0]);
        const month = parseInt(p[1]);
        const year = parseInt(p[2]);
        const hour = parseInt(p[3]) || 0;
        // Si l'année est sur 2 chiffres (ex: 24), on ajoute 2000
        const fullYear = year < 100 ? 2000 + year : year;
        return new Date(fullYear, month - 1, day, hour, 0, 0);
      }
    }

    const d = new Date(dateValue);
    return isNaN(d.getTime()) ? null : d;
  };

  const fetchDashboardData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      setError(null);
      const [statsData, alertsData, gsmData, adslData, allOrders] = await Promise.all([
        ordersService.getStats().catch(() => ({ total: 0, succes: 0, echecs: 0 })),
        alertService.getActives().catch(() => []),
        ordersService.getStatsByMarket('GSM').catch(() => null),
        ordersService.getStatsByMarket('ADSL').catch(() => null),
        ordersService.getAll().catch(() => [])
      ]);

      if (statsData) {
        const total = statsData.total || 0;
        const succes = statsData.succes || 0;
        const echecs = statsData.echecs || 0;
        const tauxSucces = total > 0 ? (succes / total) * 100 : 0;
        setStats({ total, succes, echecs, tauxSucces });
      }

      // Traitement des données par marché
      const mStats = [];
      if (gsmData) mStats.push({ name: 'GSM', succes: gsmData.succes, echecs: gsmData.echecs });
      if (adslData) mStats.push({ name: 'ADSL', succes: adslData.succes, echecs: adslData.echecs });
      setMarketStats(mStats);

      // Génération de la tendance réelle (groupement par heure)
      const ordersList = Array.isArray(allOrders) ? allOrders : (allOrders?.content || []);
      
      if (ordersList.length > 0) {
        const hourlyData = {};
        ordersList.forEach(order => {
          // Utiliser timing.receivedAt si disponible, sinon executionDate
          const date = parseDate(order.timing?.receivedAt || order.executionDate);
          
          if (date) {
            const hour = `${date.getHours().toString().padStart(2, '0')}:00`;
            if (!hourlyData[hour]) {
              hourlyData[hour] = { time: hour, total: 0, ok: 0, ts: date.getTime() };
            }
            hourlyData[hour].total += 1;
            // Vérifier le statut (soit dans result.status, soit à la racine)
            const isOk = order.result?.status?.toLowerCase() === 'passed' || 
                         order.status?.toLowerCase() === 'succes' || 
                         order.status?.toLowerCase() === 'passed';
            if (isOk) hourlyData[hour].ok += 1;
            // Garder le timestamp le plus ancien de l'heure pour le tri
            if (date.getTime() < hourlyData[hour].ts) hourlyData[hour].ts = date.getTime();
          }
        });

        const sortedTrend = Object.values(hourlyData).sort((a, b) => a.ts - b.ts);
        setTrendData(sortedTrend.slice(-12));
      }

      if (alertsData) setActiveAlerts(Array.isArray(alertsData) ? alertsData : []);
    } catch (err) {
      console.error("Erreur générale dashboard:", err);
      setError("Impossible de charger les données du NOC.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => fetchDashboardData(), 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !stats?.total) return (
    <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
      <p className="text-blue-400 font-bold tracking-widest animate-pulse uppercase text-xs">Initialisation de la surveillance NOC...</p>
    </div>
  );

  if (error && !stats?.total) return (
    <div className="flex items-center justify-center h-[70vh] p-8">
      <div className="glass-panel border-red-500/30 p-10 rounded-3xl max-w-md text-center">
        <div className="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">🔴 Panne de connexion</h2>
        <p className="text-slate-600 text-sm mb-8">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-500/20"
        >
          Récupérer la liaison
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in p-2">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Live Feed</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">
            <span className="text-gradient">Supervision NOC</span>
          </h1>
        </div>
        <div className="flex flex-col items-center">
          <button 
            onClick={() => fetchDashboardData(true)} 
            disabled={loading}
            className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all shadow-xl group disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 text-slate-400 group-hover:text-blue-400 transition-colors ${loading ? 'animate-spin' : ''}`} />
          </button>
          <span className="text-[10px] text-slate-500 font-black mt-2 uppercase tracking-widest">Refresh: 30s</span>
        </div>
      </div>

      {/* Section des Alertes Actives */}
      {activeAlerts && activeAlerts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
            <span className="text-xs font-black text-orange-500/80 uppercase tracking-[0.2em]">Incidents Critiques</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeAlerts.map((alert) => (
              <AlertBanner
                key={alert.id || Math.random()}
                type={alert.priorite === 'CRITIQUE' ? 'error' : 'warning'}
                title={alert.serviceName || 'Service Inconnu'}
                message={alert.message || 'Alerte système détectée'}
              />
            ))}
          </div>
        </div>
      )}

      {/* Cartes de Statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Flux"
          value={(stats?.total || 0).toLocaleString()}
          trend="Volume de données"
          trendUp={true}
          icon={Activity}
          color="#2563eb"
        />
        <StatCard
          title="Commandes/OK"
          value={(stats?.succes || 0).toLocaleString()}
          trend={`${(stats?.tauxSucces || 0).toFixed(1)}% Succès`}
          trendUp={(stats?.tauxSucces || 0) > 90}
          icon={CheckCircle}
          color="#10b981"
        />
        <StatCard
          title="Échecs Réseau"
          value={(stats?.echecs || 0).toLocaleString()}
          trend="Action requise"
          trendUp={(stats?.echecs || 0) === 0}
          icon={XCircle}
          color="#f43f5e"
        />
        <StatCard
          title="Health Score"
          value={activeAlerts?.length === 0 ? "OPTIMAL" : "STRESS"}
          trend={`${activeAlerts?.length || 0} Alertes`}
          trendUp={activeAlerts?.length === 0}
          icon={Shield}
          color={activeAlerts?.length === 0 ? "#059669" : "#d97706"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Graphique de répartition Succès/Échecs */}
        <div className="lg:col-span-2 glass-panel border-black/5 dark:border-white/10 rounded-3xl p-8 relative overflow-hidden group shadow-2xl bg-white/50 dark:bg-slate-900/50">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <Activity className="w-32 h-32 text-blue-500" />
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-8 border-l-4 border-blue-600 pl-4 uppercase tracking-tighter">Analytique Performance</h3>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Succès', value: stats.succes },
                    { name: 'Échecs', value: stats.echecs }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={90}
                  outerRadius={120}
                  paddingAngle={8}
                  dataKey="value"
                  labelLine={false}
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  <Cell fill="#3b82f6" stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} strokeWidth={2} />
                  <Cell fill="#f43f5e" stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} strokeWidth={2} />
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                    borderRadius: '16px',
                    border: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
                    color: theme === 'dark' ? '#f8fafc' : '#1e293b',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                  itemStyle={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontSize: '12px', fontWeight: '900' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-10 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_8px_#3b82f640]"></div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Favorable</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full shadow-[0_0_8px_#ef444440]"></div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Critique</span>
            </div>
          </div>
        </div>

        {/* Détails par Marché */}
        <div className="glass-panel border-black/5 dark:border-white/10 rounded-3xl p-8 flex flex-col justify-between shadow-2xl bg-white/50 dark:bg-slate-900/50">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tighter">Focus Marché</h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mb-8">Unité : GSM & DATA</p>

            <div className="space-y-10">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Connectivité</span>
                  <span className="text-emerald-400 text-[10px] font-black px-2 py-0.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">LIVE</span>
                </div>
                <div className="relative pt-1">
                  <div className="flex mb-4 items-center justify-between">
                    <span className="text-xs font-black text-slate-600 dark:text-slate-200">QoS (Quality of Service)</span>
                    <span className="text-sm font-black text-blue-600 dark:text-blue-400">{stats.tauxSucces?.toFixed(1)}%</span>
                  </div>
                  <div className="overflow-hidden h-2.5 mb-2 flex rounded-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                    <div
                      style={{ width: `${stats.tauxSucces}%` }}
                      className="shadow-[0_0_15px_rgba(59,130,246,0.3)] flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-blue-600 to-cyan-500 transition-all duration-1000"
                    ></div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-2xl">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold italic">
                  * Les métriques sont synchronisées avec le micro-service de commandes distribuant les charges sur le cluster telecom.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-black/5 dark:border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_#3b82f6]"></div>
              <span className="text-[10px] font-black text-slate-500 dark:text-slate-300 uppercase tracking-widest">Node: Primary-DC-8081</span>
            </div>
          </div>
        </div>
      </div>

      {/* NOUVEAUX GRAPHIQUES : Évolution et Comparaison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Graphique de Tendance (Timeline) */}
        <div className="glass-panel border-black/5 dark:border-white/10 rounded-3xl p-8 shadow-2xl bg-white/50 dark:bg-slate-900/50">
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-8 border-l-4 border-indigo-600 pl-4 uppercase tracking-tighter">Flux Temporel (24h)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} 
                  vertical={false} 
                />
                <XAxis 
                  dataKey="time" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  fontWeight="bold" 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  fontWeight="bold" 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff',
                    borderRadius: '16px',
                    border: 'none',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2)',
                    color: theme === 'dark' ? '#f8fafc' : '#1e293b'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#3b82f6" 
                  strokeWidth={4} 
                  dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="ok" 
                  stroke="#10b981" 
                  strokeWidth={4} 
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Comparaison Marché (Bar Chart) */}
        <div className="glass-panel border-black/5 dark:border-white/10 rounded-3xl p-8 shadow-2xl bg-white/50 dark:bg-slate-900/50">
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-8 border-l-4 border-cyan-500 pl-4 uppercase tracking-tighter">Performance par Secteur</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marketStats}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }}
                  contentStyle={{ backgroundColor: theme === 'dark' ? '#1e293b' : '#ffffff', borderRadius: '12px', border: 'none' }}
                />
                <Bar dataKey="succes" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                <Bar dataKey="echecs" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;