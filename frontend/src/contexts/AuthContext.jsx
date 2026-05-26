import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import { tokenUtils } from '../utils/token';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('telecom_user')));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = tokenUtils.getToken();
    if (!token) {
      setUser(null);
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const data = await authService.login(username, password);
      
      // Cas 1 : Le backend demande une double authentification
      if (data && data.status === '2FA_REQUIRED') {
        return { success: true, requires2fa: true, message: data.message };
      }

      // Cas 2 : Connexion directe (si le 2FA était désactivé, mais ici il est actif)
      if (data && data.token) {
        handleAuthSuccess(data);
        return { success: true };
      }
      
      return { success: false, error: 'Réponse invalide du serveur' };
    } catch (error) {
      console.error('Login error:', error);
      const message = error.response?.data?.message || 'Identifiants incorrects ou serveur injoignable';
      return { success: false, error: message };
    }
  };

  const handleAuthSuccess = (data) => {
    tokenUtils.setToken(data.token);
    const isAdmin = data.roles && data.roles.includes('ROLE_ADMIN');
    const userData = { 
        username: data.username, 
        role: isAdmin ? 'admin' : 'operateur',
        roles: data.roles 
    };
    localStorage.setItem('telecom_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const verifyTwoFactor = async (username, code) => {
    try {
      const data = await authService.verifyOtp(username, code);
      if (data && data.token) {
        handleAuthSuccess(data);
        return { success: true };
      }
      return { success: false, error: 'Code invalide' };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de la validation du code';
      return { success: false, error: message };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, verifyTwoFactor, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);