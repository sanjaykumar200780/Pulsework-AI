import { useEffect, useMemo, useState } from "react";
import { api, getAuthToken, setUnauthorizedHandler } from "../lib/api.js";
import { AuthContext } from "./authContext.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(getAuthToken()));

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    if (!getAuthToken()) {
      setChecking(false);
      return () => setUnauthorizedHandler(() => {});
    }
    api.me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
    return () => setUnauthorizedHandler(() => {});
  }, []);

  async function login(credentials) {
    const result = await api.login(credentials);
    setUser(result.user);
  }

  async function register(details) {
    const result = await api.register(details);
    setUser(result.user);
  }

  async function logout() {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }

  const value = useMemo(() => ({ user, checking, login, register, logout }), [user, checking]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
