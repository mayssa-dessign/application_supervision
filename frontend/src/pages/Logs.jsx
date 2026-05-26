import { useState, useMemo, useEffect } from 'react';
import { Search, Filter, AlertCircle, Info, AlertTriangle, FileText, Download, Loader2 } from 'lucide-react';
import { ordersService } from '../services/ordersService';

// ─── Parser de date universel ─────────────────────────────────────────────────
const parseDate = (dateStr) => {
  if (!dateStr) return null;

  // Format ISO standard : "2026-04-08T09:45:00.000Z"
  const iso = new Date(dateStr);
  if (!isNaN(iso.getTime())) return iso;

  // Format custom : "08/04/2026 09:45:00"
  const parts = dateStr.split(/[\s/:\-T]/);
  if (parts.length >= 3) {
    // dd/MM/yyyy HH:mm:ss
    if (parts[0].length === 2) {
      const rebuilt = `${parts[2]}-${parts[1]}-${parts[0]}T${parts[3] || '00'}:${parts[4] || '00'}:${parts[5] || '00'}`;
      const d = new Date(rebuilt);
      if (!isNaN(d.getTime())) return d;
    }
  }
  return null;
};

const formatDateTime = (dateStr) => {
  const d = parseDate(dateStr);
  if (!d) return dateStr || '—';
  return d.toLocaleString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
};

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [serviceFilter, setServiceFilter] = useState('ALL');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await ordersService.getAll();

      const transformedLogs = data.map((cmd, idx) => {
        const isError = cmd.result?.status?.toLowerCase() === 'failed' || cmd.error?.errorMessage;
        const rawDate = cmd.executionDate || cmd.timing?.receivedAt;
        return {
          logId: cmd.id || `L-${idx}`,
          timestamp: rawDate,                          // ✅ garder brut pour le parser
          level: isError ? 'ERROR' : 'INFO',
          serviceName: cmd.process?.microservice || 'System',
          message: isError
            ? (cmd.error?.errorMessage || cmd.result?.message)
            : (cmd.result?.message || 'Transaction processed'),
          traceId: cmd.request?.requestId || 'N/A'
        };
      });

      // Trier par date décroissante avec le parser
      transformedLogs.sort((a, b) => {
        const da = parseDate(a.timestamp);
        const db = parseDate(b.timestamp);
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return db - da;
      });

      setLogs(transformedLogs);
    } catch (error) {
      console.error("Erreur chargement logs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const exportToCSV = () => {
    if (logs.length === 0) return;
    const headers = ['Horodatage', 'Niveau', 'Service', 'Message', 'Trace ID'];
    const rows = filteredLogs.map(l => [
      formatDateTime(l.timestamp),
      l.level,
      l.serviceName,
      l.message?.replace(/,/g, ';'),
      l.traceId
    ]);
    const csvContent = "data:text/csv;charset=utf-8,"
      + headers.join(',') + "\n"
      + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `netpulse_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchSearch = (log.message?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (log.traceId?.toLowerCase() || '').includes(search.toLowerCase());
      const matchLevel = levelFilter === 'ALL' || log.level === levelFilter;
      const matchService = serviceFilter === 'ALL' || log.serviceName === serviceFilter;
      return matchSearch && matchLevel && matchService;
    });
  }, [logs, search, levelFilter, serviceFilter]);

  const uniqueServices = useMemo(() => {
    const services = new Set(logs.map(l => l.serviceName));
    return Array.from(services).sort();
  }, [logs]);

  const getLevelStyle = (level) => {
    switch (level) {
      case 'ERROR': return { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', icon: AlertCircle };
      case 'WARN': return { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/20', icon: AlertTriangle };
      default: return { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', icon: Info };
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col p-2">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-tighter">
          <FileText className="w-6 h-6 text-blue-600 dark:text-blue-500" /> Logs Systèmes Avancés
        </h1>
        <button
          onClick={exportToCSV}
          disabled={loading || logs.length === 0}
          className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-black/5 dark:border-white/10 text-slate-700 dark:text-slate-100 rounded-lg flex items-center gap-2 transition-colors text-sm font-black uppercase tracking-widest shadow-lg disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> Exporter (.csv)
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-[2rem] p-6 shadow-2xl flex-1 flex flex-col min-h-0 backdrop-blur-md">

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Rechercher message ou Trace ID..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <select
              value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white appearance-none focus:outline-none focus:border-blue-500/50 transition-colors cursor-pointer"
            >
              <option value="ALL" className="bg-white dark:bg-slate-900">Tous les Niveaux (ALL)</option>
              <option value="INFO" className="bg-white dark:bg-slate-900">INFO</option>
              <option value="WARN" className="bg-white dark:bg-slate-900">WARN</option>
              <option value="ERROR" className="bg-white dark:bg-slate-900">ERROR</option>
            </select>
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <select
              value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white appearance-none focus:outline-none focus:border-blue-500/50 transition-colors cursor-pointer"
            >
              <option value="ALL" className="bg-white dark:bg-slate-900">Tous les Micro-services</option>
              {uniqueServices.map(service => (
                <option key={service} value={service} className="bg-white dark:bg-slate-900">{service}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Logs Table */}
        <div className="flex-1 overflow-auto border border-black/5 dark:border-white/10 rounded-xl bg-slate-50 dark:bg-slate-950/30 custom-scrollbar">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 sticky top-0 z-10 backdrop-blur-md">
              <tr>
                <th className="px-4 py-3 font-black uppercase tracking-widest text-[10px] border-b border-black/5 dark:border-white/5">Horodatage</th>
                <th className="px-4 py-3 font-black uppercase tracking-widest text-[10px] border-b border-black/5 dark:border-white/5">Niveau</th>
                <th className="px-4 py-3 font-black uppercase tracking-widest text-[10px] border-b border-black/5 dark:border-white/5">Service</th>
                <th className="px-4 py-3 font-black uppercase tracking-widest text-[10px] border-b border-black/5 dark:border-white/5">Message</th>
                <th className="px-4 py-3 font-black uppercase tracking-widest text-[10px] border-b border-black/5 dark:border-white/5 text-right">Trace ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5 text-slate-700 dark:text-slate-300 font-mono">
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-20">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Extraction des logs terminaux...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-slate-500 font-sans italic">
                    Aucun log ne correspond aux critères de recherche.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const style = getLevelStyle(log.level);
                  const Icon = style.icon;
                  return (
                    <tr key={log.logId} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors group">
                      <td className="px-4 py-3 whitespace-nowrap text-[10px] text-slate-500">
                        {/* ✅ CORRIGÉ : utilise formatDateTime au lieu de new Date() */}
                        {formatDateTime(log.timestamp)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[10px] font-bold ${style.bg} ${style.text} ${style.border}`}>
                          <Icon className="w-3 h-3" />
                          {log.level}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-blue-600 dark:text-blue-400 font-black">{log.serviceName}</td>
                      <td className="px-4 py-3 min-w-[300px] break-words text-slate-600 dark:text-slate-400 text-xs">{log.message}</td>
                      <td className="px-4 py-3 text-right text-[10px] text-indigo-600 dark:text-indigo-400">
                        {log.traceId ? log.traceId : <span className="text-slate-400 dark:text-slate-700">N/A</span>}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="pt-4 flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-widest">
          <span>{filteredLogs.length} entrées affichées</span>
          <span>Données limitées aux dernières 24h par défaut</span>
        </div>
      </div>
    </div>
  );
};

export default Logs;
