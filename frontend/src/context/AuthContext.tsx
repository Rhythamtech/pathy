import React, { createContext, useContext, useEffect, useState } from "react";
import type { UserSession } from "../types";
import { getSession, signin as mockSignin, signup as mockSignup, signout as mockSignout } from "../lib/mock/auth";

interface AuthContextType {
  user: UserSession | null;
  isLoading: boolean;
  signin: (email: string, name?: string) => UserSession;
  signup: (name: string, email: string) => UserSession;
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

  const signin = (email: string, name?: string) => {
    const session = mockSignin(email, name);
    setUser(session);
    return session;
  };

  const signup = (name: string, email: string) => {
    const session = mockSignup(name, email);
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
