
import { useState } from 'react';
import { Shield, Copy, Check } from 'lucide-react';

const Setup2FA = () => {
  const [copied, setCopied] = useState(false);
  const secret = 'JBSWY3DPEHPK3PXP';
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=otpauth://totp/NetFlow:user?secret=${secret}&issuer=NetFlow`;

  return (
    <div className="max-w-md mx-auto p-6 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 text-center">
      <Shield className="w-12 h-12 text-cyan-400 mx-auto mb-3"/>
      <h2 className="text-xl font-bold text-white mb-2">Activer 2FA</h2>
      <img src={qr} alt="QR" className="w-40 h-40 mx-auto rounded-xl border-2 border-white/20 mb-4"/>
      <div className="flex items-center justify-center gap-2 text-xs text-gray-300">
        <code className="bg-white/5 px-2 py-1 rounded">{secret}</code>
        <button onClick={()=>{navigator.clipboard.writeText(secret);setCopied(true);setTimeout(()=>setCopied(false),1500);}} className="text-cyan-400 hover:text-cyan-300">
          {copied ? <Check className="w-3 h-3"/> : <Copy className="w-3 h-3"/>}
        </button>
      </div>
      <p className="text-xs text-gray-500 mt-3">Scan with Google Authenticator / Authy</p>
    </div>
  );
};

export default Setup2FA;