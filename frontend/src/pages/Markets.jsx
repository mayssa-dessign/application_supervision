import { useState, useEffect } from 'react';
import { Smartphone, Laptop, TrendingUp, TrendingDown, Users, Activity, Loader, BarChart as BarIcon } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { ordersService } from '../services/ordersService';

const Markets = () => {
  const [gsmStats, setGsmStats] = useState({ totalTotal: 0, succes: 0, echecs: 0, tauxSucces: 0 });
  const [adslStats, setAdslStats] = useState({ totalTotal: 0, succes: 0, echecs: 0, tauxSucces: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMarketsData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [gsm, adsl] = await Promise.all([
          ordersService.getStatsByMarket('GSM').catch(() => null),
          ordersService.getStatsByMarket('ADSL').catch(() => null)
        ]);

        if (gsm) setGsmStats(gsm);
        if (adsl) setAdslStats(adsl);

        if (!gsm && !adsl) {
          setError("Service indisponible sur le port 8081.");
        }
      } catch (err) {
        setError("Erreur de récupération.");
      } finally {
        setLoading(false);
      }
    };
    fetchMarketsData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-900 dark:text-white">
        <Loader className="w-8 h-8 animate-spin mb-4 text-blue-500" />
        <p className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest text-xs">Chargement des flux réels...</p>
      </div>
    );
  }

  const markets = [
    {
      id: 'GSM',
      name: 'Mobile',
      stats: gsmStats,
      color: 'blue',
      icon: <Smartphone className="w-8 h-8 text-blue-400" />
    },
    {
      id: 'ADSL',
      name: 'Fixe',
      stats: adslStats,
      color: 'purple',
      icon: <Laptop className="w-8 h-8 text-purple-400" />
    }
  ];

  // Calcul sécurisé des totaux et pourcentages pour éviter NaN
  const getSafeStats = (s) => {
    const total = s.totalTotal || (s.succes + s.echecs) || 0;
    const rate = total > 0 ? ((s.succes / total) * 100).toFixed(1) : "0.0";
    return { total, rate };
  };

  return (
    <div className="space-y-6 p-2 transition-colors duration-300">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3 uppercase tracking-tighter">
          📊 Supervision des Marchés
        </h1>
        {error && <span className="text-xs text-red-600 dark:text-red-400 bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20">{error}</span>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {markets.map((m) => (
          <div key={m.id} className="bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-2xl p-6 hover:border-black/10 dark:hover:border-white/20 transition-all relative overflow-hidden group shadow-2xl backdrop-blur-md">

            <div className="flex justify-between items-start mb-8 relative z-10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-black/5 dark:bg-white/5 rounded-xl border border-black/5 dark:border-white/10 group-hover:scale-110 transition-transform">
                  {m.icon}
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white mb-1">{m.name}</h2>
                  <div className="flex items-center gap-1 text-[10px] text-slate-500 uppercase font-bold tracking-widest">
                    <Activity className="w-3 h-3 text-emerald-500" /> Données en direct
                  </div>
                </div>
              </div>
              <div className={`flex items-center gap-1.5 font-bold ${Number(getSafeStats(m.stats).rate) > 85 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {Number(getSafeStats(m.stats).rate) > 85 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                {getSafeStats(m.stats).rate}%
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl p-4">
                <p className="text-slate-500 text-[10px] uppercase font-bold mb-1">Total</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{getSafeStats(m.stats).total.toLocaleString()}</p>
              </div>
              <div className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl p-4">
                <p className="text-emerald-600 dark:text-emerald-400 text-[10px] uppercase font-bold mb-1">Succès</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{(m.stats.succes || 0).toLocaleString()}</p>
              </div>
              <div className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl p-4">
                <p className="text-rose-600 dark:text-rose-400 text-[10px] uppercase font-bold mb-1">Échecs</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{(m.stats.echecs || 0).toLocaleString()}</p>
              </div>
              <div className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl p-4">
                <p className="text-blue-600 dark:text-blue-400 text-[10px] uppercase font-bold mb-1">Type</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{m.id}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
        <div className="bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-3 mb-8">
            <BarIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Comparaison Performance Marchés</h3>
          </div>
          
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: 'GSM (Mobile)', succès: gsmStats.succes, échecs: gsmStats.echecs },
                  { name: 'ADSL (Fixe)', succès: adslStats.succes, échecs: adslStats.echecs },
                ]}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={document.documentElement.classList.contains('dark') ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                 <Tooltip 
                  contentStyle={{ 
                    backgroundColor: document.documentElement.classList.contains('dark') ? '#0f172a' : '#ffffff', 
                    borderRadius: '16px', 
                    border: document.documentElement.classList.contains('dark') ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)', 
                    color: document.documentElement.classList.contains('dark') ? '#f8fafc' : '#0f172a',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: document.documentElement.classList.contains('dark') ? '#f8fafc' : '#0f172a' }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  formatter={(value) => <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{value}</span>}
                />
                <Bar dataKey="succès" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={60} />
                <Bar dataKey="échecs" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl p-8 text-center border-dashed backdrop-blur-sm">
        <p className="text-slate-500 text-sm italic font-medium uppercase tracking-widest text-[10px]">
          Analyse de performance métier consolidée • Port 8081
        </p>
      </div>
    </div>
  );
};

export default Markets;