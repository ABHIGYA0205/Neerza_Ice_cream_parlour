'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '@/lib/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      // The server can take a while to wake up. Only a real "no" signs the admin out.
      for (let attempt = 0; attempt < 3 && localStorage.getItem('adminToken'); attempt += 1) {
        try {
          const { data } = await authAPI.getMe();
          setUser(data);
          break;
        } catch (error) {
          if ([401, 403].includes(error.response?.status)) localStorage.removeItem('adminToken');
          else await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }
      setLoading(false);
    }
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('adminToken', data.token);
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
