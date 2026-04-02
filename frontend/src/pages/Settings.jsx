import { useState } from 'react';
import { Settings as SettingsIcon, Save, BellRing, Activity, Server, AlertTriangle } from 'lucide-react';

const Settings = () => {
  const [rules, setRules] = useState([
    { id: 1, name: "Taux d'échec critique GSM", type: 'taux_echec', threshold: "15", unit: "%", notify: true },
    { id: 2, name: "Micro-service DOWN", type: 'service_status', threshold: "0", unit: "instances", notify: true }
  ]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-indigo-400" /> Paramères & Règles d'Alerte
        </h1>
        <button className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-medium rounded-lg flex items-center gap-2 shadow-lg transition-all text-sm">
          <Save className="w-4 h-4" /> Enregistrer les modifications
        </button>
      </div>

      <div className="bg-[#0f172a]/80 backdrop-blur-md border border-white/10 rounded-xl p-8 shadow-2xl flex-1">
        
        <div className="mb-8 border-b border-white/10 pb-6">
          <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
            <BellRing className="w-5 h-5 text-amber-400" /> Configuration des Seuils (Alerting)
          </h2>
          <p className="text-sm text-gray-400">Définissez à quel moment le système doit déclencher une alerte critique à l'encontre des opérateurs.</p>
        </div>

        <div className="space-y-6">
          {rules.map((rule, idx) => (
            <div key={rule.id} className="bg-white/5 border border-white/10 rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                  {rule.type === 'taux_echec' ? <Activity className="w-5 h-5" /> : <Server className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-medium text-gray-200">{rule.name}</h3>
                  <p className="text-xs text-gray-500 font-mono mt-1">Règle #{idx + 1}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 border border-white/5 bg-black/20 p-2 rounded-lg">
                <span className="text-sm text-gray-400">Seuil :</span>
                <div className="flex items-center gap-2">
                  <input 
                    type="number" 
                    value={rule.threshold} 
                    className="w-20 bg-[#1e293b] border border-white/10 rounded px-2 py-1 text-white text-center focus:outline-none focus:border-indigo-500"
                    readOnly
                  />
                  <span className="text-sm text-gray-500">{rule.unit}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-gray-400 flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={rule.notify} readOnly className="w-4 h-4 text-indigo-600 rounded bg-gray-700 border-gray-600 focus:ring-indigo-600 focus:ring-2" />
                  Notifier
                </label>
                <button className="p-2 text-red-400 hover:bg-white/5 rounded-lg transition-colors" title="Supprimer la règle">
                  <AlertTriangle className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <button className="w-full py-4 border-2 border-dashed border-white/10 hover:border-indigo-500/50 rounded-lg text-gray-400 hover:text-indigo-400 font-medium transition-colors flex items-center justify-center gap-2">
            <span className="text-lg">+</span> Ajouter une nouvelle règle
          </button>
        </div>

      </div>
    </div>
  );
};

export default Settings;
