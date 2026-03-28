/*الـ badges متاع الـ statut:
✅ Succès (أخضر)
❌ Échec (أحمر) */
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

const ServiceStatus = ({ service, onCheckHealth }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'UP': return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case 'DOWN': return <XCircle className="w-5 h-5 text-red-400" />;
      default: return <AlertTriangle className="w-5 h-5 text-amber-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'UP': return 'text-emerald-400';
      case 'DOWN': return 'text-red-400';
      default: return 'text-amber-400';
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 hover:border-white/30 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {getStatusIcon(service.status)}
          <h3 className="text-lg font-semibold text-white">{service.name}</h3>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(service.status)} bg-white/10`}>
          {service.status}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-white/5 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-400 mb-1">Instances</p>
          <p className="text-lg font-bold text-white">{service.instances}</p>
        </div>
        <div className="bg-white/5 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-400 mb-1">CPU</p>
          <p className="text-lg font-bold text-white">{service.cpu || '—'}</p>
        </div>
        <div className="bg-white/5 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-400 mb-1">Mémoire</p>
          <p className="text-lg font-bold text-white">{service.memory || '—'}</p>
        </div>
      </div>

      <button 
        onClick={() => onCheckHealth(service.name)}
        className="w-full py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-lg text-sm font-medium transition-colors"
      >
        Vérifier Health
      </button>
    </div>
  );
};

export default ServiceStatus;