import { useState } from "react";
import type { ReactNode } from "react";
import { AuthContext } from "./useAuth";
import type { User } from "./useAuth";

// Read the saved session once, synchronously, so protected pages never flash the login redirect
type Session = { user: User | null; token: string | null; loggedOut?: boolean };

function readSession(): Session {
  try {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    if (storedUser && storedToken) {
      return { user: JSON.parse(storedUser) as User, token: storedToken };
    }
  } catch {
    // Corrupted or unavailable storage: start logged out
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    } catch {
      // ignore
    }
  }
  return { user: null, token: null };
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session>(readSession);

  const login = (userData: User, newToken: string) => {
    setSession({ user: userData, token: newToken });
    try {
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", newToken);
    } catch {
      // storage unavailable: the session lasts until the page reloads
    }
  };

  const logout = () => {
    setSession({ user: null, token: null, loggedOut: true });
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user: session.user,
        token: session.token,
        isLoading: false,
        login,
        logout,
        isAuthenticated: !!session.token,
        loggedOut: !!session.loggedOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
