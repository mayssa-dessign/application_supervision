import React, { useState, useEffect } from 'react';
import { X, Brain, Target, Shield, AlertTriangle, CheckCircle, Activity, Loader2 } from 'lucide-react';
import axios from 'axios';

// ─── Parse markdown de l'IA en JSX ───────────────────────────────────────────
const formatRcaText = (text) => {
  if (!text) return null;
  return text.split('\n').map((line, i) => {
    if (line.trim() === '') return <div key={i} className="h-2" />;
    const isTitle = /^\*\*.*\*\*$/.test(line.trim());
    const isNumbered = /^\d+\./.test(line.trim());
    const html = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    return (
      <p
        key={i}
        className={`leading-relaxed text-[12px] ${isTitle
            ? 'text-blue-600 dark:text-blue-400 font-black uppercase tracking-widest mt-3 mb-1'
            : isNumbered
              ? 'text-slate-700 dark:text-slate-300 pl-3 border-l-2 border-blue-500/30'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  });
};

// ─── Extraire les actions depuis la réponse IA ────────────────────────────────
const extraireActions = (text) => {
  if (!text) return [];
  const lines = text.split('\n');
  const actions = [];
  for (const line of lines) {
    // Lignes numérotées ou avec tiret
    if (/^[\d]+\./.test(line.trim()) || /^[-•]/.test(line.trim())) {
      const clean = line
        .replace(/^\d+\.\s*/, '')
        .replace(/^[-•]\s*/, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .trim();
      if (clean.length > 10 && clean.length < 200) {
        actions.push(clean);
      }
    }
  }
  return actions.slice(0, 4); // Max 4 actions
};

// ─── Badge sévérité ───────────────────────────────────────────────────────────
const SeverityColor = (severite) => {
  if (severite === 'CRITIQUE') return 'bg-red-500/10 text-red-500';
  if (severite === 'danger' || severite === 'HAUTE') return 'bg-orange-500/10 text-orange-500';
  return 'bg-amber-500/10 text-amber-500';
};

// ─── Composant principal ──────────────────────────────────────────────────────
const AlertDiagnosticModal = ({ alert, onClose }) => {
  const [enrichData, setEnrichData] = useState(null);  // résultat /enrich-alert
  const [rcaText, setRcaText] = useState(null);  // résultat /ai/ask
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!alert) return;

    const fetchDiagnostic = async () => {
      setLoading(true);
      setError(null);

      try {
        // ── 1. Classification + Impact Score ─────────────────────────────────
        const enrichRes = await axios.post('http://localhost:8086/api/v1/ai/enrich-alert', {
          message: alert.message,
          service: alert.serviceName || alert.service || 'unknown',
          platformName: alert.serviceName || 'service',
        });
        setEnrichData(enrichRes.data);

        // ── 2. Analyse RCA détaillée ──────────────────────────────────────────
        const rcaRes = await axios.post('http://localhost:8086/api/v1/ai/ask', {
          query: `L'alerte suivante a été déclenchée sur le service ${alert.serviceName} : "${alert.message}". 
Sévérité : ${alert.severite}. 
Analyse la cause racine (RCA) et fournis des actions correctives concrètes et numérotées.`
        });

        const answerText = rcaRes.data.answerContent || '';
        setRcaText(answerText);

        // Extraire les actions de la réponse IA
        const extractedActions = extraireActions(answerText);
        if (extractedActions.length > 0) {
          setActions(extractedActions);
        } else {
          // Actions par défaut si l'IA n'en génère pas
          setActions([
            `Vérifier les logs du service ${alert.serviceName}`,
            "Tester la connectivité réseau entre les micro-services",
            "Redémarrer l'instance si le problème persiste",
          ]);
        }

      } catch (err) {
        console.error("Erreur diagnostic IA:", err);
        setError("Service IA indisponible. Vérifiez que python main.py tourne sur le port 8086.");
      } finally {
        setLoading(false);
      }
    };

    fetchDiagnostic();
  }, [alert]);

  if (!alert) return null;

  const incidentId = enrichData?.incidentId || alert.incidentId || 'INC-PENDING';
  const category = enrichData?.category || '—';
  const impact = enrichData?.impactScore ?? 5.0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" onClick={onClose}></div>

      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">

        {/* Header */}
        <div className="p-6 border-b border-black/5 dark:border-white/5 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${SeverityColor(alert.severite)}`}>
              <Brain className={`w-6 h-6 ${loading ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
                Diagnostic IA de l'incident
              </h2>
              <p className="text-xs text-slate-500 font-mono">{incidentId}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">

          {/* Chargement */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                L'IA analyse l'incident en temps réel...
              </p>
            </div>
          )}

          {/* Erreur */}
          {!loading && error && (
            <div className="flex items-start gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-black text-amber-600 dark:text-amber-400 mb-1">Service IA indisponible</p>
                <p className="text-xs text-slate-500">{error}</p>
              </div>
            </div>
          )}

          {/* Résultats IA */}
          {!loading && !error && (
            <>
              {/* Classification & Impact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 dark:border-blue-500/20 rounded-2xl p-5">
                  <h4 className="text-[10px] text-blue-600 dark:text-blue-400 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Target className="w-3.5 h-3.5" /> Classification IA
                  </h4>
                  <p className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
                    {category}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Domaine technique identifié par l'agent NOC.</p>
                </div>

                <div className="bg-purple-500/5 dark:bg-purple-500/10 border border-purple-500/10 dark:border-purple-500/20 rounded-2xl p-5">
                  <h4 className="text-[10px] text-purple-600 dark:text-purple-400 font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5" /> Impact Métier
                  </h4>
                  <div className="flex items-end gap-2">
                    <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">
                      {impact.toFixed(1)}
                    </p>
                    <p className="text-sm font-bold text-slate-400 mb-1">/ 10</p>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${impact > 7 ? 'bg-red-500' : impact > 4 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${impact * 10}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* RCA — texte réel de l'IA */}
              <div className="space-y-4">
                <h4 className="text-[10px] text-slate-500 uppercase font-black tracking-widest flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Analyse de la cause racine (RCA)
                </h4>
                <div className="bg-slate-50 dark:bg-slate-800/50 border border-black/5 dark:border-white/5 rounded-2xl p-6">
                  <div className="flex items-start gap-4">
                    <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-1" />
                    <div className="space-y-2 flex-1">
                      {/* Message de l'alerte */}
                      <p className="text-slate-900 dark:text-slate-200 font-medium text-sm leading-relaxed">
                        {alert.message}
                      </p>
                      {/* Réponse réelle de l'IA formatée */}
                      <div className="mt-3 space-y-1">
                        {formatRcaText(rcaText)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions recommandées — extraites de l'IA */}
              <div className="space-y-4">
                <h4 className="text-[10px] text-slate-500 uppercase font-black tracking-widest flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> Actions recommandées
                </h4>
                <div className="grid grid-cols-1 gap-3">
                  {actions.map((rec, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 rounded-xl text-sm text-slate-700 dark:text-slate-300"
                    >
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0"></div>
                      {rec}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-black/5 dark:border-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-black uppercase tracking-widest text-[10px] rounded-xl hover:opacity-90 transition-opacity"
          >
            Fermer le rapport
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertDiagnosticModal;
