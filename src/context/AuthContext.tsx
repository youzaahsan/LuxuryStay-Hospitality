import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Guest } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  guest: Guest | null;
  loading: boolean;
  login: (email: string, role?: string) => Promise<void>;
  register: (fullName: string, email: string, phone: string) => Promise<void>;
  logout: () => void;
  switchDemoRole: (role: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [guest, setGuest] = useState<Guest | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('luxury_stay_token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.getMe();
        const userData = (res.data as any).user || res.data;
        setUser(userData);
        if (userData.guest) {
          setGuest(userData.guest);
        } else if (userData.guestId) {
          setGuest(userData.guestId);
        }
      } catch (err) {
        // Clear invalid or expired session token cleanly
        localStorage.removeItem('luxury_stay_token');
        setToken(null);
        setUser(null);
        setGuest(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [token]);

  const login = async (email: string, role?: string) => {
    setLoading(true);
    try {
      const res = await api.login({ email, role });
      const newToken = res.data.token;
      const newUser = res.data.user;

      localStorage.setItem('luxury_stay_token', newToken);
      setToken(newToken);
      setUser(newUser);
      if (newUser.guestId) {
        setGuest(newUser.guestId);
      }
    } catch (err) {
      console.error('Login error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (fullName: string, email: string, phone: string) => {
    setLoading(true);
    try {
      const res = await api.register({ fullName, email, phone });
      const newToken = res.data.token;
      const newUser = res.data.user;

      localStorage.setItem('luxury_stay_token', newToken);
      setToken(newToken);
      setUser(newUser);
      if (newUser.guestId) {
        setGuest(newUser.guestId);
      }
    } catch (err) {
      console.error('Register error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const switchDemoRole = async (role: string) => {
    setLoading(true);
    try {
      // Map demo role to known seeded emails
      let demoEmail = 'admin@luxurystay.com';
      if (role === 'MANAGER') demoEmail = 'manager@luxurystay.com';
      if (role === 'RECEPTIONIST') demoEmail = 'receptionist@luxurystay.com';
      if (role === 'HOUSEKEEPING') demoEmail = 'housekeeping@luxurystay.com';
      if (role === 'GUEST') demoEmail = 'guest@luxurystay.com';

      await login(demoEmail, role);
    } catch (err) {
      console.error('Demo role switch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('luxury_stay_token');
    setToken(null);
    setUser(null);
    setGuest(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        guest,
        loading,
        login,
        register,
        logout,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
