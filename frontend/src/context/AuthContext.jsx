import { createContext, useContext, useState, useEffect } from 'react';
import * as authApi from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, if a token exists, validate it against the server
  // and hydrate the user object rather than trusting stale localStorage data.
  useEffect(() => {
    const token = localStorage.getItem('agrilink_token');
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .getProfile()
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem('agrilink_token');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const res = await authApi.loginUser(credentials);
    localStorage.setItem('agrilink_token', res.data.token);
    setUser(res.data);
    return res.data;
  };

  const register = async (payload) => {
    const res = await authApi.registerUser(payload);
    localStorage.setItem('agrilink_token', res.data.token);
    setUser(res.data);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('agrilink_token');
    setUser(null);
  };

  const updateUser = (data) => setUser((prev) => ({ ...prev, ...data }));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
