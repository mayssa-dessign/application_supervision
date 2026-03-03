/*table de commande */
const OrdersTable = ({ orders, onViewDetails }) => {
  if (!orders || orders.length === 0) {
    return <div className="text-center py-8 text-gray-400">Aucune commande trouvée</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/10">
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">ID</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Marché</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Action</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Statut</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Heure</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-white/10 hover:bg-white/5">
              <td className="py-3 px-4 text-sm font-mono text-white">{order.id}</td>
              <td className="py-3 px-4 text-sm text-gray-300">{order.market}</td>
              <td className="py-3 px-4 text-sm text-gray-300">{order.action}</td>
              <td className="py-3 px-4">
                <span className={`px-2 py-1 rounded text-xs ${
                  order.status === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {order.status === 'success' ? '✅ Succès' : '❌ Échec'}
                </span>
              </td>
              <td className="py-3 px-4 text-sm text-gray-300">{order.time}</td>
              <td className="py-3 px-4">
                <button onClick={() => onViewDetails(order)} className="text-blue-400 hover:text-blue-300 text-sm font-medium">
                  Voir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default OrdersTable;