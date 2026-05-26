
import { useState } from 'react';
import { Shield, Copy, Check } from 'lucide-react';

const Setup2FA = () => {
  const [copied, setCopied] = useState(false);
  const secret = 'JBSWY3DPEHPK3PXP';
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=otpauth://totp/NetPulse:user?secret=${secret}&issuer=NetPulse`;

  return (
    <div className="max-w-md mx-auto p-8 bg-white dark:bg-white/10 backdrop-blur-xl rounded-[2rem] border border-black/5 dark:border-white/20 text-center shadow-2xl">
      <Shield className="w-14 h-14 text-blue-600 dark:text-cyan-400 mx-auto mb-4"/>
      <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tighter">Activer 2FA</h2>
      <img src={qr} alt="QR" className="w-44 h-44 mx-auto rounded-2xl border-4 border-black/5 dark:border-white/20 mb-6 shadow-xl"/>
      <div className="flex items-center justify-center gap-3 text-xs text-slate-500 dark:text-gray-300">
        <code className="bg-black/5 dark:bg-white/5 px-3 py-1.5 rounded-lg font-black tracking-widest">{secret}</code>
        <button onClick={()=>{navigator.clipboard.writeText(secret);setCopied(true);setTimeout(()=>setCopied(false),1500);}} className="text-blue-600 dark:text-cyan-400 hover:text-blue-500 dark:hover:text-cyan-300 transition-colors">
          {copied ? <Check className="w-4 h-4"/> : <Copy className="w-4 h-4"/>}
        </button>
      </div>
      <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-4 font-black uppercase tracking-widest">Scannez avec Google Authenticator / Authy</p>
    </div>
  );
};

export default Setup2FA;