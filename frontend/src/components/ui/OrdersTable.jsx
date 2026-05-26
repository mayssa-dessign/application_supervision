/* Table de commande connectée au backend avec design Premium NOC — Support Dark/Light Mode */
import { CheckCircle2, XCircle, AlertCircle, Zap } from 'lucide-react';

const OrdersTable = ({ orders, onViewDetails, onDiagnostiquer }) => {
  if (!orders || orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500 bg-white/50 dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-2xl backdrop-blur-md">
        <AlertCircle className="w-16 h-16 mb-4 text-slate-300 dark:text-slate-700 animate-pulse" />
        <p className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-[0.2em]">Aucune donnée</p>
        <p className="text-[10px] mt-2 font-black tracking-[0.3em] uppercase opacity-50">En attente de commandes terminales...</p>
      </div>
    );
  }

  const formatDateTime = (isoString) => {
    if (!isoString) return '-';
    try {
      const dateObj = new Date(isoString);
      if (isNaN(dateObj.getTime())) {
        return String(isoString);
      }
      return dateObj.toLocaleString('fr-FR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return String(isoString);
    }
  };

  return (
    <div className="overflow-x-auto custom-scrollbar bg-white dark:bg-slate-900/30 rounded-2xl border border-black/5 dark:border-white/5 shadow-2xl backdrop-blur-md transition-colors">
      <table className="w-full text-left border-separate border-spacing-0">
        <thead>
          <tr className="uppercase tracking-[0.3em] text-[9px] text-slate-500 bg-slate-50 dark:bg-slate-950/80 sticky top-0 z-10 transition-colors">
            <th className="py-5 px-6 font-black border-b border-black/5 dark:border-white/10">ID de Transaction</th>
            <th className="py-5 px-6 font-black border-b border-black/5 dark:border-white/10">Marché</th>
            <th className="py-5 px-6 font-black border-b border-black/5 dark:border-white/10">Opération</th>
            <th className="py-5 px-6 font-black text-center border-b border-black/5 dark:border-white/10">Status</th>
            <th className="py-5 px-6 font-black border-b border-black/5 dark:border-white/10">Horodatage</th>
            <th className="py-5 px-6 font-black text-right border-b border-black/5 dark:border-white/10">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/5 dark:divide-white/5">
          {orders.map((order) => {
            const status = order.result?.status?.toLowerCase() || '';
            const isSuccess = status === 'success' || status === 'ok' || status === 'up' || status === 'passed';

            return (
              <tr key={order.id} className="hover:bg-blue-600/5 transition-all duration-300 group">
                <td className="py-5 px-6">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${isSuccess ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-red-500 shadow-[0_0_10px_#ef4444]'}`}></div>
                    <span className="font-mono text-xs font-black text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase">
                      {order.id.substring(0, 12)}
                    </span>
                  </div>
                </td>
                <td className="py-5 px-6">
                  <span className="px-2 py-0.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-black text-[9px] uppercase tracking-widest rounded-md border border-blue-500/20">
                    {order.request?.market || '-'}
                  </span>
                </td>
                <td className="py-5 px-6 text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  {order.request?.actionCode || '-'}
                </td>
                <td className="py-5 px-6">
                  <div className="flex justify-center">
                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${isSuccess
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                      }`}>
                      {isSuccess ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {isSuccess ? 'Success' : 'Failed'}
                    </span>
                  </div>
                </td>
                <td className="py-5 px-6 text-[10px] text-slate-500 font-black font-mono tracking-tighter uppercase">
                  {formatDateTime(order.executionDate || order.timing?.receivedAt)}
                </td>
                <td className="py-5 px-6 text-right">
                  <button
                    onClick={() => onDiagnostiquer ? onDiagnostiquer(order) : onViewDetails(order)}
                    className={`px-4 py-1.5 border text-[9px] font-black uppercase tracking-widest rounded-lg transition-all duration-300 shadow-md flex items-center gap-1.5 ml-auto ${!isSuccess
                        ? 'bg-red-500/10 hover:bg-red-600 border-red-500/30 hover:border-red-400 text-red-600 dark:text-red-400 hover:text-white'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 border-black/5 dark:border-white/5 hover:border-blue-400 text-slate-600 dark:text-slate-300 hover:text-white'
                      }`}
                  >
                    <Zap className="w-3 h-3" />
                    Diagnostiquer
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default OrdersTable;
