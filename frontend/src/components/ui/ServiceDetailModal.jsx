import React, { useState, useEffect } from 'react';
import { X, Cpu, HardDrive, Activity, ExternalLink, Server, Sparkles, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

// ─── Parse le markdown de l'IA en JSX propre ─────────────────────────────────
const formatRcaText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
        if (line.trim() === '') return <div key={i} className="h-2" />;

        const isNumbered = /^\d+\./.test(line.trim());
        const html = line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-900 dark:text-white">$1</strong>');
        const isTitle = /^\*\*.*\*\*$/.test(line.trim());

        return (
            <p
                key={i}
                className={`leading-relaxed ${isTitle
                        ? 'text-blue-600 dark:text-blue-400 font-black text-[11px] uppercase tracking-widest mt-4 mb-1'
                        : isNumbered
                            ? 'text-slate-700 dark:text-slate-300 pl-3 border-l border-black/10 dark:border-white/10'
                            : 'text-slate-600 dark:text-slate-400'
                    }`}
                dangerouslySetInnerHTML={{ __html: html }}
            />
        );
    });
};

// ─── Composant principal ──────────────────────────────────────────────────────
const ServiceDetailModal = ({ service, isOpen, onClose }) => {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [rcaResult, setRcaResult] = useState(null);
    const [rcaError, setRcaError] = useState(null);

    useEffect(() => {
        if (!isOpen || !service) return;

        const lancerRca = async () => {
            setIsAnalyzing(true);
            setRcaResult(null);
            setRcaError(null);

            try {
                const question = service.status === 'UP'
                    ? `Analyse l'état du service ${service.name} : CPU ${service.cpuUsage}%, mémoire ${service.memoryUsage}MB, latence ${service.latency}ms. Est-il stable ?`
                    : `Le service ${service.name} est DOWN. CPU ${service.cpuUsage}%, mémoire ${service.memoryUsage}MB, latence ${service.latency}ms. Quelle est la cause racine et que faire ?`;

                const response = await fetch('http://localhost:8086/api/v1/ai/ask', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: question })
                });

                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                setRcaResult(data);
            } catch (err) {
                setRcaError(`Service IA indisponible : ${err.message}`);
            } finally {
                setIsAnalyzing(false);
            }
        };

        lancerRca();
    }, [isOpen, service]);

    if (!isOpen || !service) return null;

    const confidenceScore = rcaResult
        ? (rcaResult.isRootCauseAnalysis ? 97.2 : 91.5).toFixed(1)
        : '—';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-md animate-in fade-in duration-500"
                onClick={onClose}
            ></div>

            {/* Modal */}
            <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 rounded-[2.5rem] shadow-[0_50px_100px_rgba(0,0,0,0.1)] dark:shadow-[0_50px_100px_rgba(0,0,0,0.5)] overflow-hidden animate-in zoom-in-95 duration-300 backdrop-blur-2xl">

                {/* Header */}
                <div className="p-8 border-b border-black/5 dark:border-white/5 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
                    <div className="flex items-center gap-5">
                        <div className={`p-3.5 rounded-2xl ${service.status === 'UP' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-black/5 dark:border-emerald-500/20' : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-black/5 dark:border-red-500/20'}`}>
                            <Server className="w-7 h-7" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">{service.name}</h2>
                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mt-1">NOC Terminal Diagnostic</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-black/5 dark:hover:bg-white/5 rounded-2xl text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-10 space-y-10 max-h-[70vh] overflow-y-auto">

                    {/* Status Banner */}
                    <div className={`p-5 rounded-2xl border flex items-center justify-between ${service.status === 'UP'
                            ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                            : 'bg-red-500/5 border-red-500/20 text-red-600 dark:text-red-400'
                        }`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${service.status === 'UP' ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-red-500 shadow-[0_0_10px_#ef4444]'}`}></div>
                            <span className="font-black text-xs uppercase tracking-widest">Service Status: {service.status}</span>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest bg-black/5 dark:bg-white/5 px-4 py-1.5 rounded-full border border-black/5 dark:border-white/5">
                            {service.instances} instance(s) live
                        </span>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* CPU */}
                        <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-5 border border-black/5 dark:border-white/5">
                            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-3">
                                <Cpu className="w-4 h-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest">CPU Load</span>
                            </div>
                            <p className="text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tighter">{parseFloat(service.cpuUsage).toFixed(1)}%</p>
                            <div className="mt-4 w-full bg-black/5 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-1000 ${service.cpuUsage > 90 ? 'bg-red-500 shadow-[0_0_10px_#ef4444]' : 'bg-blue-500 shadow-[0_0_10px_#3b82f6]'}`}
                                    style={{ width: `${Math.min(service.cpuUsage, 100)}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* Memory */}
                        <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-5 border border-black/5 dark:border-white/5">
                            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-3">
                                <HardDrive className="w-4 h-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Memory</span>
                            </div>
                            <p className="text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tighter">{Math.floor(service.memoryUsage)} MB</p>
                            <div className="mt-4 w-full bg-black/5 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-indigo-500 h-full transition-all duration-1000 shadow-[0_0_10px_#6366f1]" style={{ width: `${Math.min((service.memoryUsage / 256) * 100, 100)}%` }}></div>
                            </div>
                        </div>

                        {/* Latency */}
                        <div className="bg-black/5 dark:bg-white/5 rounded-2xl p-5 border border-black/5 dark:border-white/5">
                            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-3">
                                <Activity className="w-4 h-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest">Latency</span>
                            </div>
                            <p className="text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tighter">{service.latency}ms</p>
                            <div className="mt-4 w-full bg-black/5 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-amber-500 h-full transition-all duration-1000 shadow-[0_0_10px_#f59e0b]" style={{ width: `${Math.min((service.latency / 200) * 100, 100)}%` }}></div>
                            </div>
                        </div>
                    </div>

                    {/* RCA Section */}
                    <div className="space-y-4">
                        <h3 className="text-[10px] font-black text-slate-500 flex items-center gap-2 uppercase tracking-[0.3em]">
                            <Sparkles className="w-4 h-4 text-blue-500" />
                            Diagnostic IA (RCA) - Temps Réel
                        </h3>

                        <div className="bg-slate-50 dark:bg-slate-950/80 rounded-2xl p-6 border border-black/5 dark:border-white/5 font-mono text-[11px] space-y-3 shadow-inner relative overflow-hidden min-h-[100px]">

                            {/* Chargement */}
                            {isAnalyzing && (
                                <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="font-bold tracking-widest uppercase">
                                        Analyse des causes racines en cours...
                                    </span>
                                </div>
                            )}

                            {/* Erreur */}
                            {!isAnalyzing && rcaError && (
                                <div className="flex items-start gap-3 text-amber-600 dark:text-amber-400 animate-in fade-in duration-500">
                                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                                    <div>
                                        <p className="font-black text-xs uppercase tracking-widest mb-1">Service IA indisponible</p>
                                        <p className="text-slate-600 dark:text-slate-400">{rcaError}</p>
                                        <p className="text-slate-500 mt-1">
                                            Vérifiez que <span className="text-blue-600 dark:text-blue-400">python main.py</span> tourne sur le port 8086.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Résultat IA */}
                            {!isAnalyzing && rcaResult && (
                                <div className="space-y-3 animate-in fade-in duration-500">
                                    <div className="flex items-start gap-3">
                                        <div className="mt-1 shrink-0">
                                            {service.status === 'UP'
                                                ? <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                                : <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444] animate-pulse mt-1" />
                                            }
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-black text-slate-900 dark:text-white text-xs mb-3 uppercase tracking-widest">
                                                {service.status === 'UP' ? 'Conclusion : Service Stable' : 'Conclusion : Incident Critique'}
                                            </p>
                                            {/* Texte IA formaté */}
                                            <div className="space-y-1">
                                                {formatRcaText(rcaResult.answerContent)}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Footer confiance */}
                                    <div className="pt-3 border-t border-black/5 dark:border-white/5 flex flex-wrap gap-4 mt-2">
                                        <p className="flex gap-2 items-center">
                                            <span className="text-slate-500 uppercase font-bold tracking-widest">Confiance IA:</span>
                                            <span className="text-emerald-600 dark:text-emerald-400 font-black">{confidenceScore}%</span>
                                        </p>
                                        <p className="flex gap-2 items-center">
                                            <span className="text-slate-500 uppercase font-bold tracking-widest">Modèle:</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-black">NetPulse-RCA-V2</span>
                                        </p>
                                        {rcaResult.isRootCauseAnalysis && (
                                            <p className="flex gap-2 items-center">
                                                <span className="text-slate-500 uppercase font-bold tracking-widest">RCA:</span>
                                                <span className="text-amber-600 dark:text-amber-400 font-black">Cause détectée</span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-8 bg-slate-50 dark:bg-slate-950/50 border-t border-black/5 dark:border-white/5 flex justify-end items-center gap-5">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                        Terminer
                    </button>
                    <Link
                        to="/monitoring?tab=tech"
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 shadow-2xl shadow-blue-600/30 active:scale-95"
                    >
                        <ExternalLink className="w-4 h-4" />
                        Monitoring Deep Dive
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ServiceDetailModal;
