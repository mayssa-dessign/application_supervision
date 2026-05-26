import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Cpu } from 'lucide-react';

const AI = () => {
  const [messages, setMessages] = useState([
    { id: 1, role: 'assistant', content: '👋 Bonjour ! Je suis votre assistant IA spécialisé en supervision réseau. Comment puis-je vous aider ? (ex: "Pourquoi les activations GSM échouent ?")' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8086/api/v1/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userMsg, userId: "admin" })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Erreur API IA');
      }
      
      const data = await response.json();
      
      setMessages(prev => [
        ...prev, 
        { 
          id: data.responseId, 
          role: 'assistant', 
          content: data.answerContent,
          metadata: {
            score: data.confidenceScore,
            services: data.relatedServices
          }
        }
      ]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        role: 'assistant', 
        content: `❌ Erreur : ${error.message}. Vérifie les logs de 'python main.py' et ta configuration OpenAI.` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col p-2">
      <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-tighter">
        <BotIcon /> Assistant Intelligent (RCA)
      </h1>
      
      <div className="bg-white dark:bg-slate-900/50 border border-black/5 dark:border-white/10 rounded-[2rem] p-6 flex-1 flex flex-col min-h-[500px] shadow-2xl backdrop-blur-md">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-4 shadow-xl ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-sm shadow-blue-500/20' 
                  : 'bg-black/5 dark:bg-white/5 text-slate-800 dark:text-slate-100 border border-black/5 dark:border-white/10 rounded-tl-sm'
              }`}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest">
                    <Cpu className="w-4 h-4" /> AI Analysis
                  </div>
                )}
                <p className="whitespace-pre-wrap leading-relaxed text-sm">{msg.content}</p>
                
                {/* Metadonnées backend si existantes */}
                {msg.metadata && (
                  <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/10 flex flex-wrap gap-2 text-[10px]">
                    <span className="bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-md font-black border border-blue-500/20 dark:border-blue-500/30 uppercase">Confiance: {(msg.metadata.score * 100).toFixed(1)}%</span>
                    {msg.metadata.services?.map(s => (
                      <span key={s} className="bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-md font-black border border-emerald-500/20 dark:border-emerald-500/30 uppercase">{s}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-slate-500 dark:text-slate-400 rounded-2xl rounded-tl-sm p-4 flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600 dark:text-blue-500" />
                <span className="text-[10px] font-black uppercase tracking-widest">L'Agent IA analyse les logs...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex gap-3">
          <input 
            type="text" 
            value={input} 
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSend()}
            disabled={isLoading}
            placeholder="Interrogez les logs et les métriques métier en langage naturel..."
            className="flex-1 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl px-5 py-4 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all disabled:opacity-50" 
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl transition-all shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-bold uppercase tracking-wider text-xs"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Envoyer</span>
          </button>
        </div>
      </div>
    </div>

  );
};

const BotIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400">
    <path d="M12 8V4H8"></path><rect width="16" height="12" x="4" y="8" rx="2"></rect><path d="M2 14h2"></path><path d="M20 14h2"></path><path d="M15 13v2"></path><path d="M9 13v2"></path>
  </svg>
);

export default AI;