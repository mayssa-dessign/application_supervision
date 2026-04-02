import { useState } from 'react';
import { Bell, User, LogOut, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="h-16 bg-white/5 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6 relative z-50">
      <div className="flex-1 max-w-md">
        <input
          type="text"
          placeholder="Rechercher..."
          className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications Dropdown (ID 4.3) */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-gray-400 hover:text-white transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#1e293b] border border-white/10 shadow-2xl rounded-xl overflow-hidden animate-fade-in-down">
              <div className="px-4 py-3 bg-white/5 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-sm font-semibold text-white">Notifications</h3>
                <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">2 nouvelles</span>
              </div>
              <div className="max-h-64 overflow-y-auto custom-scrollbar">
                <div className="p-4 border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors flex gap-3">
                  <div className="mt-0.5 text-red-500"><AlertTriangle className="w-4 h-4" /></div>
                  <div>
                    <p className="text-sm font-medium text-red-400">Alerte Critique : Billing DOWN</p>
                    <p className="text-xs text-gray-400 mt-1">Le service de facturation ne répond plus depuis 2 mins.</p>
                    <p className="text-[10px] text-gray-500 mt-2">Il y a 2 min</p>
                  </div>
                </div>
                <div className="p-4 hover:bg-white/5 cursor-pointer transition-colors flex gap-3">
                  <div className="mt-0.5 text-amber-500"><AlertTriangle className="w-4 h-4" /></div>
                  <div>
                    <p className="text-sm font-medium text-amber-400">Avertissement : ADSL Latence</p>
                    <p className="text-xs text-gray-400 mt-1">Hausse du taux d'échec sur les activations ADSL (12%).</p>
                    <p className="text-[10px] text-gray-500 mt-2">Il y a 10 min</p>
                  </div>
                </div>
              </div>
              <div className="p-3 bg-white/5 border-t border-white/5 text-center">
                <button className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">Voir toutes les alertes</button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-white">{user?.name}</p>
            <p className="text-xs text-gray-400">{user?.role}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <button
            onClick={logout}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
            title="Déconnexion"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;