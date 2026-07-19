import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getCurrentUser, login as loginRequest } from "../api/client";
import type { UserProfile } from "../api/types";
import { AuthContext, tokenKey } from "./authContextValue";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem(tokenKey),
  );
  const [user, setUser] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState(Boolean(token));

  useEffect(() => {
    let isMounted = true;

    if (!token) {
      setInitializing(false);
      setUser(null);
      return;
    }

    getCurrentUser(token)
      .then((profile) => {
        if (isMounted) {
          setUser(profile);
        }
      })
      .catch(() => {
        sessionStorage.removeItem(tokenKey);
        if (isMounted) {
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setInitializing(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    const response = await loginRequest(email, password);
    sessionStorage.setItem(tokenKey, response.accessToken);
    setToken(response.accessToken);
    setUser(response.user);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(tokenKey);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, initializing, login, logout }),
    [initializing, login, logout, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
