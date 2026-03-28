import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AlertTriangle, Wifi, Eye, EyeOff, Loader2, Lock, Mail, Shield, Info } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('login');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState(''); // Pour afficher le message "Email envoyé"
  const [load, setLoad] = useState(false);
  const canvasRef = useRef(null);
  const { login, verifyTwoFactor } = useAuth();
  const navigate = useNavigate();

  // Canvas Animation
  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d');
    let id, pts = [];
    const rsz = () => { c.width = innerWidth; c.height = innerHeight; };
    rsz(); addEventListener('resize', rsz);
    for (let i = 0; i < 60; i++) pts.push({
      x: Math.random()*c.width, y: Math.random()*c.height,
      vx: (Math.random()-0.5)*1.5, vy: (Math.random()-0.5)*1.5, r: Math.random()*3+2
    });
    const anim = () => {
      ctx.clearRect(0,0,c.width,c.height);
      pts.forEach((p,i)=>{
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>c.width)p.vx*=-1;
        if(p.y<0||p.y>c.height)p.vy*=-1;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0, Math.PI * 2);
        ctx.fillStyle='rgba(59,130,246,0.6)'; ctx.fill();
        for(let j=i+1;j<pts.length;j++){
          const dx=pts[j].x-p.x, dy=pts[j].y-p.y, d=Math.hypot(dx,dy);
          if(d<150){ ctx.beginPath(); ctx.strokeStyle=`rgba(59,130,246,${0.4*(1-d/150)})`; ctx.moveTo(p.x,p.y); ctx.lineTo(pts[j].x,pts[j].y); ctx.stroke();}
        }
      });
      id=requestAnimationFrame(anim);
    };
    anim();
    return ()=>{ removeEventListener('resize', rsz); cancelAnimationFrame(id); };
  }, []);

  const submit = async (e) => {
    e.preventDefault(); 
    setErr(''); 
    setInfo('');
    setLoad(true);
    
    if (step === 'login') {
      const res = await login(email, pass);
      if (res?.requiresTwoFactor) {
        setStep('2fa');
        setInfo('Un code OTP à 6 chiffres a été envoyé à votre adresse email.');
        // Uniquement pour le développement/Mock : afficher une alerte avec le code
        setTimeout(() => alert(`[MOCK EMAIL SERVER] Votre code est : ${res.simulatedOtp}\n\nCe message est affiché car l'API Backend n'est pas encore connectée.`), 500);
        setLoad(false);
        return;
      }
      if (res?.success) { setTimeout(()=>navigate('/dashboard'), 800); return; }
      setErr(res?.error || 'Erreur d\'identification');
      setLoad(false);
    } else {
      const res = await verifyTwoFactor(email, code);
      if (res?.success) { setTimeout(()=>navigate('/dashboard'), 800); return; }
      setErr(res?.error || 'Erreur de code'); 
      setCode(''); 
      setLoad(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-900">
      {/* Background Video */}
      <div className="absolute inset-0">
        <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover">
          <source src="https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-futuristic-devices-99784-large.mp4" type="video/mp4"/>
        </video>
        <div className="absolute inset-0 bg-slate-900/85"/>
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 via-slate-900/60 to-cyan-900/30"/>
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10"/>
      
      {/* Card */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20 hover:scale-[1.01] transition-all duration-500">
          
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full blur-xl animate-pulse"/>
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center shadow-2xl">
                <Wifi className="w-10 h-10 text-white"/>
              </div>
            </div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400">NetFlow</h1>
            <p className="text-gray-300 text-sm mt-2">Supervision des Opérations</p>
          </div>

          {step === '2fa' && (
            <div className="mb-4 flex flex-col items-center justify-center gap-2">
              <div className="flex items-center gap-2 text-cyan-400 font-semibold mb-2">
                <Shield className="w-5 h-5"/> Authentification 2FA
              </div>
              {info && (
                <div className="p-3 bg-blue-500/20 border border-blue-500/50 rounded-lg flex items-start gap-2 text-blue-200 text-xs text-center leading-relaxed">
                  <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  {info}
                </div>
              )}
            </div>
          )}
          
          {err && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-300 text-sm">
              <AlertTriangle className="w-5 h-5"/> {err}
            </div>
          )}

          <form onSubmit={submit} className="space-y-5">
            {step === 'login' ? (
              <>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                  <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="votre.email@telecom.com" className="w-full bg-white/5 border border-white/20 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" required/>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
                  <input type={show?'text':'password'} value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••••••" className="w-full bg-white/5 border border-white/20 rounded-xl pl-12 pr-12 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500" required/>
                  <button type="button" onClick={()=>setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">{show?<EyeOff className="w-5 h-5"/>:<Eye className="w-5 h-5"/>}</button>
                </div>
                <button type="submit" disabled={load} className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-xl font-semibold shadow-lg flex items-center justify-center gap-2">{load?<><Loader2 className="w-5 h-5 animate-spin"/> Connexion...</>:'Se connecter'}</button>
              </>
            ) : (
              <>
                <div className="space-y-4">
                  <input type="text" inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="000000" autoFocus className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-4 text-white text-center tracking-[1em] text-xl font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500 shadow-inner" required/>
                  <div className="flex gap-2">
                    <button type="submit" disabled={load||code.length!==6} className="flex-1 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2">{load?<><Loader2 className="w-5 h-5 animate-spin"/> Vérification...</>:'Valider le code'}</button>
                    <button type="button" onClick={()=>{setStep('login'); setCode(''); setErr(''); setInfo('');}} disabled={load} className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/20 text-gray-300 rounded-xl">←</button>
                  </div>
                </div>
              </>
            )}
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 text-center text-xs text-gray-400">© 2026 NetFlow - Network Operations Center</div>
        </div>
      </div>

    </div>
  );
};

export default Login;
