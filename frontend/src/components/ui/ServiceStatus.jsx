import { CheckCircle, XCircle, Activity, Cpu, Database, Timer, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const ServiceStatus = ({ service, onCheckHealth }) => {
    const isUp = service.status === 'UP';

    return (
        <div className={`relative group overflow-hidden bg-white dark:bg-slate-900/50 backdrop-blur-md border ${isUp ? 'border-emerald-500/20 shadow-[0_0_50px_-12px_rgba(16,185,129,0.1)]' : 'border-red-500/20 shadow-[0_0_50px_-12px_rgba(239,68,68,0.1)]'} rounded-[2rem] p-6 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl`}>
            {/* Background Glow */}
            <div className={`absolute -right-16 -top-16 w-48 h-48 blur-[80px] rounded-full opacity-10 ${isUp ? 'bg-emerald-500' : 'bg-red-500'}`}></div>

            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${isUp ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'} border border-black/5 dark:border-white/5`}>
                        {isUp ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">{service.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                             <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isUp ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-red-500 shadow-[0_0_8px_#ef4444]'}`}></div>
                             <span className="text-[9px] uppercase tracking-[0.3em] font-black text-slate-500">Live Telemetry</span>
                        </div>
                    </div>
                </div>
                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${isUp ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'}`}>
                    {service.status}
                </span>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-4 border border-black/5 dark:border-white/5 group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <Activity className="w-3.5 h-3.5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Instances</span>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">{service.instances || 1}</p>
                </div>
                <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-4 border border-black/5 dark:border-white/5 group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <Cpu className="w-3.5 h-3.5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">CPU Load</span>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                        {isUp ? `${(service.cpuUsage * 100).toFixed(1)}%` : '—'}
                    </p>
                </div>
                <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-4 border border-black/5 dark:border-white/5 group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <Database className="w-3.5 h-3.5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Memory</span>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                        {isUp ? `${(service.memoryUsage / 1024 / 1024).toFixed(0)} MB` : '—'}
                    </p>
                </div>
                <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-4 border border-black/5 dark:border-white/5 group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <Timer className="w-3.5 h-3.5" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Latency</span>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                        {isUp ? `${service.latency || 0}ms` : '—'}
                    </p>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
                <button
                    onClick={onCheckHealth}
                    className="flex-1 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-black/5 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl"
                >
                    Diagnostiquer
                </button>
                <Link
                    to="/monitoring?tab=tech"
                    className="px-5 py-3.5 bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white rounded-2xl transition-all flex items-center justify-center group/btn shadow-2xl shadow-blue-600/20"
                >
                    <ExternalLink className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </Link>
            </div>
            
            {!isUp && (
                <div className="mt-5 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
                    <XCircle className="w-4 h-4 text-red-500" />
                    <span className="text-[9px] font-black text-red-600 dark:text-red-400 uppercase tracking-widest">Incident Critique Détecté</span>
                </div>
            )}
        </div>
    );
};

export default ServiceStatus;