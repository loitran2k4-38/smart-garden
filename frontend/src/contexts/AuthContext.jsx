import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('selectedDeviceId');
    setCurrentUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    authApi
      .me()
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then((data) => setCurrentUser(data.user))
      .catch(() => {
        localStorage.removeItem('token');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener('unauthorized', handler);
    return () => window.removeEventListener('unauthorized', handler);
  }, [logout]);

  const login = async (username, password) => {
    const res = await authApi.login(username, password);
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Đăng nhập thất bại');
    localStorage.setItem('token', result.token);
    setCurrentUser(result.user);
  };

  const register = async (username, password) => {
    const email = username.includes('@') ? username : `${username}@local.dev`;
    const res = await authApi.register(username, email, password);
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Đăng ký thất bại');
    localStorage.setItem('token', result.token);
    setCurrentUser(result.user);
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
