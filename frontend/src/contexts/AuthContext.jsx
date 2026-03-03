import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();
const USERS = [
  { email: 'admin@telecom.com', password: 'admin123', name: 'Admin', role: 'admin', twoFactor: true },
  { email: 'user@telecom.com', password: 'user123', name: 'User', role: 'user', twoFactor: true }
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('netflow_user')));
  const [loading, setLoading] = useState(true);

  useEffect(() => { setLoading(false); }, []);

  const login = async (email, password) => {
    await new Promise(r => setTimeout(r, 500)); // Fake delay
    const u = USERS.find(u => u.email === email && u.password === password);
    if (!u) return { success: false, error: 'Identifiants incorrects' };
    if (u.twoFactor) return { requiresTwoFactor: true };
    localStorage.setItem('netflow_user', JSON.stringify(u));
    setUser(u);
    return { success: true };
  };

  const verifyTwoFactor = async (email, code) => {
    await new Promise(r => setTimeout(r, 500));
    const u = USERS.find(u => u.email === email);
    // Code mock accepté: 123456
    if (u && code === '123456') {
      localStorage.setItem('netflow_user', JSON.stringify(u));
      setUser(u);
      return { success: true };
    }
    return { success: false, error: 'Code invalide (essayer 123456)' };
  };

  const logout = () => { localStorage.removeItem('netflow_user'); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, verifyTwoFactor, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);