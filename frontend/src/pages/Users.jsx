import { useState } from 'react';
import { Users as UsersIcon, Search, UserPlus, MoreVertical, Shield, ShieldCheck, Mail, Database, X, Check, Power } from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([
    { userId: 'USR-001', email: 'admin@telecom.com', fullName: 'John Doe', role: 'ADMIN', status: 'ACTIVE', lastLogin: '2024-03-24T09:30:00Z', department: 'Supervision Sys' },
    { userId: 'USR-002', email: 'operateur1@telecom.com', fullName: 'Alice Dupont', role: 'OPERATEUR', status: 'ACTIVE', lastLogin: '2024-03-24T08:15:00Z', department: 'Marché GSM' },
    { userId: 'USR-003', email: 'operateur2@telecom.com', fullName: 'Marc Lemaire', role: 'OPERATEUR', status: 'ACTIVE', lastLogin: '2024-03-23T16:45:00Z', department: 'Marché ADSL' },
    { userId: 'USR-004', email: 'stagiaire@telecom.com', fullName: 'Lucas Martin', role: 'OPERATEUR', status: 'INACTIVE', lastLogin: '2024-02-10T10:00:00Z', department: 'Support' },
  ]);

  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);

  // States pour la création
  const [newUser, setNewUser] = useState({ fullName: '', email: '', role: 'OPERATEUR', department: 'Marché GSM' });

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddUser = (e) => {
    e.preventDefault();
    const newUserObj = {
      ...newUser,
      userId: `USR-00${users.length + 1}`,
      status: 'ACTIVE',
      lastLogin: new Date().toISOString()
    };
    setUsers([newUserObj, ...users]);
    setShowModal(false);
    setNewUser({ fullName: '', email: '', role: 'OPERATEUR', department: 'Marché GSM' });
  };

  const toggleStatus = (userId) => {
    setUsers(users.map(u => {
      if (u.userId === userId) {
        return { ...u, status: u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' };
      }
      return u;
    }));
    setActiveDropdown(null);
  };

  const deleteUser = (userId) => {
    setUsers(users.filter(u => u.userId !== userId));
    setActiveDropdown(null);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <UsersIcon className="w-6 h-6 text-indigo-400" /> Gestion des Utilisateurs
        </h1>
        <button 
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg flex items-center gap-2 shadow-lg transition-all text-sm"
        >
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
        </div>

        {/* Users Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 overflow-y-auto pb-4 custom-scrollbar">
          {filteredUsers.map((user) => (
            <div key={user.userId} className="bg-white/5 border border-white/10 hover:border-white/20 rounded-xl p-5 flex flex-col transition-all group hover:bg-white/10 relative">
              <div className={`absolute top-0 left-0 w-full h-1 ${user.status === 'ACTIVE' ? 'bg-gradient-to-r from-emerald-400 to-green-500' : 'bg-red-500'}`}></div>

              <div className="flex justify-between items-start mb-4 pt-1 relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-inner">
                  {user.fullName.charAt(0)}
                </div>
                <button 
                  onClick={() => setActiveDropdown(activeDropdown === user.userId ? null : user.userId)}
                  className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>

                {/* Dropdown Activer/Désactiver */}
                {activeDropdown === user.userId && (
                  <div className="absolute top-10 right-0 bg-[#1e293b] border border-white/10 rounded-lg shadow-2xl py-2 w-48 z-10 animate-fade-in-down">
                    <button 
                      onClick={() => toggleStatus(user.userId)}
                      className="w-full text-left px-4 py-2 text-sm text-white hover:bg-white/10 flex items-center gap-2"
                    >
                      <Power className="w-4 h-4" /> 
                      {user.status === 'ACTIVE' ? 'Désactiver le compte' : 'Réactiver le compte'}
                    </button>
                    <button 
                      onClick={() => deleteUser(user.userId)}
                      className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2"
                    >
                      <X className="w-4 h-4" /> Supprimer
                    </button>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-white truncate">{user.fullName}</h3>
              <p className="text-sm text-gray-400 flex items-center gap-2 mb-4 truncate">
                <Mail className="w-3.5 h-3.5" /> {user.email}
              </p>

              <div className="mt-auto space-y-3">
                <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                  <span className="text-gray-500 uppercase font-semibold">Rôle</span>
                  <span className={`px-2 py-0.5 rounded flex items-center gap-1 font-bold ${user.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300'}`}>
                    {user.role}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500 uppercase font-semibold">Statut</span>
                  <span className={user.status === 'ACTIVE' ? 'text-emerald-400' : 'text-red-400'}>{user.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Création (ID 1.3) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-400" /> Ajouter un Utilisateur
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Nom complet</label>
                <input required type="text" value={newUser.fullName} onChange={e => setNewUser({...newUser, fullName: e.target.value})} className="w-full bg-[#1e293b] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-indigo-500 focus:outline-none" placeholder="Ex: Jean Dupont" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Email professionnel</label>
                <input required type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full bg-[#1e293b] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-indigo-500 focus:outline-none" placeholder="jean.dupont@telecom.com" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Rôle</label>
                  <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} className="w-full bg-[#1e293b] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-indigo-500 focus:outline-none">
                    <option value="OPERATEUR">Opérateur</option>
                    <option value="ADMIN">Administrateur</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Département</label>
                  <select value={newUser.department} onChange={e => setNewUser({...newUser, department: e.target.value})} className="w-full bg-[#1e293b] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-indigo-500 focus:outline-none">
                    <option value="Marché GSM">Marché GSM</option>
                    <option value="Marché ADSL">Marché ADSL</option>
                    <option value="Supervision Sys">Supervision Sys</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 mt-8 border-t border-white/10">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-sm font-medium text-gray-400 hover:text-white transition-colors">Annuler</button>
                <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg shadow-lg flex items-center gap-2">
                  <Check className="w-4 h-4" /> Confirmer la création
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
