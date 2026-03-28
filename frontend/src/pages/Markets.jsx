import { useState } from 'react';
import { Smartphone, Router, TrendingUp, TrendingDown, Users, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

const Markets = () => {
  // MOCK DATA: Format attendu du controleur Spring Boot (ex: /api/v1/markets/stats)
  const [marketsData] = useState([
    {
      marketId: 'GSM',
      name: 'Mobile (GSM)',
      activeContracts: 145230,
      dailyActivations: 1250,
      dailySuspensions: 145,
      successRate: 98.5,
      trend: 'UP'
    },
    {
      marketId: 'ADSL',
      name: 'Internet Fixe (ADSL/Fibre)',
      activeContracts: 85400,
      dailyActivations: 420,
      dailySuspensions: 85,
      successRate: 96.2,
      trend: 'DOWN'
    }
  ]);

  const [comparativeData] = useState([
    { name: 'Activations', GSM: 1250, ADSL: 420 },
    { name: 'Suspensions', GSM: 145, ADSL: 85 },
    { name: 'Changement N°', GSM: 310, ADSL: 15 },
    { name: 'Réactivations', GSM: 280, ADSL: 65 },
  ]);

  const getMarketIcon = (id) => {
    return id === 'GSM' ? <Smartphone className="w-8 h-8 text-blue-400" /> : <Router className="w-8 h-8 text-purple-400" />;
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          🌐 Supervision des Marchés
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Market KPI Cards */}
        {marketsData.map((market) => (
          <div key={market.marketId} className="bg-white/10 backdrop-blur-md border border-white/20 hover:border-white/30 rounded-xl p-6 transition-all group relative overflow-hidden">
            {/* Background Glow */}
            <div className={`absolute -top-20 -right-20 w-40 h-40 blur-3xl rounded-full opacity-10 ${market.marketId === 'GSM' ? 'bg-blue-500' : 'bg-purple-500'}`}></div>
            
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform`}>
                  {getMarketIcon(market.marketId)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{market.name}</h2>
                  <span className="text-sm font-semibold text-gray-400">ID: {market.marketId}</span>
                </div>
              </div>
              <div className={`flex items-center gap-1 font-bold ${market.trend === 'UP' ? 'text-emerald-400' : 'text-rose-400'}`}>
                {market.trend === 'UP' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                {market.trend === 'UP' ? '+4.2%' : '-1.5%'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 border border-white/5 rounded-lg p-4">
                <div className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Contrats Actifs
                </div>
                <div className="text-2xl font-bold text-white">{market.activeContracts.toLocaleString('fr-FR')}</div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-lg p-4">
                <div className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" /> Taux de Succès
                </div>
                <div className="text-2xl font-bold text-white">{market.successRate}%</div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-lg p-4">
                <div className="text-emerald-400/80 text-xs font-semibold uppercase tracking-wider mb-1">Activations Jour</div>
                <div className="text-xl font-bold text-white">+{market.dailyActivations}</div>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-lg p-4">
                <div className="text-rose-400/80 text-xs font-semibold uppercase tracking-wider mb-1">Suspensions Jour</div>
                <div className="text-xl font-bold text-white">{market.dailySuspensions}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comparative Chart */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 flex-1 min-h-[400px]">
        <h3 className="text-lg font-semibold text-white mb-6">📊 Comparatif des Actions Contractuelles (GSM vs ADSL)</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparativeData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <RechartsTooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '8px' }}
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="GSM" name="Marché Mobile (GSM)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="ADSL" name="Marché Fixe (ADSL)" fill="#a855f7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default Markets;