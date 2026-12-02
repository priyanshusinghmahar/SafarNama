import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const DEFAULT_USER = {
  id: 'usr-1',
  name: 'Priyanshu Singh Mahar',
  email: 'priyanshu@safarnama.in',
  role: 'traveler',
  avatar:
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  badge: 'Verified Himalayan Explorer',
};

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const raw =
      localStorage.getItem('safarnama_user') || localStorage.getItem('pahadivibe_user');
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        // Ignore malformed persisted user
      }
    }
    return DEFAULT_USER;
  });

  const login = (user) => {
    setCurrentUser(user);
    localStorage.setItem('safarnama_user', JSON.stringify(user));
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('safarnama_user');
    localStorage.removeItem('pahadivibe_user');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        logout,
        isLoggedIn: Boolean(currentUser),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
