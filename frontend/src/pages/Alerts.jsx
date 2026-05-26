import { useState, useEffect } from 'react';
import { AlertCircle, Brain, Target, ArrowRight, Activity, Filter, Loader2, Clock } from 'lucide-react';
import { alertService } from '../services/alertService';
import AlertDiagnosticModal from '../components/ui/AlertDiagnosticModal';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const data = await alertService.getAll();
      setAlerts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erreur lors du chargement des alertes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 10000); // Rafraîchissement auto
    return () => clearInterval(interval);
  }, []);

  const handleAcknowledge = async (id) => {
    try {
      await alertService.acknowledge(id);
      fetchAlerts(); // Recharger après l'action
    } catch (error) {
      console.error("Erreur lors de l'acquittement:", error);
    }
  };

  const handleShowDetails = (alert) => {
    setSelectedAlert(alert);
    setIsModalOpen(true);
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleString('fr-FR');
  };

  return (
    <div className="space-y-6 h-full flex flex-col max-w-6xl mx-auto p-2">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-tighter">
          <AlertCircle className="w-6 h-6 text-red-500" /> Journal & Regroupement IA (Alertes)
        </h1>
        <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-black/5 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 font-medium rounded-lg flex items-center gap-2 text-sm transition-colors shadow-lg">
          <Filter className="w-4 h-4" /> Filtrer
        </button>
      </div>

      {/* Explication AI */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/40 dark:to-indigo-900/40 border border-blue-500/10 dark:border-blue-500/20 rounded-xl p-4 flex items-start gap-4 backdrop-blur-md">
        <div className="w-10 h-10 rounded-full bg-blue-500/10 dark:bg-blue-500/20 flex flex-shrink-0 items-center justify-center text-blue-600 dark:text-blue-400">
          <Brain className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-blue-900 dark:text-blue-200">Classification Intelligente Active</h3>
          <p className="text-xs text-blue-700 dark:text-blue-400/70 mt-1">L'Agent IA a analysé les alertes brutes et les a regroupées par incident métier pour éviter la fatigue visuelle.</p>
        </div>
      </div>

      {/* Journal des Alertes Réelles */}
      <div className="space-y-4">
        {loading && alerts.length === 0 && (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          </div>
        )}

        {!loading && alerts.length === 0 && (
          <div className="text-center py-20 bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-xl shadow-xl">
            <p className="text-slate-500 font-medium">Aucune alerte dans le journal.</p>
          </div>
        )}

        {alerts.filter(a => a.statut !== 'RESOLUE').map((alert) => (
          <div key={alert.id} className={`bg-white dark:bg-slate-900/50 border ${alert.severite === 'CRITIQUE' || alert.severite === 'danger' ? 'border-red-500/30 shadow-red-500/5' : 'border-amber-500/30 shadow-amber-500/5'} rounded-xl p-6 shadow-2xl relative overflow-hidden transition-all hover:border-black/10 dark:hover:border-white/20 animate-in slide-in-from-right duration-300`}>

            <div className={`absolute top-0 left-0 w-2 h-full ${alert.severite === 'CRITIQUE' || alert.severite === 'danger' ? 'bg-red-500' : 'bg-amber-500'}`}></div>

            <div className="pl-4 flex flex-col md:flex-row justify-between gap-6">

              {/* Infos Gauche */}
              <div className="space-y-4 flex-1">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded text-xs font-black tracking-wider uppercase ${alert.severite === 'CRITIQUE' || alert.severite === 'danger' ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'}`}>
                    {alert.severite || 'INFO'}
                  </span>
                  <span className="text-sm text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {formatDateTime(alert.dateCreation)}
                  </span>
                  <span className="bg-blue-500/10 text-blue-400 text-[10px] px-2 py-0.5 rounded border border-blue-500/20 font-black">
                    {alert.category || 'NETWORK'}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white mb-1 uppercase tracking-tight">{alert.serviceName}</h2>
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Activity className="w-4 h-4 text-blue-500" />
                    <span>{alert.message}</span>
                  </div>
                </div>

                <div className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-lg p-3">
                  <h4 className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1 flex items-center gap-2">
                    <Target className="w-3.5 h-3.5" /> Analyse AI d'impact
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Incident groupé sous l'ID <strong>{alert.incidentId || 'INC-TEMP'}</strong>.
                    Impact métier évalué à <strong>{alert.impactScore || '5.0'}/10</strong> par l'agent IA.
                  </p>
                </div>
              </div>

              {/* Actions Droite */}
              <div className="w-full md:w-80 flex flex-col justify-between border-t md:border-t-0 md:border-l border-black/5 dark:border-white/10 pt-4 md:pt-0 md:pl-6 space-y-4">
                <div className="bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 dark:border-blue-500/20 rounded-lg p-3 text-center">
                  <h4 className="text-[10px] text-blue-600 dark:text-blue-400 font-black mb-1 uppercase tracking-widest">Status Actuel</h4>
                  <p className="text-sm font-black text-blue-900 dark:text-blue-100 uppercase">{alert.statut || 'EN COURS'}</p>
                </div>

                <div className="flex gap-2 w-full mt-auto">
                  <button
                    onClick={() => handleShowDetails(alert)}
                    className="flex-1 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-slate-700 dark:text-slate-100 text-[10px] font-black uppercase tracking-widest py-3 rounded-lg transition-colors border border-black/5 dark:border-white/10"
                  >
                    Détails
                  </button>
                  <button
                    onClick={() => handleAcknowledge(alert.id)}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
                  >
                    Acquitter <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>

      {/* Modal de Diagnostic */}
      {isModalOpen && (
        <AlertDiagnosticModal
          alert={selectedAlert}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};

export default Alerts;