import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Home, BarChart3, ClipboardList, Activity, AlertTriangle, Bot, Settings, Users, FileText } from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const sharedMenuItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/markets', icon: BarChart3, label: 'Marchés' },
    { path: '/orders', icon: ClipboardList, label: 'Commandes' },
    { path: '/microservices', icon: Activity, label: 'Microservices' },
    { path: '/alerts', icon: AlertTriangle, label: 'Alertes' },
    { path: '/ai', icon: Bot, label: 'Assistant IA' },
    { path: '/monitoring', icon: Activity, label: 'Monitoring' },
  ];

  const adminMenuItems = [
    { path: '/users', icon: Users, label: 'Gestion Équipes', adminOnly: true },
    { path: '/logs', icon: FileText, label: 'Logs Système', adminOnly: true },
  ];

  const renderNavLinks = (items) => {
    return items.map((item) => (
      <NavLink
        key={item.path}
        to={item.path}
        className={({ isActive }) =>
          `group flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-500 relative overflow-hidden ${isActive
            ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 shadow-[inset_0_0_20px_rgba(59,130,246,0.05)]'
            : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-r-full shadow-[0_0_15px_#3b82f6]"></div>
            )}
            <item.icon className={`w-5 h-5 transition-all duration-500 ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]' : 'group-hover:scale-110'}`} />
            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isActive ? 'text-slate-900 dark:text-white' : ''}`}>{item.label}</span>
          </>
        )}
      </NavLink>
    ));
  };

  return (
    <aside className="w-64 bg-white dark:bg-white/5 backdrop-blur-xl border-r border-black/10 dark:border-white/20 shadow-2xl h-full flex flex-col transition-colors duration-300">

      {/* Header */}
      <div className="p-8 mb-4">
        <div className="relative group cursor-default">
          <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-10 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-xl shadow-blue-600/20">
              <Activity className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">
                NET<span className="text-blue-500">PLUSE</span>
              </h1>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div>
                <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.3em]">NOC Live Terminal</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-6 space-y-2 overflow-y-auto custom-scrollbar">
        <div className="mb-6 text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] pl-4">System Console</div>
        <div className="space-y-1.5">
          {renderNavLinks(sharedMenuItems)}
        </div>

        {isAdmin && (
          <div className="mt-12">
            <div className="mb-6 text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] pl-4">Root Access</div>
            <div className="space-y-1.5">
              {renderNavLinks(adminMenuItems)}
            </div>
          </div>
        )}
      </nav>

      {/* Profile / Bottom Action */}
      <div className="p-6 border-t border-black/5 dark:border-white/5 bg-black/[0.01] dark:bg-white/[0.01]">
        <div className="flex items-center gap-4 px-2 py-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600/20 to-indigo-600/20 border border-blue-500/30 flex items-center justify-center text-xs font-black text-blue-600 dark:text-blue-400 shadow-xl">
            {user?.username?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest truncate">{user?.username || 'Admin'}</p>
            <p className="text-[9px] text-blue-600 dark:text-blue-500 font-black uppercase tracking-tighter opacity-60">{user?.role || 'Global Admin'}</p>
          </div>
          <NavLink to="/settings" className="text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all transform hover:rotate-90">
            <Settings className="w-4 h-4" />
          </NavLink>
        </div>
      </div>

    </aside>
  );
};

export default Sidebar;
