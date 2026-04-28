import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

const STORAGE_KEY = 'eduweb-auth';

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { token: null, user: null };
    try {
      return JSON.parse(saved);
    } catch {
      return { token: null, user: null };
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (authState?.token && authState?.user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(authState));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [authState]);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const response = await api.post('/api/auth/login', { email, password }, false);
      setAuthState(response);
      return { success: true, user: response.user };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    try {
      const response = await api.post('/api/auth/register', userData, false);
      setAuthState(response);
      return { success: true, user: response.user };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => setAuthState({ token: null, user: null });

  const updateCurrentUser = (updates) => {
    setAuthState(prev => ({
      ...prev,
      user: prev.user ? { ...prev.user, ...updates } : prev.user
    }));
  };

  const value = useMemo(() => ({
    currentUser: authState.user,
    token: authState.token,
    isLoading,
    login,
    register,
    logout,
    updateCurrentUser,
    isAuthenticated: !!authState.token,
    isAdmin: authState.user?.role === 'admin',
    isUser: authState.user?.role === 'user'
  }), [authState, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
