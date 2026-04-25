import { createContext, useContext, useState, useEffect } from 'react';
const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    // localStorage.setItem('profileImage', userData.profileImage);

    setUser(userData);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };
  const isAdmin = () => {
    return user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  };
  const isCustomer = () => {
    return user?.role === 'CUSTOMER';
  };
  const isSuperAdmin = () => {
    return user?.role === 'SUPER_ADMIN';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAdmin, isCustomer, isSuperAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
};

export default AuthContext;
