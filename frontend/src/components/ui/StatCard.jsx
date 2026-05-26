const StatCard = ({ title, value, trend, trendUp, icon: Icon, color = '#3b82f6' }) => {
  return (
    <div className="bg-white dark:bg-white/10 backdrop-blur-md border border-black/5 dark:border-white/20 rounded-xl p-6 hover:border-black/10 dark:hover:border-white/30 transition-all shadow-sm dark:shadow-none">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-1 font-medium">{title}</p>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-2">{value}</h3>
          {trend && (
            <p className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
              {trendUp ? '↑' : '↓'} {trend}
            </p>
          )}
        </div>
        {Icon && (
          <div 
            className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${color}30` }}
          >
            <Icon className="w-6 h-6" style={{ color }} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;