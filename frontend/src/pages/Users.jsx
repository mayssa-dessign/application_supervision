import { useState } from 'react';
import { Users as UsersIcon, Search, UserPlus, MoreVertical, Shield, ShieldCheck, Mail, Database } from 'lucide-react';

const Users = () => {
  // MOCK DATA : Format typique d'un GET /api/v1/users depuis Spring Boot
  const [users, setUsers] = useState([
    { userId: 'USR-001', email: 'admin@telecom.com', fullName: 'John Doe', role: 'ADMIN', status: 'ACTIVE', lastLogin: '2024-03-24T09:30:00Z', department: 'Supervision Sys' },
    { userId: 'USR-002', email: 'operateur1@telecom.com', fullName: 'Alice Dupont', role: 'OPERATEUR', status: 'ACTIVE', lastLogin: '2024-03-24T08:15:00Z', department: 'Marché GSM' },
    { userId: 'USR-003', email: 'operateur2@telecom.com', fullName: 'Marc Lemaire', role: 'OPERATEUR', status: 'ACTIVE', lastLogin: '2024-03-23T16:45:00Z', department: 'Marché ADSL' },
    { userId: 'USR-004', email: 'stagiaire@telecom.com', fullName: 'Lucas Martin', role: 'OPERATEUR', status: 'INACTIVE', lastLogin: '2024-02-10T10:00:00Z', department: 'Support' },
  ]);

  const [search, setSearch] = useState('');

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <UsersIcon className="w-6 h-6 text-indigo-400" /> Gestion des Utilisateurs
        </h1>
        <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg flex items-center gap-2 shadow-lg transition-all text-sm">
          <UserPlus className="w-4 h-4" /> Nouvel Accès
        </button>
      </div>

      <div className="bg-[#0f172a]/80 backdrop-blur-md border border-white/10 rounded-xl p-6 shadow-2xl flex-1 flex flex-col min-h-0">
        
        {/* Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Rechercher par nom ou email..." 
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#1e293b] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-sm font-semibold flex items-center gap-2">
              Opérateurs Actifs : {users.filter(u => u.status === 'ACTIVE' && u.role === 'OPERATEUR').length}
            </div>
          </div>
        </div>

        {/* Users Grid/List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pb-4 custom-scrollbar">
          {filteredUsers.map((user) => (
            <div key={user.userId} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-xl p-5 flex flex-col transition-all group hover:bg-white/10 relative overflow-hidden">
              {/* Status Header Bar */}
              <div className={`absolute top-0 left-0 w-full h-1 ${user.status === 'ACTIVE' ? 'bg-gradient-to-r from-emerald-400 to-green-500' : 'bg-red-500'}`}></div>

              <div className="flex justify-between items-start mb-4 pt-1">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-inner">
                  {user.fullName.charAt(0)}
                </div>
                <button className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>

              <h3 className="text-lg font-semibold text-white truncate">{user.fullName}</h3>
              <p className="text-sm text-gray-400 flex items-center gap-2 mb-4 truncate">
                <Mail className="w-3.5 h-3.5" /> {user.email}
              </p>

              <div className="mt-auto space-y-3">
                <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                  <span className="text-gray-500 uppercase font-semibold">Rôle</span>
                  <span className={`px-2 py-0.5 rounded flex items-center gap-1 font-bold ${user.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300'}`}>
                    {user.role === 'ADMIN' ? <ShieldCheck className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                    {user.role}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                  <span className="text-gray-500 uppercase font-semibold flex items-center gap-1"><Database className="w-3 h-3"/>Département</span>
                  <span className="text-gray-300">{user.department}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500 uppercase font-semibold">Dernière Connexion</span>
                  <span className="text-gray-400 font-mono">{new Date(user.lastLogin).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Users;
