import React, { createContext, useContext, useState } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => { success: boolean; message: string };
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const MOCK_CREDENTIALS = [
  { id: 1, email: 'admin@triportal.gov', password: 'Admin@1234', name: 'System Administrator', role: 'admin' },
  { id: 2, email: 'maria.santos@triportal.gov', password: 'Staff@1234', name: 'Maria Santos', role: 'staff' },
  { id: 3, email: 'james.rivera@triportal.gov', password: 'Staff@1234', name: 'James Rivera', role: 'staff' },
  { id: 4, email: 'angela.cruz@example.com', password: 'User@1234', name: 'Angela Cruz', role: 'user' },
  { id: 5, email: 'roberto.dc@example.com', password: 'User@1234', name: 'Roberto Dela Cruz', role: 'user' },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('triportal_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = (email: string, password: string): { success: boolean; message: string } => {
    const found = MOCK_CREDENTIALS.find(c => c.email === email && c.password === password);
    if (!found) return { success: false, message: 'Invalid email or password.' };
    if (found.role !== 'admin') return { success: false, message: 'Access restricted to administrators only.' };
    const u: User = { id: found.id, name: found.name, email: found.email, role: found.role };
    setUser(u);
    localStorage.setItem('triportal_user', JSON.stringify(u));
    return { success: true, message: 'Login successful.' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('triportal_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
