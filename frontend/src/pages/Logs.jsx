import { useState, useMemo } from 'react';
import { Search, Filter, AlertCircle, Info, AlertTriangle, FileText, Download } from 'lucide-react';

const Logs = () => {
  // MOCK DATA : Format typique renvoyé par un Controller Spring Boot + Logback
  const [logs] = useState([
    { logId: 'L-1001', timestamp: '2024-03-24T10:15:30.000Z', level: 'ERROR', serviceName: 'Order-Service', message: 'Connection to MongoDB failed (Timeout)', traceId: 'tr-9f8a2b' },
    { logId: 'L-1002', timestamp: '2024-03-24T10:14:12.000Z', level: 'WARN', serviceName: 'Billing-Service', message: 'High CPU usage detected (88%)', traceId: 'tr-7x1c9q' },
    { logId: 'L-1003', timestamp: '2024-03-24T10:10:05.000Z', level: 'INFO', serviceName: 'Provisioning-Service', message: 'Contract #82910 activated successfully', traceId: 'tr-4m2p8v' },
    { logId: 'L-1004', timestamp: '2024-03-24T09:45:22.000Z', level: 'ERROR', serviceName: 'Auth-Service', message: 'Invalid JWT signature detected', traceId: 'tr-1k0n5z' },
    { logId: 'L-1005', timestamp: '2024-03-24T09:20:10.000Z', level: 'INFO', serviceName: 'Order-Service', message: 'Kafka consumer connected to topic: orders.created', traceId: null },
    { logId: 'L-1006', timestamp: '2024-03-24T08:55:00.000Z', level: 'INFO', serviceName: 'Notification-Service', message: 'Email batch processing completed (245 emails sent)', traceId: 'tr-3b8m1x' },
  ]);

  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [serviceFilter, setServiceFilter] = useState('ALL');

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchSearch = log.message.toLowerCase().includes(search.toLowerCase()) || log.traceId?.toLowerCase().includes(search.toLowerCase());
      const matchLevel = levelFilter === 'ALL' || log.level === levelFilter;
      const matchService = serviceFilter === 'ALL' || log.serviceName === serviceFilter;
      return matchSearch && matchLevel && matchService;
    });
  }, [logs, search, levelFilter, serviceFilter]);

  const getLevelStyle = (level) => {
    switch(level) {
      case 'ERROR': return { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', icon: AlertCircle };
      case 'WARN': return { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20', icon: AlertTriangle };
      default: return { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', icon: Info };
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-400" /> Logs Systèmes Avancés
        </h1>
        <button className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-lg flex items-center gap-2 transition-colors text-sm font-medium">
          <Download className="w-4 h-4" /> Exporter (.csv)
        </button>
      </div>

      <div className="bg-[#0f172a]/80 backdrop-blur-md border border-white/10 rounded-xl p-5 shadow-2xl flex-1 flex flex-col min-h-0">
        
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Rechercher message ou Trace ID..." 
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#1e293b] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select 
              value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full bg-[#1e293b] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="ALL">Tous les Niveaux (ALL)</option>
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
            </select>
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select 
              value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full bg-[#1e293b] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white appearance-none focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              <option value="ALL">Tous les Micro-services</option>
              <option value="Order-Service">Order-Service</option>
              <option value="Billing-Service">Billing-Service</option>
              <option value="Provisioning-Service">Provisioning-Service</option>
              <option value="Auth-Service">Auth-Service</option>
            </select>
          </div>
        </div>

        {/* Logs Table Area */}
        <div className="flex-1 overflow-auto border border-white/10 rounded-lg bg-[#0b1120]">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#1e293b] text-gray-300 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-3 font-semibold border-b border-white/10">Horodatage</th>
                <th className="px-4 py-3 font-semibold border-b border-white/10">Niveau</th>
                <th className="px-4 py-3 font-semibold border-b border-white/10">Service</th>
                <th className="px-4 py-3 font-semibold border-b border-white/10">Message</th>
                <th className="px-4 py-3 font-semibold border-b border-white/10 text-right">Trace ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300 font-mono">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500">Aucun log ne correspond aux critères de recherche.</td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const style = getLevelStyle(log.level);
                  const Icon = style.icon;
                  return (
                    <tr key={log.logId} className="hover:bg-white/5 transition-colors group">
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-400">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-bold ${style.bg} ${style.text} ${style.border}`}>
                          <Icon className="w-3.5 h-3.5" />
                          {log.level}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-blue-300 font-semibold">{log.serviceName}</td>
                      <td className="px-4 py-3 min-w-[300px] break-words">{log.message}</td>
                      <td className="px-4 py-3 text-right text-xs text-indigo-400">
                        {log.traceId ? log.traceId : <span className="text-gray-600">N/A</span>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="pt-4 flex items-center justify-between text-xs text-gray-400">
          <span>{filteredLogs.length} entrées affichées</span>
          <span>Données limitées aux dernières 24h par défaut</span>
        </div>
      </div>
    </div>
  );
};

export default Logs;
