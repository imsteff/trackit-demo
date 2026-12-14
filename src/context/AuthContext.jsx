import { createContext, useContext, useState } from 'react';
import { getDemoUser } from '../mockData/demoAuth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getDemoUser());

  const login = async () => {
    const userData = getDemoUser();
    setUser(userData);
    return userData;
  };

  const logout = () => setUser(getDemoUser());

  const isAdmin = String(user?.role || '').toLowerCase() === 'admin';
  const isIT = user?.dept_status === 0;

  return (
    <AuthContext.Provider value={{ user, isAdmin, isIT, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
