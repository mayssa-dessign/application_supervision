import { useState, useEffect } from 'react';
import { Users as UsersIcon, Search, UserPlus, MoreVertical, Shield, Mail, X, Check, Power, Loader2, Edit2 } from 'lucide-react';
import { usersService } from '../services/usersService';
import authService from '../services/authService';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null);

  // States pour la création
  const [newUser, setNewUser] = useState({ username: '', email: '', role: 'ROLE_USER' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await usersService.getAll();
      setUsers(data);
    } catch (err) {
      console.error("Erreur chargement utilisateurs:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(u =>
    (u.username || '').toLowerCase().includes(search.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        username: newUser.username,
        email: newUser.email,
        roles: [newUser.role]
      };

      if (isEditing) {
        await usersService.update(editingUserId, payload);
      } else {
        await usersService.create(payload);
      }

      closeModal();
      fetchUsers(); // Rafraîchir la liste
    } catch (err) {
      console.error(err);
      alert("Erreur: " + (err.response?.data?.message || err.message || "Erreur lors de l'action sur l'utilisateur."));
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (user) => {
    setIsEditing(true);
    setEditingUserId(user.id);
    setNewUser({
      username: user.username,
      email: user.email,
      role: user.roles.includes('ROLE_ADMIN') ? 'ROLE_ADMIN' : 'ROLE_USER'
    });
    setShowModal(true);
    setActiveDropdown(null);
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setEditingUserId(null);
    setNewUser({ username: '', email: '', role: 'ROLE_USER' });
  };

  const handleToggleStatus = async (userId) => {
    try {
      await usersService.toggleStatus(userId);
      fetchUsers();
      setActiveDropdown(null);
    } catch (err) {
      console.error("Erreur status:", err);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) {
      try {
        await usersService.delete(userId);
        fetchUsers();
        setActiveDropdown(null);
      } catch (err) {
        console.error("Erreur suppression:", err);
      }
    }
  };

  const handleSendResetLink = async (email) => {
    if (window.confirm(`Envoyer un lien de réinitialisation à ${email} ?`)) {
      try {
        await authService.forgotPassword(email);
        alert("Lien de réinitialisation envoyé avec succès !");
        setActiveDropdown(null);
      } catch (err) {
        console.error("Erreur envoi reset:", err);
        alert("Erreur lors de l'envoi du mail.");
      }
    }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6 h-full flex flex-col animate-fade-in p-2">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3 uppercase tracking-tighter">
          <UsersIcon className="w-8 h-8 text-blue-600 dark:text-blue-500" />
          <span className="text-gradient">Gestion des Équipes</span>
        </h1>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black uppercase tracking-widest text-xs rounded-xl flex items-center gap-2 shadow-xl shadow-blue-600/20 transition-all transform hover:scale-105 active:scale-95"
        >
          <UserPlus className="w-4 h-4" /> Nouvel Accès
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-[2rem] p-6 flex-1 flex flex-col min-h-0 shadow-2xl backdrop-blur-md">

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Rechercher un collaborateur..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-all placeholder-slate-500"
            />
          </div>
        </div>

        {/* Users Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto pb-64 pr-2 custom-scrollbar">
          {filteredUsers.map((user) => (
            <div key={user.id} className="group relative bg-white dark:bg-slate-900 border border-black/5 dark:border-white/5 hover:border-blue-500/30 rounded-2xl p-6 transition-all hover:translate-y-[-4px] shadow-2xl">
              <div className={`absolute top-0 left-0 w-full h-1 ${user.status === 'ACTIVE' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' : 'bg-red-500'} rounded-t-2xl`}></div>

              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-black text-xl shadow-xl group-hover:rotate-6 transition-transform">
                  {(user.username || '?').charAt(0).toUpperCase()}
                </div>
                <div className="relative">
                  <button
                    onClick={() => setActiveDropdown(activeDropdown === user.id ? null : user.id)}
                    className="text-slate-500 hover:text-slate-900 dark:hover:text-white p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>

                  {activeDropdown === user.id && (
                    <div className="absolute top-12 right-0 bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] py-2 w-56 z-20 backdrop-blur-xl">
                      <button
                        onClick={() => openEditModal(user)}
                        className="w-full text-left px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-3"
                      >
                        <Edit2 className="w-4 h-4" />
                        Modifier
                      </button>
                      <button
                        onClick={() => handleToggleStatus(user.id)}
                        className="w-full text-left px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-3"
                      >
                        <Power className="w-4 h-4" />
                        {user.status === 'ACTIVE' ? 'Désactiver' : 'Activer'}
                      </button>
                      <button
                        onClick={() => handleSendResetLink(user.email)}
                        className="w-full text-left px-4 py-2 text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 flex items-center gap-3"
                      >
                        <Mail className="w-4 h-4" /> Reset Password
                      </button>
                      <div className="h-[1px] bg-black/5 dark:bg-white/5 my-1"></div>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="w-full text-left px-4 py-2 text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-500/10 flex items-center gap-3"
                      >
                        <X className="w-4 h-4" /> Supprimer
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1 mb-6">
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{user.username}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-600 dark:text-blue-500/60" /> {user.email}
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-black/5 dark:border-white/5">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-slate-500 font-black uppercase tracking-widest">Rôle</span>
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${user.roles.includes('ROLE_ADMIN') ? 'bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/30' : 'bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30'}`}>
                    {user.roles.includes('ROLE_ADMIN') ? 'ADMIN' : 'OPÉRATEUR'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Création */}
      {showModal && (
        <div className="fixed inset-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 rounded-[2.5rem] w-full max-w-lg shadow-[0_30px_100px_rgba(0,0,0,0.1)] dark:shadow-[0_30px_100px_rgba(0,0,0,0.5)] p-8 animate-float-in">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">
                {isEditing ? 'Modifier Accès' : 'Nouvel Accès Équipe'}
              </h2>
              <button onClick={closeModal} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
                <X className="w-8 h-8" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Identifiant (Username)</label>
                  <input required type="text" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:border-blue-500/50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-500" placeholder="Ex: mali" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Email Professionnel</label>
                <input required type="email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:border-blue-500/50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-500" placeholder="exemple@telecom.tn" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Rôle Système</label>
                  <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })} className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:border-blue-500/50 focus:outline-none transition-all appearance-none cursor-pointer">
                    <option value="ROLE_USER" className="bg-white dark:bg-slate-900">Opérateur</option>
                    <option value="ROLE_ADMIN" className="bg-white dark:bg-slate-900">Administrateur</option>
                  </select>
                </div>
              </div>

              <div className="pt-6 flex justify-end gap-4 border-t border-black/5 dark:border-white/5">
                <button type="button" onClick={closeModal} className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">Annuler</button>
                <button
                  disabled={submitting}
                  type="submit"
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-xl shadow-blue-600/20 flex items-center gap-2 transition-all transform active:scale-95"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  {isEditing ? 'Enregistrer' : "Créer l'accès"}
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
