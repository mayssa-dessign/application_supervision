import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, BellRing, Activity, Server, AlertTriangle, Shield, Lock, Loader2, CheckCircle2, Trash2, Plus, User as UserIcon, Mail, Building } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import authService from '../services/authService';
import ruleService from '../services/ruleService';

const Settings = () => {
    const { user } = useAuth();
    const isAdmin = user?.roles?.includes('ROLE_ADMIN');
    const [activeTab, setActiveTab] = useState(isAdmin ? 'alerts' : 'profile');

    // States pour les règles
    const [rules, setRules] = useState([]);
    const [loadingRules, setLoadingRules] = useState(false);
    const [saving, setSaving] = useState(false);
    // States pour le profil
    const [profile, setProfile] = useState({ fullName: '', email: '', department: '' });
    const [loadingProfile, setLoadingProfile] = useState(false);

    // States pour le changement de mot de passe
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [submitting, setSubmitting] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });

    // Charger les règles au démarrage
    useEffect(() => {
        if (isAdmin && activeTab === 'alerts') {
            loadRules();
        }
    }, [activeTab, isAdmin]);

    const loadRules = async () => {
        setLoadingRules(true);
        try {
            const data = await ruleService.getRules();
            setRules(data);
        } catch (err) {
            console.error('Erreur chargement règles:', err);
            setMsg({ type: 'error', text: 'Impossible de charger les règles d\'alerte.' });
            setTimeout(() => setMsg({ type: '', text: '' }), 4000);
        } finally {
            setLoadingRules(false);
        }
    };

    const handleThresholdChange = (id, value) => {
        setRules(rules.map(r => r.id === id ? { ...r, threshold: value } : r));
    };

    const handleNameChange = (id, value) => {
        setRules(rules.map((r, idx) => (r.id === id || (!r.id && idx === id)) ? { ...r, name: value } : r));
    };

    const handleTypeChange = (id, value) => {
        const unit = value === 'LATENCY' ? 'ms' : (value === 'TRAFFIC' ? 'req/s' : 'erreurs');
        setRules(rules.map((r, idx) => (r.id === id || (!r.id && idx === id)) ? { ...r, type: value, unit } : r));
    };

    const handleToggleNotify = (id) => {
        setRules(rules.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
    };

    const handleSaveRules = async () => {
        setSaving(true);
        setMsg({ type: '', text: '' });
        try {
            // Sauvegarder chaque règle modifiée
            await Promise.all(rules.map(rule => ruleService.saveRule(rule)));
            setMsg({ type: 'success', text: 'Toutes les règles ont été enregistrées avec succès !' });
            setTimeout(() => setMsg({ type: '', text: '' }), 3000);
        } catch (err) {
            setMsg({ type: 'error', text: 'Erreur lors de la sauvegarde des règles.' });
        } finally {
            setSaving(false);
        }
    };

    const handleAddRule = () => {
        const newRule = {
            name: "Nouvelle Règle",
            type: "CUSTOM",
            threshold: 10,
            unit: "ms",
            enabled: true
        };
        setRules([...rules, newRule]);
    };

    const handleDeleteRule = async (id) => {
        if (!id) { // Cas d'une règle pas encore en base
            setRules(rules.filter((_, idx) => idx !== rules.length - 1));
            return;
        }
        try {
            await ruleService.deleteRule(id);
            setRules(rules.filter(r => r.id !== id));
        } catch (err) {
            setMsg({ type: 'error', text: 'Erreur lors de la suppression.' });
        }
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setMsg({ type: '', text: '' });

        try {
            // Changer le mot de passe
            if (passwords.current || passwords.new) {
                if (passwords.new !== passwords.confirm) {
                    throw new Error('Les nouveaux mots de passe ne correspondent pas.');
                }
                if (!passwords.current) {
                    throw new Error('Veuillez saisir votre mot de passe actuel.');
                }
                await authService.changePassword(user.username, passwords.current, passwords.new);
            }

            setMsg({ type: 'success', text: 'Profil mis à jour avec succès !' });
            setPasswords({ current: '', new: '', confirm: '' }); // Reset password fields
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || err.message || 'Erreur lors de la mise à jour.' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-4 max-w-5xl mx-auto h-full flex flex-col animate-fade-in py-2 p-2">

            {/* Header & Tabs */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900/50 p-4 rounded-2xl border border-black/5 dark:border-white/10 shadow-xl backdrop-blur-md">
                <div>
                    <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-4 uppercase tracking-tighter">
                        <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20">
                            <SettingsIcon className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                        </div>
                        Paramètres <span className="text-gradient">Système</span>
                    </h1>
                    <div className="flex gap-2 mt-2">
                        {isAdmin && (
                            <button
                                onClick={() => setActiveTab('alerts')}
                                className={`px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${activeTab === 'alerts' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5'}`}
                            >
                                Règles
                            </button>
                        )}
                        <button
                            onClick={() => setActiveTab('profile')}
                            className={`px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${activeTab === 'profile' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300 hover:bg-black/5 dark:hover:bg-white/5'}`}
                        >
                            Profil
                        </button>
                    </div>
                </div>
                {activeTab === 'alerts' && isAdmin && (
                    <button
                        onClick={handleSaveRules}
                        disabled={saving}
                        className="px-6 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black uppercase tracking-[0.2em] text-[10px] rounded-xl flex items-center gap-3 shadow-xl shadow-emerald-600/20 transition-all active:scale-95 disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                        Enregistrer
                    </button>
                )}
            </div>

            {msg.text && (
                <div className={`mx-auto w-full max-w-4xl p-4 rounded-2xl flex items-center gap-4 text-[10px] font-black uppercase tracking-widest animate-float-in backdrop-blur-md ${msg.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
                    {msg.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                    {msg.text}
                </div>
            )}

            <div className="bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-3xl p-6 shadow-2xl flex-1 overflow-y-auto custom-scrollbar backdrop-blur-md">

                {activeTab === 'alerts' ? (
                    <div className="space-y-10 animate-fade-in-up">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 flex items-center gap-3 tracking-tighter uppercase">
                                    <BellRing className="w-6 h-6 text-amber-500" /> Seuils d'Alerting
                                </h2>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Définissez les limites critiques du système.</p>
                            </div>
                        </div>

                        {loadingRules ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-4">
                                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                                <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Chargement...</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6">
                                {rules.map((rule) => (
                                    <div key={rule.id || Math.random()} className="group relative overflow-hidden bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-black/5 dark:border-white/5 hover:border-blue-500/30 rounded-3xl p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8 transition-all duration-500 shadow-xl">
                                        <div className="flex items-center gap-6">
                                            <div className="w-14 h-14 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                                                {rule.type === 'taux_echec' || rule.type === 'SEUIL_ECHECS' ? <Activity className="w-7 h-7" /> : <Server className="w-7 h-7" />}
                                            </div>
                                            <div>
                                                <input
                                                    type="text"
                                                    value={rule.name}
                                                    onChange={(e) => handleNameChange(rule.id || rules.indexOf(rule), e.target.value)}
                                                    className="bg-transparent border-b border-transparent hover:border-blue-500 focus:border-blue-500 focus:outline-none text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight transition-all"
                                                />
                                                <div className="flex items-center gap-4 mt-2">
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 px-3 py-1 rounded-full">ID: {rule.id || 'NOUVEAU'}</span>
                                                    <select
                                                        value={rule.type}
                                                        onChange={(e) => handleTypeChange(rule.id || rules.indexOf(rule), e.target.value)}
                                                        className="text-[10px] font-black text-blue-400/70 border border-blue-500/20 bg-blue-500/10 px-3 py-1 rounded-full uppercase italic tracking-widest bg-transparent focus:outline-none cursor-pointer"
                                                    >
                                                        <option value="LATENCY">LATENCY</option>
                                                        <option value="ERROR_COUNT">ERROR_COUNT</option>
                                                        <option value="TRAFFIC">TRAFFIC</option>
                                                        <option value="CUSTOM">CUSTOM</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-6">
                                            <div className="flex items-center gap-4 bg-black/5 dark:bg-white/5 p-4 rounded-2xl border border-black/5 dark:border-white/10 shadow-xl">
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Seuil</span>
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="number"
                                                        value={rule.threshold}
                                                        onChange={(e) => handleThresholdChange(rule.id, e.target.value)}
                                                        className="w-24 bg-white dark:bg-slate-950/50 border border-black/5 dark:border-white/10 rounded-xl px-4 py-2 text-slate-900 dark:text-white font-black text-center focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-lg"
                                                    />
                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{rule.unit}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-8 px-6 py-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 shadow-xl">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-4 cursor-pointer group/toggle">
                                                    <div className="relative">
                                                        <input
                                                            type="checkbox"
                                                            checked={rule.enabled}
                                                            onChange={() => handleToggleNotify(rule.id)}
                                                            className="sr-only peer"
                                                        />
                                                        <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                                                    </div>
                                                    Alertes
                                                </label>
                                                <button
                                                    onClick={() => handleDeleteRule(rule.id)}
                                                    className="p-3 text-red-500/40 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <button
                                    onClick={handleAddRule}
                                    className="w-full py-8 border-2 border-dashed border-black/5 dark:border-white/10 hover:border-blue-500/40 hover:bg-blue-500/5 rounded-[2rem] text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 font-black transition-all flex items-center justify-center gap-4 uppercase tracking-[0.3em] text-[10px]"
                                >
                                    <Plus className="w-6 h-6" /> Nouveau paramètre
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="max-w-4xl mx-auto animate-fade-in-up space-y-4">
                        <div className="flex items-center gap-4 pb-4 border-b border-black/5 dark:border-white/5">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center shadow-xl">
                                <Shield className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tighter uppercase">Sécurité du Compte</h2>
                            </div>
                        </div>

                        <form onSubmit={handleSaveProfile} className="space-y-4">
                            {/* Section Sécurité */}
                            <div>
                                <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                                    <Lock className="w-4 h-4" /> Changer le mot de passe
                                </h3>
                                <div className="space-y-6">
                                    <div className="relative group">
                                        <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-600 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-500 transition-colors" />
                                        <input
                                            type="password"
                                            value={passwords.current}
                                            onChange={e => setPasswords({ ...passwords, current: e.target.value })}
                                            className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl pl-16 pr-6 py-4 text-slate-900 dark:text-white font-black focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-700"
                                            placeholder="Mot de passe actuel"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="relative group">
                                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-600 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-500 transition-colors" />
                                            <input
                                                type="password"
                                                value={passwords.new}
                                                onChange={e => setPasswords({ ...passwords, new: e.target.value })}
                                                className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl pl-16 pr-6 py-4 text-slate-900 dark:text-white font-black focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-700"
                                                placeholder="Nouveau mot de passe"
                                            />
                                        </div>
                                        <div className="relative group">
                                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-600 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-500 transition-colors" />
                                            <input
                                                type="password"
                                                value={passwords.confirm}
                                                onChange={e => setPasswords({ ...passwords, confirm: e.target.value })}
                                                className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl pl-16 pr-6 py-4 text-slate-900 dark:text-white font-black focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-700"
                                                placeholder="Confirmer le nouveau mot de passe"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white rounded-2xl font-black shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-4 transition-all transform active:scale-95 uppercase tracking-[0.3em] text-[10px] disabled:opacity-50"
                            >
                                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                Mettre à jour mon profil
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Settings;
