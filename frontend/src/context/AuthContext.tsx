import React, { createContext, useContext, useEffect, useState } from "react";
import type { UserSession } from "../types";
import { apiSignin, apiSignup } from "../lib/api";
import { getSession, signout as mockSignout } from "../lib/mock/auth";

interface AuthContextType {
  user: UserSession | null;
  isLoading: boolean;
  signin: (email: string, password: string) => Promise<UserSession>;
  signup: (name: string, email: string, password: string) => Promise<UserSession>;
  signout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const session = getSession();
    setUser(session);
    setIsLoading(false);
  }, []);

  const signin = async (email: string, password: string) => {
    const session = await apiSignin(email, password);
    setUser(session);
    return session;
  };

  const signup = async (name: string, email: string, password: string) => {
    const session = await apiSignup(name, email, password);
    setUser(session);
    return session;
  };

  const signout = () => {
    mockSignout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signin, signup, signout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
