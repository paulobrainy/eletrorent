import type { Role } from "@eletrorent/shared";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";

export type SessionEmployee = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

type AuthValue = {
  employee: SessionEmployee | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [employee, setEmployee] = useState<SessionEmployee | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api<SessionEmployee>("/api/auth/me")
      .then(setEmployee)
      .catch(() => setEmployee(null))
      .finally(() => setReady(true));
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      employee,
      ready,
      async login(email, password) {
        const next = await api<SessionEmployee>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        setEmployee(next);
      },
      async logout() {
        await api("/api/auth/logout", { method: "POST" });
        setEmployee(null);
      },
    }),
    [employee, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider ausente");
  return value;
}
