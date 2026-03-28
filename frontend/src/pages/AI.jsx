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

  const fetchApiSimulation = async (userQuery) => {
    // FORMAT ATTENDU DU BACKEND (Spring Boot / Azure OpenAI)
    /*
      Requête UI -> Backend: POST /api/v1/ai/ask { "query": "Pourquoi...", "userId": "..." }
      Réponse Backend -> UI:
      {
        "responseId": "RES-9828",
        "timestamp": "2024-03-20T14:22:10.000Z",
        "answerContent": "D'après les logs récents d'infrastructure, les échecs proviennent majoritairement du micro-service 'Order-Service'.",
        "confidenceScore": 0.92,
        "isRootCauseAnalysis": true,
        "relatedServices": ["Order-Service", "Billing-Service"]
      }
    */

    return new Promise((resolve) => {
      setTimeout(() => {
        let mockResponse = "Je n'ai pas pu analyser cette requête avec mes données actuelles.";
        
        const lowerQuery = userQuery.toLowerCase();
        if (lowerQuery.includes('échec') || lowerQuery.includes('echou')) {
          mockResponse = "D'après mon analyse RCA (Root Cause Analysis), la hausse des échecs des commandes GSM aujourd'hui est due à un plantage du Billing-Service (DOWN depuis 10h40). La base MongoDB n'était temporairement plus accessible.";
        } else if (lowerQuery.includes('micro-service') || lowerQuery.includes('service')) {
          mockResponse = "Actuellement, 8 services sur 10 sont UP. Le 'Billing-Service' et le 'Provisioning-Service' présentent de fortes latences (CPU > 90%).";
        } else if (lowerQuery.includes('adsl')) {
          mockResponse = "Le marché ADSL présente un taux de succès solide de 95% cette semaine. Il n'y a pas d'anomalie réseau détectée sur les réactivations.";
        }

        resolve({
          responseId: `RES-${Math.floor(Math.random() * 10000)}`,
          timestamp: new Date().toISOString(),
          answerContent: mockResponse,
          confidenceScore: 0.88 + Math.random() * 0.1,
          isRootCauseAnalysis: true,
          relatedServices: ["Billing-Service", "Order-Service"]
        });
      }, 2000); // 2 secondes de délai simulé
    });
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', content: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetchApiSimulation(userMsg);
      setMessages(prev => [
        ...prev, 
        { 
          id: response.responseId, 
          role: 'assistant', 
          content: response.answerContent,
          metadata: {
            score: response.confidenceScore,
            services: response.relatedServices
          }
        }
      ]);
    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: 'Erreur réseau lors de la communication avec le backend IA.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2">
        <BotIcon /> Assistant Intelligent (RCA)
      </h1>
      
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 flex-1 flex flex-col min-h-[500px]">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-4 shadow-lg ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-sm' 
                  : 'bg-white/10 text-gray-200 border border-white/5 rounded-tl-sm'
              }`}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-2 text-blue-400 text-xs font-semibold uppercase tracking-wider">
                    <Cpu className="w-4 h-4" /> AI Analysis
                  </div>
                )}
                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                
                {/* Metadonnées backend si existantes */}
                {msg.metadata && (
                  <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-2 text-xs">
                    <span className="bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-md">Confiance: {(msg.metadata.score * 100).toFixed(1)}%</span>
                    {msg.metadata.services?.map(s => (
                      <span key={s} className="bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-md">{s}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/10 text-gray-400 rounded-2xl rounded-tl-sm p-4 flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                <span className="text-sm">L'Agent IA analyse les logs...</span>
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
            className="flex-1 bg-[#0f172a]/80 border border-white/20 rounded-xl px-5 py-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50" 
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl transition-all shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
          >
            <Send className="w-5 h-5" />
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