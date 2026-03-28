import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

// Mock database users
const USERS = [
  { email: 'admin@telecom.com', password: 'admin123', name: 'Admin', role: 'admin', twoFactor: true },
  { email: 'user@telecom.com', password: 'user123', name: 'User', role: 'user', twoFactor: true }
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('netflow_user')));
  const [loading, setLoading] = useState(true);
  
  // Store the active OTP code for the current login attempt (Simulation backend)
  const [activeOtp, setActiveOtp] = useState(null);

  useEffect(() => { setLoading(false); }, []);

  const login = async (email, password) => {
    await new Promise(r => setTimeout(r, 500)); // Fake delay
    const u = USERS.find(u => u.email === email && u.password === password);
    
    if (!u) return { success: false, error: 'Identifiants incorrects' };
    
    if (u.twoFactor) {
      // Génération aléatoire d'un OTP à 6 chiffres
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setActiveOtp({ email: u.email, code: generatedOtp });
      
      // LOGIQUE SIMULEE D'ENVOI D'EMAIL :
      console.log(`[SIMULATION EMAIL SERVER] -> Email envoyé à ${email}`);
      console.log(`[SIMULATION EMAIL SERVER] -> Sujet : Votre code de connexion NetFlow`);
      console.log(`[SIMULATION EMAIL SERVER] -> Contenu : Voici votre code OTP : ${generatedOtp}`);
      
      // On retourne le code uniquement pour l'afficher en alert/mock sur le frontend pour faciliter les tests du développeur.
      return { requiresTwoFactor: true, simulatedOtp: generatedOtp };
    }
    
    localStorage.setItem('netflow_user', JSON.stringify(u));
    setUser(u);
    return { success: true };
  };

  const verifyTwoFactor = async (email, code) => {
    await new Promise(r => setTimeout(r, 500));
    
    if (!activeOtp || activeOtp.email !== email || activeOtp.code !== code) {
      return { success: false, error: 'Code OTP invalide ou expiré.' };
    }

    const u = USERS.find(u => u.email === email);
    if (u) {
      localStorage.setItem('netflow_user', JSON.stringify(u));
      setUser(u);
      setActiveOtp(null); // Clear OTP after success
      return { success: true };
    }
    
    return { success: false, error: 'Utilisateur introuvable.' };
  };

  const logout = () => { 
    localStorage.removeItem('netflow_user'); 
    setUser(null); 
    setActiveOtp(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, verifyTwoFactor, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);