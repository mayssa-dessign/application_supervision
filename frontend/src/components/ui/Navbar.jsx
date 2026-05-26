import { useState, useEffect } from 'react';
import { Bell, User, LogOut, AlertTriangle, Sun, Moon, Info, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { alertService } from '../../services/alertService';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    try {
      const data = await alertService.getActives();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const getAlertIcon = (priorite) => {
    switch (priorite) {
      case 'CRITIQUE': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'MOYENNE': return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      default: return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <header className="h-16 bg-white dark:bg-white/5 backdrop-blur-md border-b border-black/5 dark:border-white/10 flex items-center justify-between px-6 relative z-50 transition-colors">
      <div className="flex-1 max-w-md">
        <div className="relative group">
          <input
            type="text"
            placeholder="Search terminal..."
            className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/30 transition-all"
          />
          <div className="absolute inset-0 bg-blue-500/5 rounded-xl -z-10 group-focus-within:bg-blue-500/10 transition-colors"></div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2.5 text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all"
          title={theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        {/* Notifications Dropdown (ID 4.3) */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-all"
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 text-white text-[8px] font-black rounded-full flex items-center justify-center animate-pulse shadow-[0_0_10px_#ef4444]">
                {notifications.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 border border-black/5 dark:border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden animate-fade-in-down backdrop-blur-2xl">
              <div className="px-4 py-3 bg-black/5 dark:bg-white/5 border-b border-black/5 dark:border-white/5 flex justify-between items-center">
                <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">Alerte System</h3>
                <span className="text-[10px] bg-red-500/20 text-red-500 dark:text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full font-black uppercase tracking-tighter">
                  {notifications.length} Actives
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto custom-scrollbar">
                {notifications.length > 0 ? (
                  notifications.map((alert) => (
                    <div 
                      key={alert.id || Math.random()} 
                      className="p-4 border-b border-black/5 dark:border-white/5 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors flex gap-3 group"
                      onClick={() => { navigate('/alerts'); setShowNotifications(false); }}
                    >
                      <div className="mt-0.5 group-hover:scale-110 transition-transform">
                        {getAlertIcon(alert.priorite)}
                      </div>
                      <div className="flex-1">
                        <p className={`text-xs font-black uppercase tracking-tight ${alert.priorite === 'CRITIQUE' ? 'text-red-500' : 'text-amber-500'}`}>
                          {alert.serviceName || 'Alerte Système'}
                        </p>
                        <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1 font-bold leading-relaxed line-clamp-2">
                          {alert.message}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                           <span className="text-[9px] text-slate-400 dark:text-slate-600 font-black uppercase tracking-tighter">
                             {alert.priorite}
                           </span>
                           <span className="text-[8px] text-blue-500/70 font-black uppercase italic">
                             Just now
                           </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center">
                    <CheckCircle className="w-8 h-8 text-emerald-500/30 mx-auto mb-2" />
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Tout est nominal</p>
                  </div>
                )}
              </div>
              <div className="p-3 bg-black/5 dark:bg-white/5 border-t border-black/5 dark:border-white/5 text-center">
                <button 
                  onClick={() => { navigate('/alerts'); setShowNotifications(false); }}
                  className="text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 font-black uppercase tracking-widest transition-colors"
                >
                  Journal des alertes
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 pl-4 border-l border-black/5 dark:border-white/10">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest">{user?.name}</p>
            <p className="text-[9px] text-blue-600 dark:text-blue-500 font-black uppercase tracking-tighter opacity-70">{user?.role}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-xl shadow-blue-600/20 transform hover:scale-105 transition-transform cursor-pointer border border-white/10">
            <User className="w-5 h-5 text-white" />
          </div>
          <button
            onClick={logout}
            className="p-2.5 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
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