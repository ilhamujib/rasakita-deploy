import { createContext, useContext, useState } from 'react';
import { api } from '../api/client';

const AUTH_STORAGE_KEY = 'rasakita_auth';
const AuthContext = createContext(null);

export function getHomeRouteForRole(role) {
  switch (role) {
    case 'Kitchen':
    case 'Pelayan':
      return '/dapur';
    case 'Kasir':
      return '/kasir';
    case 'Admin':
      return '/admin/menu';
    case 'Pemilik Restoran':
      return '/laporan';
    default:
      return '/login';
  }
}

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { token: null, pengguna: null };
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.pengguna) return parsed;
    return { token: null, pengguna: null };
  } catch (_) {
    return { token: null, pengguna: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  const loginWithCredentials = async (username, password) => {
    const res = await api.login(username, password);
    const nextAuth = {
      token: res.data.token,
      pengguna: res.data.pengguna
    };
    setAuth(nextAuth);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
    } catch (_) {
      // Abaikan
    }
    return nextAuth.pengguna;
  };

  const logout = () => {
    setAuth({ token: null, pengguna: null });
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (_) {
      // Abaikan
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token: auth.token,
        pengguna: auth.pengguna,
        isAuthenticated: Boolean(auth.token && auth.pengguna),
        loginWithCredentials,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}
