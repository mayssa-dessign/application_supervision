/*l bar elu fiiha Alerte exp Alerte Critique,Haute ,Liste des alertes   */

import { AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react';

const AlertBanner = ({ type = 'info', title, message, onDismiss }) => {
  const config = {
    info: { icon: Info, bg: 'bg-blue-500/20', border: 'border-blue-500', text: 'text-blue-400' },
    success: { icon: CheckCircle, bg: 'bg-emerald-500/20', border: 'border-emerald-500', text: 'text-emerald-400' },
    warning: { icon: AlertTriangle, bg: 'bg-amber-500/20', border: 'border-amber-500', text: 'text-amber-400' },
    error: { icon: XCircle, bg: 'bg-red-500/20', border: 'border-red-500', text: 'text-red-400' },
  };

  const { icon: Icon, bg, border, text } = config[type];

  return (
    <div className={`${bg} ${border} border-l-4 rounded-lg p-4 flex items-start justify-between backdrop-blur-sm`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 ${text} mt-0.5`} />
        <div>
          {title && <h4 className={`font-semibold ${text} mb-1`}>{title}</h4>}
          <p className="text-sm text-gray-300">{message}</p>
        </div>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="text-gray-400 hover:text-white">
          <XCircle className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default AlertBanner;