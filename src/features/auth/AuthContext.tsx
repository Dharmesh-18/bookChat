import React, { createContext, useContext, useEffect, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { type AppTheme } from "@/hooks/useTheme";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  tier: "free" | "pro";
  theme: AppTheme;
  role: "user" | "admin";
}

interface AuthContextType {
  token: string | null;
  user: UserProfile | null | undefined; // undefined = loading, null = logged out
  isAuthenticated: boolean;
  loginWithGoogleToken: (googleAccessToken: string) => Promise<void>;
  logout: () => void;
  syncTheme: (theme: AppTheme) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_STORAGE_KEY = "chatbook_jwt";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );

  const user = useQuery(api.auth.index.getMe, token ? { token } : "skip");
  const signInAction = useAction(api.auth.oauth.signInWithOAuth);
  const updateThemeMutation = useMutation(api.auth.index.updateTheme);

  // If JWT is invalid/expired on server, clear local token
  useEffect(() => {
    if (token && user === null) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setToken(null);
    }
  }, [token, user]);

  // Sync saved theme from DB when user logs in
  useEffect(() => {
    if (user?.theme) {
      document.documentElement.setAttribute("data-theme", user.theme);
      localStorage.setItem("granth-theme", user.theme);
    }
  }, [user?.theme]);

  const loginWithGoogleToken = async (googleAccessToken: string) => {
    const res = await signInAction({
      provider: "google",
      accessToken: googleAccessToken,
    });
    localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
    setToken(res.token);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
  };

  const syncTheme = async (theme: AppTheme) => {
    if (token) {
      await updateThemeMutation({ token, theme });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user: token ? user : null,
        isAuthenticated: Boolean(token && user),
        loginWithGoogleToken,
        logout,
        syncTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}