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
  ];

  const adminMenuItems = [
    { path: '/users', icon: Users, label: 'Utilisateurs', adminOnly: true },
    { path: '/logs', icon: FileText, label: 'Logs Avancés', adminOnly: true },
  ];

  const renderNavLinks = (items) => {
    return items.map((item) => (
      <NavLink
        key={item.path}
        to={item.path}
        className={({ isActive }) =>
          `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
            isActive
              ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-cyan-500/20'
              : 'text-gray-300 hover:bg-white/10 hover:text-white hover:shadow-md'
          }`
        }
      >
        <item.icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
        <span className="font-medium">{item.label}</span>
      </NavLink>
    ));
  };

  return (
    <aside className="w-64 bg-white/5 backdrop-blur-xl border-r border-white/20 shadow-2xl h-full flex flex-col">

      {/* Header */}
      <div className="p-6 border-b border-white/10">
        <div className="relative inline-block">
          {/* Glow Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 blur-xl opacity-60 animate-pulse rounded-lg"></div>

          {/* App Name */}
          <h1 className="relative text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400">
            📡 NetFlow
          </h1>
        </div>
        <p className="text-xs text-gray-400 mt-1">Supervision</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {/* Opérateur & Admin */}
        <div className="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Général</div>
        {renderNavLinks(sharedMenuItems)}

        {/* Admin Only */}
        {isAdmin && (
          <>
            <div className="mt-6 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Administration</div>
            {renderNavLinks(adminMenuItems)}
          </>
        )}
      </nav>

      {/* Footer */}
      {isAdmin && (
        <div className="p-4 border-t border-white/10">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 w-full rounded-xl transition-all duration-300 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-cyan-500/20'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-300'
              }`
            }
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Paramètres</span>
          </NavLink>
        </div>
      )}

    </aside>
  );
};

export default Sidebar;