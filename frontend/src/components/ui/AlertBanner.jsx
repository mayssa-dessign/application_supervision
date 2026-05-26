import { AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react';

const AlertBanner = ({ type = 'info', title, message, onDismiss }) => {
  const config = {
    info: { icon: Info, bg: 'bg-blue-50 dark:bg-blue-500/10', border: 'border-blue-200 dark:border-blue-500/30', text: 'text-blue-700 dark:text-blue-400', accent: 'border-blue-500' },
    success: { icon: CheckCircle, bg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-200 dark:border-emerald-500/30', text: 'text-emerald-700 dark:text-emerald-400', accent: 'border-emerald-500' },
    warning: { icon: AlertTriangle, bg: 'bg-amber-50 dark:bg-amber-500/10', border: 'border-amber-200 dark:border-amber-500/30', text: 'text-amber-700 dark:text-amber-400', accent: 'border-amber-500' },
    error: { icon: XCircle, bg: 'bg-red-50 dark:bg-red-500/10', border: 'border-red-200 dark:border-red-500/30', text: 'text-red-700 dark:text-red-400', accent: 'border-red-500' },
  };

  const { icon: Icon, bg, border, text, accent } = config[type];

  return (
    <div className={`${bg} ${border} ${accent} border border-l-4 rounded-xl p-4 flex items-start justify-between backdrop-blur-sm transition-all shadow-sm`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 ${text} mt-0.5`} />
        <div>
          {title && <h4 className={`text-xs font-black uppercase tracking-widest ${text} mb-1`}>{title}</h4>}
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400 leading-relaxed">{message}</p>
        </div>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
          <XCircle className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default AlertBanner;