import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import authService from '../services/authService';
import { Lock, Loader2, CheckCircle2, ShieldCheck, Wifi } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [load, setLoad] = useState(false);
    const [done, setDone] = useState(false);
    const [err, setErr] = useState('');
    const canvasRef = useRef(null);
    const navigate = useNavigate();
    const { theme } = useTheme();

    useEffect(() => {
        if (!token) {
            setErr("Lien invalide ou manquant.");
        }
        
        const c = canvasRef.current; if (!c) return;
        const ctx = c.getContext('2d');
        let id, pts = [];
        const rsz = () => { c.width = innerWidth; c.height = innerHeight; };
        rsz(); addEventListener('resize', rsz);
        for (let i = 0; i < 40; i++) pts.push({
            x: Math.random() * c.width, y: Math.random() * c.height,
            vx: (Math.random() - 0.5) * 1, vy: (Math.random() - 0.5) * 1, r: Math.random() * 2 + 1
        });
        const anim = () => {
            ctx.clearRect(0, 0, c.width, c.height);
            pts.forEach((p, i) => {
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > c.width) p.vx *= -1;
                if (p.y < 0 || p.y > c.height) p.vy *= -1;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = theme === 'dark' ? 'rgba(59,130,246,0.3)' : 'rgba(37,99,235,0.2)'; ctx.fill();
                for (let j = i + 1; j < pts.length; j++) {
                    const dx = pts[j].x - p.x, dy = pts[j].y - p.y, d = Math.hypot(dx, dy);
                    if (d < 150) { ctx.beginPath(); ctx.strokeStyle = theme === 'dark' ? `rgba(59,130,246,${0.2 * (1 - d / 150)})` : `rgba(37,99,235,${0.1 * (1 - d / 150)})`; ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
                }
            });
            id = requestAnimationFrame(anim);
        };
        anim();
        return () => { removeEventListener('resize', rsz); cancelAnimationFrame(id); };
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirm) {
            setErr("Les mots de passe ne correspondent pas.");
            return;
        }
        if (password.length < 6) {
            setErr("Le mot de passe doit faire au moins 6 caractères.");
            return;
        }

        setErr('');
        setLoad(true);
        try {
            await authService.resetPassword(token, password);
            setDone(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (error) {
            setErr("Le lien est invalide ou a déjà été utilisé.");
        } finally {
            setLoad(false);
        }
    };

    return (
        <div className="min-h-screen relative overflow-hidden bg-slate-50 dark:bg-slate-900 font-sans">
            {/* Background Video Layer */}
            <div className="absolute inset-0 z-0">
                <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover">
                    <source src="https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-futuristic-devices-99784-large.mp4" type="video/mp4" />
                </video>
                <div className={`absolute inset-0 backdrop-blur-[2px] ${theme === 'dark' ? 'bg-slate-900/85' : 'bg-white/80'}`} />
            </div>

            <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10 opacity-50" />

            <div className="relative z-20 min-h-screen flex items-center justify-center p-4">
                <div className="w-full max-w-md bg-white/70 dark:bg-white/10 backdrop-blur-2xl rounded-[40px] p-10 shadow-2xl border border-black/5 dark:border-white/20">
                    
                    <div className="text-center mb-8">
                        <div className="relative w-16 h-16 mx-auto mb-4">
                            <div className="absolute inset-0 bg-cyan-500 rounded-full blur-2xl opacity-40" />
                            <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-cyan-600 to-blue-500 flex items-center justify-center shadow-xl">
                                <ShieldCheck className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tighter">Nouveau mot de passe</h2>
                        <p className="text-slate-500 dark:text-gray-400 text-[10px] font-black uppercase tracking-widest">Sécurisez votre compte avec un nouveau secret.</p>
                    </div>

                    {!done ? (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {err && <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-200 text-sm">{err}</div>}
                            
                            <div className="relative group">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-cyan-400 transition-colors" />
                                <input 
                                    type="password" 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Nouveau mot de passe"
                                    className="w-full bg-black/5 dark:bg-slate-900/40 border border-black/5 dark:border-white/10 rounded-2xl pl-14 pr-5 py-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                                    required
                                />
                            </div>

                            <div className="relative group">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-cyan-400 transition-colors" />
                                <input 
                                    type="password" 
                                    value={confirm}
                                    onChange={(e) => setConfirm(e.target.value)}
                                    placeholder="Confirmer le mot de passe"
                                    className="w-full bg-black/5 dark:bg-slate-900/40 border border-black/5 dark:border-white/10 rounded-2xl pl-14 pr-5 py-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                                    required
                                />
                            </div>

                            <button 
                                type="submit" 
                                disabled={load || !token}
                                className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-2xl font-bold shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all mt-4"
                            >
                                {load ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Mettre à jour'}
                            </button>
                        </form>
                    ) : (
                        <div className="text-center py-8 space-y-4">
                            <CheckCircle2 className="w-16 h-16 text-emerald-500 dark:text-cyan-400 mx-auto animate-pulse" />
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">C'est fait !</h3>
                            <p className="text-slate-500 dark:text-gray-400 text-[10px] font-black uppercase tracking-widest leading-relaxed">
                                Votre mot de passe a été réinitialisé. Redirection vers la page de connexion...
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
