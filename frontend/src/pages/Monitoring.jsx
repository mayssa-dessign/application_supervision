import { useState, useEffect } from 'react';
import { LayoutDashboard, Loader2, AlertCircle, ExternalLink, Activity, Info } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useLocation } from 'react-router-dom';

const Monitoring = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const initialView = queryParams.get('tab') === 'tech' ? 'tech' : 'business';

    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState(initialView);

    const { theme } = useTheme();

    // Gérer le changement d'onglet via les query parameters (ex: depuis Microservices)
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const tab = params.get('tab');
        if (tab === 'tech') {
            setViewMode('tech');
        } else if (tab === 'business') {
            setViewMode('business');
        }
    }, [location.search]);
 
    // URLs des Dashboards Grafana avec thème dynamique
    const dashboards = {
        business: `http://127.0.0.1:3002/d/adcw6kb/application?orgId=1&refresh=5s&theme=${theme}&kiosk`,
        tech: `http://127.0.0.1:3002/d/spring_boot_21/spring-boot-2-1-system-monitor?orgId=1&refresh=5s&theme=${theme}&kiosk`
    };

    const handleViewChange = (mode) => {
        if (mode !== viewMode) {
            setLoading(true);
            setViewMode(mode);
        }
    };
 
    // Recharger l'iframe si le thème change ou si l'onglet change
    useEffect(() => {
        setLoading(true);
    }, [theme, viewMode]);

    return (
        <div className="space-y-6 h-full flex flex-col animate-fade-in pb-4 p-2">
            {/* Header Area */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 shadow-2xl">
                        <Activity className="w-8 h-8 text-blue-600 dark:text-blue-500 animate-pulse" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                            Supervision <span className="text-gradient">NOC</span>
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 flex items-center gap-2 font-medium">
                            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400/50" />
                            Analyse en temps réel de l'écosystème Telecom
                        </p>
                    </div>
                </div>

                {/* Tabs Selector */}
                <div className="flex p-1.5 bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-2xl shadow-2xl backdrop-blur-md">
                    <button
                        onClick={() => handleViewChange('business')}
                        className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                            viewMode === 'business'
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                        }`}
                    >
                        <LayoutDashboard className="w-4 h-4" />
                        Business
                    </button>
                    <button
                        onClick={() => handleViewChange('tech')}
                        className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                            viewMode === 'tech'
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                        }`}
                    >
                        <Activity className="w-4 h-4" />
                        Infrastructure
                    </button>
                </div>

                <a
                    href="http://localhost:3002"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-black/5 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 group shadow-lg"
                >
                    <ExternalLink className="w-4 h-4 group-hover:rotate-12 transition-transform" /> 
                    Ouvrir Grafana
                </a>
            </div>

            {/* Main Iframe Container */}
            <div className="flex-1 relative rounded-[2.5rem] overflow-hidden bg-slate-50 dark:bg-slate-950 border border-black/5 dark:border-white/10 shadow-2xl min-h-[650px] transition-all duration-700">

                {/* Status Bar */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-white/5 z-20">
                    <div 
                        className={`h-full transition-all duration-1000 ${viewMode === 'business' ? 'bg-blue-600 w-1/2 shadow-[0_0_10px_#2563eb]' : 'bg-indigo-600 w-full shadow-[0_0_10px_#4f46e5]'}`}
                    />
                </div>

                {/* Overlay Loading */}
                {loading && (
                    <div className="absolute inset-0 z-10 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-2xl flex flex-col items-center justify-center p-8 text-center transition-opacity duration-300">
                        <div className="relative">
                            <div className="w-24 h-24 border-4 border-black/5 dark:border-white/5 border-t-blue-600 dark:border-t-blue-500 rounded-full animate-spin"></div>
                            <Activity className="absolute inset-0 m-auto w-10 h-10 text-blue-600 dark:text-blue-500 animate-pulse" />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-10 mb-2 tracking-tight uppercase">Stream de données actif</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-xs max-w-xs leading-relaxed font-bold uppercase tracking-widest">
                            Synchronisation Prometheus...
                        </p>
                    </div>
                )}

                {/* The Iframe */}
                <iframe
                    src={dashboards[viewMode]}
                    className={`w-full h-full border-none transition-all duration-700 ${loading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}
                    onLoad={() => setLoading(false)}
                    title="Grafana Dashboard"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                />

                {/* Error Info (Subtle) */}
                <div className="absolute bottom-8 right-10 flex items-center gap-3 px-5 py-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-full border border-black/5 dark:border-white/10 pointer-events-none opacity-40 hover:opacity-100 transition-opacity shadow-2xl">
                    <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest">Live Monitoring Active</span>
                </div>
            </div>
        </div>
    );
};

export default Monitoring;
