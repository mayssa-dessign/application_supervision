import { useState, useMemo } from 'react';
import { Filter, Search, Calendar } from 'lucide-react';
import OrdersTable from '../components/ui/OrdersTable';
import AlertBanner from '../components/ui/AlertBanner';

const Orders = () => {
  // ===== STATES =====
  const [marketFilter, setMarketFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchId, setSearchId] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);

  const [orders] = useState([
    { id: 'ORD-001', market: 'GSM', action: 'Activation', status: 'success', datetime: '2024-03-15 10:30' },
    { id: 'ORD-002', market: 'GSM', action: 'Activation', status: 'failed', datetime: '2024-03-15 10:35' },
    { id: 'ORD-003', market: 'ADSL', action: 'Suspension', status: 'success', datetime: '2024-03-14 10:40' },
    { id: 'ORD-004', market: 'ADSL', action: 'Réactivation', status: 'success', datetime: '2024-03-13 14:20' },
    { id: 'ORD-005', market: 'GSM', action: 'Activation', status: 'success', datetime: '2024-03-12 09:15' },
  ]);

  // ===== FILTER LOGIC =====
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchMarket = marketFilter === 'all' || order.market === marketFilter;
      const matchAction = actionFilter === 'all' || order.action.toLowerCase() === actionFilter.toLowerCase();
      const matchStatus = statusFilter === 'all' || order.status === statusFilter;
      const matchSearch = searchId === '' || order.id.toLowerCase().includes(searchId.toLowerCase());
      
      // Date filter
      let matchDate = true;
      if (dateFilter) {
        const orderDate = order.datetime.split(' ')[0]; // Extract date part (YYYY-MM-DD)
        matchDate = orderDate === dateFilter;
      }
      
      return matchMarket && matchAction && matchStatus && matchSearch && matchDate;
    });
  }, [orders, marketFilter, actionFilter, statusFilter, searchId, dateFilter]);

  // ===== CLEAR FILTERS =====
  const clearFilters = () => {
    setMarketFilter('all');
    setActionFilter('all');
    setStatusFilter('all');
    setSearchId('');
    setDateFilter('');
    setPage(1);
  };

  const handleViewDetails = (order) => {
    alert(`Détails de la commande ${order.id}\nDate: ${order.datetime}`);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">📋 Historique des Commandes</h1>
      
      <AlertBanner type="info" message={`Affichage des ${filteredOrders.length} commande${filteredOrders.length > 1 ? 's' : ''} trouvée${filteredOrders.length > 1 ? 's' : ''}`} />
      
      {/* ===== FILTERS SECTION ===== */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-indigo-400" />
            <span className="text-lg font-semibold text-white">Filtres</span>
          </div>
          <button 
            onClick={clearFilters}
            className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors px-3 py-1 rounded-lg hover:bg-white/10"
          >
            Réinitialiser
          </button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Market Filter */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">Marché</label>
            <select
              value={marketFilter}
              onChange={(e) => { setMarketFilter(e.target.value); setPage(1); }}
              className="w-full bg-[#0f172a]/60 border border-[#334155] text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">Tous les marchés</option>
              <option value="GSM">GSM</option>
              <option value="ADSL">ADSL</option>
            </select>
          </div>

          {/* Action Filter */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">Action</label>
            <select
              value={actionFilter}
              onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
              className="w-full bg-[#0f172a]/60 border border-[#334155] text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">Toutes les actions</option>
              <option value="Activation">Activation</option>
              <option value="Suspension">Suspension</option>
              <option value="Réactivation">Réactivation</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">Statut</label>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="w-full bg-[#0f172a]/60 border border-[#334155] text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">Tous les statuts</option>
              <option value="success">Succès</option>
              <option value="failed">Échec</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
                className="w-full bg-[#0f172a]/60 border border-[#334155] text-white text-sm rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Search Input */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">Rechercher</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchId}
                onChange={(e) => { setSearchId(e.target.value); setPage(1); }}
                placeholder="Par ID..."
                className="w-full bg-[#0f172a]/60 border border-[#334155] text-white text-sm rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-indigo-500 placeholder:text-slate-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ===== TABLE ===== */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6">
        <OrdersTable orders={filteredOrders} onViewDetails={handleViewDetails} />
      </div>
    </div>
  );
};

export default Orders;