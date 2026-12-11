import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authApi } from "@/api/auth";
import { clearToken, getToken, setToken } from "@/utils/authStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(() => !getToken()); // wait for /me only if a token exists

  useEffect(() => {
    if (!getToken()) return;
    authApi
      .me()
      .then((data) => setUser(data.user ?? data))
      .catch(() => clearToken())
      .finally(() => setReady(true));
  }, []);

  const signIn = useCallback((token, nextUser, remember = false) => {
    setToken(token, remember);
    setUser(nextUser);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* token may already be invalid; sign out locally anyway */
    }
    clearToken();
    setUser(null);
  }, []);

  /** Replace the signed-in user after the profile, photo or password changed (API returns { user }). */
  const updateUser = useCallback((nextUser) => setUser(nextUser), []);

  const value = useMemo(
    () => ({
      user,
      ready,
      isAuthenticated: !!user,
      signIn,
      signOut,
      updateUser,
    }),
    [user, ready, signIn, signOut, updateUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
