import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { neobankApi } from "@/lib/api";

interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem("neobank_token");
    const savedUser = localStorage.getItem("neobank_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = (newToken: string, newUser: User) => {
    const normalizedUser = { ...newUser, role: newUser.role || "USER" };
    localStorage.setItem("neobank_token", newToken);
    localStorage.setItem("neobank_user", JSON.stringify(normalizedUser));
    setToken(newToken);
    setUser(normalizedUser);
  };

  const logout = () => {
    const currentToken = token;
    localStorage.removeItem("neobank_token");
    localStorage.removeItem("neobank_user");
    setToken(null);
    setUser(null);
    void neobankApi.logout(currentToken).catch(() => {
      // No-op: local logout should still succeed if API call fails.
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAdmin: user?.role?.toLowerCase() === "admin",
        isAuthenticated: !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
