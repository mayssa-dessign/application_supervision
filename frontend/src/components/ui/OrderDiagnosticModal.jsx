import React, { useState, useEffect } from 'react';
import { X, Zap, Loader2, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

// ─── Parse markdown de l'IA ───────────────────────────────────────────────────
const formatText = (text, theme) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
        if (line.trim() === '') return <div key={i} className="h-2" />;
        const isTitle = /^\*\*.*\*\*$/.test(line.trim());
        const isNumbered = /^\d+\./.test(line.trim());
        const html = line.replace(/\*\*(.*?)\*\*/g, `<strong class="${theme === 'dark' ? 'text-white' : 'text-slate-900'}">$1</strong>`);
        return (
            <p
                key={i}
                className={`leading-relaxed text-[11px] ${isTitle
                        ? 'text-blue-600 dark:text-blue-400 font-black uppercase tracking-widest mt-3 mb-1'
                        : isNumbered
                            ? 'text-slate-700 dark:text-slate-300 pl-3 border-l border-black/10 dark:border-white/10'
                            : 'text-slate-600 dark:text-slate-400'
                    }`}
                dangerouslySetInnerHTML={{ __html: html }}
            />
        );
    });
};

// ─── Badge de sévérité ────────────────────────────────────────────────────────
const SeverityBadge = ({ severity }) => {
    const styles = {
        CRITICAL: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
        HIGH: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
        MEDIUM: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
        LOW: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    };
    return (
        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${styles[severity] || styles.MEDIUM}`}>
            {severity}
        </span>
    );
};

// ─── Composant principal ──────────────────────────────────────────────────────
const OrderDiagnosticModal = ({ order, isOpen, onClose }) => {
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [enrichResult, setEnrichResult] = useState(null);
    const [rcaResult, setRcaResult] = useState(null);
    const [error, setError] = useState(null);
    const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';

    useEffect(() => {
        if (!isOpen || !order) return;

        const lancerDiagnostic = async () => {
            setIsAnalyzing(true);
            const isSuccess = order.result?.status?.toLowerCase() === 'success' || order.result?.status?.toLowerCase() === 'passed';

            setEnrichResult(null);
            setRcaResult(null);
            setError(null);

            const errorMessage = order.error?.errorMessage || order.result?.message || order.description || 'Erreur inconnue';
            const platform = order.process?.microservice || order.platformName || 'service-commandes';
            const actionCode = order.request?.actionCode || order.actionCode || '';
            const market = order.request?.market || order.market || '';

            const messageComplet = [
                errorMessage,
                actionCode ? `Action: ${actionCode}` : '',
                market ? `Marché: ${market}` : '',
                order.error?.errorCode ? `Code: ${order.error.errorCode}` : '',
            ].filter(Boolean).join(' | ');

            try {
                const enrichRes = await fetch('http://localhost:8086/api/v1/ai/enrich-alert', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        message: messageComplet,
                        service: platform,
                        platformName: platform,
                    })
                });
                if (!enrichRes.ok) throw new Error(`HTTP ${enrichRes.status}`);
                const enrichData = await enrichRes.json();
                setEnrichResult(enrichData);

                const chatRes = await fetch('http://localhost:8086/api/v1/ai/ask', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        query: isSuccess 
                            ? `La commande ${actionCode} sur le marché ${market} a été exécutée avec succès : "${errorMessage}". Fournis un bref résumé positif de l'opération et confirme que tout est nominal.`
                            : `La commande ${actionCode} sur le marché ${market} a échoué avec l'erreur : "${errorMessage}". Code erreur : ${order.error?.errorCode || 'N/A'}. Explique la cause racine et propose des actions correctives concrètes.`
                    })
                });
                if (!chatRes.ok) throw new Error(`HTTP ${chatRes.status}`);
                const chatData = await chatRes.json();
                setRcaResult(chatData);

            } catch (err) {
                setError(`Service IA indisponible : ${err.message}`);
            } finally {
                setIsAnalyzing(false);
            }
        };

        lancerDiagnostic();
    }, [isOpen, order]);

    if (!isOpen || !order) return null;

    const isSuccess = order.result?.status?.toLowerCase() === 'success' || order.result?.status?.toLowerCase() === 'passed';
    const errorMessage = order.error?.errorMessage || order.result?.message || 'Erreur inconnue';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />

            <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 rounded-[2rem] shadow-[0_50px_100px_rgba(0,0,0,0.1)] dark:shadow-[0_50px_100px_rgba(0,0,0,0.5)] overflow-hidden">
                <div className="p-7 border-b border-black/5 dark:border-white/5 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${isSuccess ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-red-500/10 text-red-600 dark:text-red-400'} border border-black/5 dark:border-white/5`}>
                            {isSuccess ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tighter uppercase">
                                Diagnostic IA — {order.request?.actionCode || 'Commande'}
                            </h2>
                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mt-0.5">
                                {order.request?.market || ''} · {order.id?.substring(0, 16)}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-7 space-y-6 max-h-[70vh] overflow-y-auto">
                    <div className={`${isSuccess ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-red-500/5 border-red-500/10'} rounded-xl p-4 space-y-2`}>
                        <p className={`text-[9px] font-black ${isSuccess ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'} uppercase tracking-widest mb-2`}>
                            {isSuccess ? 'Transaction réussie' : 'Erreur détectée'}
                        </p>
                        <div className="flex flex-wrap gap-3">
                            {order.error?.errorCode && (
                                <span className="px-2 py-1 bg-black/5 dark:bg-slate-800 rounded-lg text-[10px] font-mono text-slate-700 dark:text-slate-300">
                                    Code : <span className="text-red-600 dark:text-red-400 font-black">{order.error.errorCode}</span>
                                </span>
                            )}
                            {order.request?.market && (
                                <span className="px-2 py-1 bg-black/5 dark:bg-slate-800 rounded-lg text-[10px] font-mono text-slate-700 dark:text-slate-300">
                                    Marché : <span className="text-blue-600 dark:text-blue-400 font-black">{order.request.market}</span>
                                </span>
                            )}
                            {order.request?.actionCode && (
                                <span className="px-2 py-1 bg-black/5 dark:bg-slate-800 rounded-lg text-[10px] font-mono text-slate-700 dark:text-slate-300">
                                    Action : <span className="text-amber-600 dark:text-amber-400 font-black">{order.request.actionCode}</span>
                                </span>
                            )}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 font-mono mt-2">{errorMessage}</p>
                    </div>

                    {enrichResult && !isAnalyzing && (
                        <div className="bg-black/5 dark:bg-white/3 border border-black/5 dark:border-white/5 rounded-xl p-4 space-y-3">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Classification IA</p>
                            <div className="flex flex-wrap gap-3 items-center">
                                <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                    {enrichResult.category}
                                </span>
                                <SeverityBadge severity={enrichResult.severity} />
                                <span className="text-[10px] text-slate-500">
                                    Impact : <span className="text-amber-600 dark:text-amber-400 font-black">{enrichResult.impactScore}/10</span>
                                </span>
                            </div>
                            {enrichResult.rootCause && (
                                <p className="text-[11px] text-slate-600 dark:text-slate-400 italic border-l-2 border-blue-500/30 pl-3">
                                    {enrichResult.rootCause}
                                </p>
                            )}
                        </div>
                    )}

                    <div className="space-y-3">
                        <h3 className="text-[9px] font-black text-slate-500 flex items-center gap-2 uppercase tracking-[0.3em]">
                            <Zap className="w-3.5 h-3.5 text-amber-500" />
                            Analyse RCA — Temps Réel
                        </h3>
                        <div className="bg-slate-50 dark:bg-slate-950/80 rounded-xl p-5 border border-black/5 dark:border-white/5 font-mono min-h-[80px]">
                            {isAnalyzing && (
                                <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="text-[10px] font-bold tracking-widest uppercase">Analyse en cours...</span>
                                </div>
                            )}

                            {!isAnalyzing && error && (
                                <div className="flex items-start gap-3 text-amber-600 dark:text-amber-400">
                                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest mb-1">Service IA indisponible</p>
                                        <p className="text-[11px] text-slate-600 dark:text-slate-400">{error}</p>
                                    </div>
                                </div>
                            )}

                            {!isAnalyzing && rcaResult && (
                                <div className="space-y-3 animate-in fade-in duration-500">
                                    <div className="space-y-1">{formatText(rcaResult.answerContent, theme)}</div>
                                    <div className="pt-3 border-t border-black/5 dark:border-white/5 flex flex-wrap gap-4">
                                        <p className="flex gap-2 items-center text-[10px]">
                                            <span className="text-slate-500 uppercase font-bold tracking-widest">Confiance IA:</span>
                                            <span className="text-emerald-600 dark:text-emerald-400 font-black">
                                                {rcaResult.confidenceScore ? (rcaResult.confidenceScore * 100).toFixed(1) : '95.0'}%
                                            </span>
                                        </p>
                                        <p className="flex gap-2 items-center text-[10px]">
                                            <span className="text-slate-500 uppercase font-bold tracking-widest">Modèle:</span>
                                            <span className="text-blue-600 dark:text-blue-400 font-black">NetPulse-RCA-V2</span>
                                        </p>
                                      </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-slate-950/50 border-t border-black/5 dark:border-white/5 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                        Fermer
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OrderDiagnosticModal;
