import { useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import { api, AUTH_EXPIRED_EVENT, clearStoredTokens, getStoredTokens, storeTokens, TOKEN_REFRESHED_EVENT } from "../services/api";

export function AuthProvider({ children }) {
  const [tokens, setTokens] = useState(() => getStoredTokens());

  useEffect(() => {
    function handleAuthExpired() {
      clearStoredTokens();
      setTokens(null);
    }

    function handleTokenRefreshed(event) {
      if (event.detail?.access_token) {
        setTokens(event.detail);
      }
    }

    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    window.addEventListener(TOKEN_REFRESHED_EVENT, handleTokenRefreshed);
    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
      window.removeEventListener(TOKEN_REFRESHED_EVENT, handleTokenRefreshed);
    };
  }, []);

  const value = useMemo(
    () => ({
      tokens,
      isAuthenticated: Boolean(tokens?.access_token),
      async signIn(credentials) {
        const nextTokens = await api.signIn(credentials);
        storeTokens(nextTokens);
        setTokens(nextTokens);
        return nextTokens;
      },
      async refresh() {
        if (!tokens?.refresh_token) return null;
        const nextTokens = await api.refreshToken({ refresh_token: tokens.refresh_token });
        storeTokens(nextTokens);
        setTokens(nextTokens);
        return nextTokens;
      },
      signOut() {
        clearStoredTokens();
        setTokens(null);
      },
    }),
    [tokens],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
