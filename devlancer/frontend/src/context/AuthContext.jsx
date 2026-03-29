import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(!!token);

  const login = useCallback((authResponse) => {
    const { token: t, userId, email, name, role } = authResponse;
    localStorage.setItem('token', t);
    const u = { userId, email, name, role };
    localStorage.setItem('user', JSON.stringify(u));
    setToken(t);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    const saved = localStorage.getItem('user');
    try {
      setUser((prev) => prev || (saved ? JSON.parse(saved) : null));
    } catch (_) {
      setUser(null);
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    const onLogout = () => logout();
    window.addEventListener('auth-logout', onLogout);
    return () => window.removeEventListener('auth-logout', onLogout);
  }, [logout]);

  const value = { user, token, login, logout, isAuthenticated: !!token, loading };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
