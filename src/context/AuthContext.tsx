import React, { createContext, useContext, useState } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'operator' | 'driver';
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => { success: boolean; message: string };
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const CREDENTIALS = [
  { id: 1, email: 'admin@naujan.gov.ph',    password: 'Admin@1234',    name: 'BPLD Administrator', role: 'admin'    as const },
  { id: 2, email: 'operator@naujan.gov.ph', password: 'Operator@1234', name: 'Juan Dela Cruz',      role: 'operator' as const },
  { id: 3, email: 'driver@naujan.gov.ph',   password: 'Driver@1234',   name: 'Pedro Santos',        role: 'driver'   as const },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('triportal_user');
      return stored ? (JSON.parse(stored) as User) : null;
    } catch {
      return null;
    }
  });

  const login = (email: string, password: string): { success: boolean; message: string } => {
    const found = CREDENTIALS.find(c => c.email === email && c.password === password);
    if (!found) return { success: false, message: 'Invalid email or password.' };
    if (found.role !== 'admin') {
      return { success: false, message: 'Portal access is restricted to BPLD administrators. Please contact your administrator.' };
    }
    const u: User = { id: found.id, name: found.name, email: found.email, role: found.role };
    setUser(u);
    localStorage.setItem('triportal_user', JSON.stringify(u));
    return { success: true, message: 'Login successful.' };
  };

  const logout = (): void => {
    setUser(null);
    localStorage.removeItem('triportal_user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
