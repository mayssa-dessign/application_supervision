import { useState, useMemo, useEffect } from 'react';
import { Filter, Search, Calendar, Loader2, Activity } from 'lucide-react';
import OrdersTable from '../components/ui/OrdersTable';
import AlertBanner from '../components/ui/AlertBanner';
import { ordersService } from '../services/ordersService';
import OrderDiagnosticModal from '../components/ui/OrderDiagnosticModal';

const Orders = () => {
  // ===== STATES =====
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [marketFilter, setMarketFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchId, setSearchId] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null); // ✅ commande sélectionnée pour diagnostic

  // Helper pour normaliser les différents formats de date du backend
  const normalizeDate = (dateVal) => {
    if (!dateVal) return null;
    
    // Si c'est un objet (ex: format MongoDB $date)
    if (typeof dateVal === 'object') {
      if (dateVal.$date) return dateVal.$date;
      return null;
    }
    
    const str = String(dateVal).trim();
    
    // 1. Format Java Date.toString() : "Wed Apr 08 10:45:00 CEST 2026"
    const javaParts = str.split(/\s+/);
    if (javaParts.length === 6) {
      const months = {
        Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
        Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11
      };
      const month = months[javaParts[1]];
      const day = parseInt(javaParts[2], 10);
      const year = parseInt(javaParts[5], 10);
      const timeParts = javaParts[3].split(':');
      if (month !== undefined && !isNaN(day) && !isNaN(year) && timeParts.length === 3) {
        const hours = parseInt(timeParts[0], 10);
        const minutes = parseInt(timeParts[1], 10);
        const seconds = parseInt(timeParts[2], 10);
        const d = new Date(year, month, day, hours, minutes, seconds);
        if (!isNaN(d.getTime())) {
          return d.toISOString();
        }
      }
    }
    
    // 2. Format Français : "dd/MM/yyyy HH:mm:ss" ou "dd/MM/yyyy"
    const frMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}):(\d{2}))?$/);
    if (frMatch) {
      const day = parseInt(frMatch[1], 10);
      const month = parseInt(frMatch[2], 10) - 1;
      const year = parseInt(frMatch[3], 10);
      const hours = frMatch[4] ? parseInt(frMatch[4], 10) : 0;
      const minutes = frMatch[5] ? parseInt(frMatch[5], 10) : 0;
      const seconds = frMatch[6] ? parseInt(frMatch[6], 10) : 0;
      const d = new Date(year, month, day, hours, minutes, seconds);
      if (!isNaN(d.getTime())) {
        return d.toISOString();
      }
    }
    
    // 3. Parser standard
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
    
    return str;
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const data = await ordersService.getAll();
        const normalized = (data || []).map(order => ({
          ...order,
          executionDate: normalizeDate(order.executionDate) || normalizeDate(order.timing?.receivedAt)
        }));
        setOrders(normalized);
      } catch (err) {
        console.error("Erreur lors du chargement des commandes:", err);
        setError("Impossible de charger les données. Vérifiez que le micro-service commandes est lancé.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // ===== FILTER LOGIC =====
  const filteredOrders = useMemo(() => {
    if (!orders || !Array.isArray(orders)) return [];

    return orders.filter((order) => {
      const market = order.request?.market || order.market || '';
      const action = order.request?.actionCode || order.actionCode || '';
      const status = (order.result?.status || order.status || '').toLowerCase();
      const orderId = order.id || order.requestId || '';

      const matchMarket = marketFilter === 'all' || market === marketFilter;
      const matchAction = actionFilter === 'all' || action.toLowerCase().includes(actionFilter.toLowerCase());
      const matchStatus = statusFilter === 'all' ||
        (statusFilter === 'passed' && (status === 'success' || status === 'passed' || status === 'ok')) ||
        (statusFilter === 'failed' && (status === 'failed' || status === 'error'));
      const matchSearch = searchId === '' || orderId.toLowerCase().includes(searchId.toLowerCase());

      let matchDate = true;
      if (dateFilter && (order.executionDate || order.datetime)) {
        const dateStr = order.executionDate || order.datetime;
        const orderDate = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr.split(' ')[0];
        matchDate = orderDate === dateFilter;
      }

      return matchMarket && matchAction && matchStatus && matchSearch && matchDate;
    });
  }, [orders, marketFilter, actionFilter, statusFilter, searchId, dateFilter]);

  // ✅ Handler diagnostic — ouvre le modal avec la commande sélectionnée
  const handleDiagnostiquer = (order) => {
    setSelectedOrder(order);
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
  };

  return (
    <div className="space-y-8 animate-fade-in p-2">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">Logs & Data</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">
            <span className="text-gradient">Historique Commandes</span>
          </h1>
        </div>
      </div>

      {/* ===== FILTERS SECTION ===== */}
      <div className="glass-panel border-black/5 dark:border-white/10 rounded-3xl p-8 bg-white/50 dark:bg-slate-900/50 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-2 h-6 bg-blue-600 rounded-full shadow-[0_0_10px_#3b82f640]"></div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider">Critères d'inspection</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Zone (Marché)</label>
            <select
              value={marketFilter}
              onChange={(e) => setMarketFilter(e.target.value)}
              className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-slate-900 dark:text-slate-100 text-sm font-semibold rounded-xl px-4 py-3 appearance-none cursor-pointer transition-all hover:border-black/10 dark:hover:border-white/20"
            >
              <option value="all" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Tous les secteurs</option>
              <option value="GSM" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Réseau GSM</option>
              <option value="ADSL" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Réseau ADSL</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type (Action)</label>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full bg-white/5 border border-white/10 text-slate-100 text-sm font-semibold rounded-xl px-4 py-3 appearance-none cursor-pointer transition-all hover:border-white/20"
            >
              <option value="all" className="bg-slate-900">Toutes les actions</option>
              <option value="Activation" className="bg-slate-900">Activation</option>
              <option value="Suspension" className="bg-slate-900">Suspension</option>
              <option value="Réactivation" className="bg-slate-900">Réactivation</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Signal (Statut)</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-white/5 border border-white/10 text-slate-100 text-sm font-semibold rounded-xl px-4 py-3 appearance-none cursor-pointer transition-all hover:border-white/20"
            >
              <option value="all" className="bg-slate-900">Tous les signaux</option>
              <option value="passed" className="bg-slate-900">Succès</option>
              <option value="failed" className="bg-slate-900">Échec</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Horodatage</label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full bg-white/5 border border-white/10 text-slate-100 text-sm font-semibold rounded-xl px-4 py-3 cursor-pointer transition-all hover:border-white/20"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID Trace</label>
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Ex: 69c5324e..."
              className="w-full bg-white/5 border border-white/10 text-slate-100 text-sm font-semibold rounded-xl px-4 py-3 transition-all hover:border-white/20 placeholder:text-slate-600"
            />
          </div>
        </div>
      </div>

      {/* ===== TABLE ===== */}
      <div className="glass-panel border-white/10 rounded-3xl overflow-hidden relative bg-slate-900/50 shadow-2xl min-h-[400px]">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-900/80 backdrop-blur-sm z-10">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Interrogation de la base de données...</p>
          </div>
        ) : error ? (
          <div className="p-20 text-center space-y-4">
            <AlertBanner type="error" title="Erreur de liaison" message={error} />
          </div>
        ) : (
          // ✅ onDiagnostiquer connecté — envoie la commande complète au modal IA
          <OrdersTable
            orders={filteredOrders}
            onViewDetails={handleViewDetails}
            onDiagnostiquer={handleDiagnostiquer}
          />
        )}
      </div>

      {/* ===== DIAGNOSTIC MODAL ===== */}
      {/* ✅ S'ouvre avec les vraies données MongoDB de la commande sélectionnée */}
      <OrderDiagnosticModal
        order={selectedOrder}
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
};

export default Orders;
