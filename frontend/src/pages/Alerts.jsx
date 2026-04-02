import { useState } from 'react';
import { AlertCircle, Brain, Target, ArrowRight, Activity, Filter } from 'lucide-react';

const Alerts = () => {
  // Classification et Regroupement par l'IA (ID 5.2 et 5.3)
  const [incidentGroups] = useState([
    { 
      id: "INC-9942", 
      title: "Panne Majeure Provisioning GSM", 
      aiConfidence: "98%",
      classification: "CRITIQUE",
      businessImpact: "Impact Fort: Blocage des nouvelles activations GSM.",
      alertsCount: 145, 
      rootCauseHint: "Service Provisioning-GSM injoignable (Timeout DB)",
      status: "non-acquitté"
    },
    { 
      id: "INC-8810", 
      title: "Latence élevée sur facturation ADSL", 
      aiConfidence: "85%",
      classification: "MINEURE",
      businessImpact: "Impact Faible: Retard mineur sur rapports de clôture.",
      alertsCount: 12, 
      rootCauseHint: "Surcharge CPU temporaire sur Billing-Service",
      status: "acquitté"
    }
  ]);

  return (
    <div className="space-y-6 h-full flex flex-col max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <AlertCircle className="w-6 h-6 text-red-500" /> Journal & Regroupement IA (Alertes)
        </h1>
        <button className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium rounded-lg flex items-center gap-2 text-sm transition-colors">
          <Filter className="w-4 h-4" /> Filtrer
        </button>
      </div>

      {/* Explication AI */}
      <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/20 rounded-xl p-4 flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex flex-shrink-0 items-center justify-center text-blue-400">
          <Brain className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-blue-300">Classification Intelligente Active</h3>
          <p className="text-xs text-blue-200/70 mt-1">L'Agent IA a analysé 157 alertes brutes et les a regroupées en 2 incidents métier principaux pour éviter la fatigue visuelle.</p>
        </div>
      </div>

      {/* Incidents Groupés */}
      <div className="space-y-4">
        {incidentGroups.map((incident) => (
          <div key={incident.id} className={`bg-[#0f172a]/80 backdrop-blur-md border ${incident.classification === 'CRITIQUE' ? 'border-red-500/30' : 'border-amber-500/30'} rounded-xl p-6 shadow-xl relative overflow-hidden transition-all hover:-translate-y-1`}>
            
            <div className={`absolute top-0 left-0 w-2 h-full ${incident.classification === 'CRITIQUE' ? 'bg-red-500' : 'bg-amber-500'}`}></div>

            <div className="pl-4 flex flex-col md:flex-row justify-between gap-6">
              
              {/* Infos Gauche */}
              <div className="space-y-4 flex-1">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded text-xs font-bold tracking-wider ${incident.classification === 'CRITIQUE' ? 'bg-red-500/20 text-red-400 border border-red-500/20' : 'bg-amber-500/20 text-amber-400 border border-amber-500/20'}`}>
                    {incident.classification}
                  </span>
                  <span className="text-sm text-gray-400 font-mono">{incident.id}</span>
                </div>
                
                <div>
                  <h2 className="text-xl font-bold text-white mb-1">{incident.title}</h2>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Activity className="w-4 h-4" /> 
                    <span>Regroupe <b className="text-white">{incident.alertsCount} alertes similaires</b> générées en 15 minutes.</span>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/5 rounded-lg p-3">
                  <h4 className="text-xs text-gray-500 uppercase font-semibold mb-1 flex items-center gap-2"><Target className="w-3.5 h-3.5" /> Impact Métier (Évalué par l'IA)</h4>
                  <p className="text-sm text-gray-300">{incident.businessImpact}</p>
                </div>
              </div>

              {/* Actions & RCA Droite */}
              <div className="w-full md:w-80 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6 space-y-4">
                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-3">
                  <h4 className="text-xs text-indigo-400 font-bold mb-1 flex items-center justify-between">
                    <span>Root Cause potentielle</span>
                    <span className="bg-indigo-500/30 text-indigo-200 px-1.5 py-0.5 rounded text-[10px]">{incident.aiConfidence} IA</span>
                  </h4>
                  <p className="text-xs text-indigo-200">{incident.rootCauseHint}</p>
                </div>

                <div className="flex gap-2 w-full mt-auto">
                  <button className="flex-1 bg-white/10 hover:bg-white/20 text-white text-xs font-medium py-2 rounded-lg transition-colors border border-white/5">
                    Acquitter
                  </button>
                  <button className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-1">
                    Signaler <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Alerts;