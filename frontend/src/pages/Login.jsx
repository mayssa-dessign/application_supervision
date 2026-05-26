import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { AlertTriangle, Wifi, Eye, EyeOff, Loader2, Lock, Mail, Shield, Info, Sun, Moon } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('login');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [load, setLoad] = useState(false);
  const canvasRef = useRef(null);
  const { login, verifyTwoFactor } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Canvas Animation (Overlayed on video for extra depth)
  useEffect(() => {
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
        ctx.fillStyle = theme === 'dark' ? 'rgba(59,130,246,0.3)' : 'rgba(59,130,246,0.5)'; ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[j].x - p.x, dy = pts[j].y - p.y, d = Math.hypot(dx, dy);
          if (d < 150) { ctx.beginPath(); ctx.strokeStyle = theme === 'dark' ? `rgba(59,130,246,${0.2 * (1 - d / 150)})` : `rgba(59,130,246,${0.4 * (1 - d / 150)})`; ctx.moveTo(p.x, p.y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
        }
      });
      id = requestAnimationFrame(anim);
    };
    anim();
    return () => { removeEventListener('resize', rsz); cancelAnimationFrame(id); };
  }, [theme]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setInfo('');
    setLoad(true);

    if (step === 'login') {
      const res = await login(email, pass);

      if (res?.requires2fa) {
        setStep('2fa');
        setInfo(res.message);
        setLoad(false);
      } else if (res?.success) {
        // Au cas où le 2FA serait désactivé
        navigate('/dashboard');
      } else {
        setErr(res?.error || 'Identifiants incorrects ou serveur indisponible');
        setLoad(false);
      }
    } else {
      const res = await verifyTwoFactor(email, code);
      if (res?.success) {
        navigate('/dashboard');
      } else {
        setErr(res?.error || 'Code de sécurité invalide');
        setCode('');
        setLoad(false);
      }
    }
  };

  return (
    <div className={`min-h-screen relative overflow-hidden font-sans transition-colors duration-500 ${theme === 'dark' ? 'bg-[#0b1120]' : 'bg-slate-50'}`}>
      {/* Theme Toggle in Login */}
      <div className="absolute top-6 right-6 z-50">
        <button
          onClick={toggleTheme}
          className="p-3 bg-white/10 dark:bg-white/10 backdrop-blur-xl border border-black/5 dark:border-white/10 rounded-2xl text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-white transition-all shadow-xl"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
      {/* Background Video Layer */}
      <div className="absolute inset-0 z-0">
        {theme === 'dark' && (
          <>
            <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-60">
              <source src="https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-futuristic-devices-99784-large.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[4px]" />
          </>
        )}
        <div className={`absolute inset-0 ${theme === 'dark' ? 'bg-gradient-to-br from-blue-900/40 via-transparent to-cyan-900/40' : 'bg-gradient-to-br from-blue-50 via-white to-cyan-50'}`} />
      </div>

      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10 opacity-40" />

      <div className="relative z-20 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-[40px] p-10 shadow-[0_50px_100px_rgba(0,0,0,0.1)] dark:shadow-[0_50px_100px_rgba(0,0,0,0.5)] border border-black/5 dark:border-white/10 hover:scale-[1.01] transition-all duration-500">

          {/* Header Section */}
          <div className="text-center mb-10">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 bg-blue-500 rounded-full blur-2xl opacity-20 animate-pulse" />
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-2xl">
                <Wifi className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 dark:from-blue-400 dark:via-cyan-300 dark:to-blue-400 tracking-tighter mb-2 uppercase">NetPulse</h1>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-bold tracking-[0.3em] uppercase opacity-70">NOC Live Terminal</p>
          </div>

          {step === '2fa' && (
            <div className="mb-6 space-y-3">
              <div className="flex items-center justify-center gap-2 text-blue-400 font-black text-[10px] uppercase tracking-widest">
                <Shield className="w-4 h-4" /> Validation 2FA
              </div>
              {info && (
                <div className="p-3 bg-blue-500/10 dark:bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-start gap-2 text-blue-600 dark:text-blue-300 text-[10px] leading-relaxed font-medium uppercase tracking-widest">
                  <Info className="w-4 h-4 flex-shrink-0" />
                  {info}
                </div>
              )}
            </div>
          )}

          {err && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 text-xs font-bold uppercase tracking-widest animate-shake">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" /> {err}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 'login' ? (
              <>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="text"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="votre.email@telecom.tn"
                    className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl pl-14 pr-5 py-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all shadow-xl"
                    required
                  />
                </div>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type={show ? 'text' : 'password'}
                    value={pass}
                    onChange={e => setPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl pl-14 pr-14 py-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all shadow-xl"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-400"
                  >
                    {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={load}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  {load ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Se connecter'}
                </button>

                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => navigate('/forgot-password')}
                    className="text-slate-500 hover:text-blue-400 text-[10px] font-black uppercase tracking-widest transition-colors"
                  >
                    Accès perdu ?
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  autoFocus
                  className="w-full bg-black/5 dark:bg-slate-950 border border-black/5 dark:border-white/10 rounded-2xl px-4 py-5 text-blue-600 dark:text-blue-400 text-center tracking-[0.5em] text-2xl font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] transition-all"
                  required
                />
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={load || code.length !== 6}
                    className="flex-1 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-2 shadow-2xl shadow-cyan-500/20"
                  >
                    {load ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Valider'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setStep('login'); setCode(''); setErr(''); }}
                    className="px-5 py-4 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/5 dark:border-white/10 text-slate-500 dark:text-slate-400 rounded-2xl transition-all shadow-xl"
                  >
                    ←
                  </button>
                </div>
              </div>
            )}
          </form>

          <footer className="mt-10 pt-6 border-t border-white/5 text-center">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.1em]">
              © 2026 NetPulse - Network Operations Center
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default Login;
