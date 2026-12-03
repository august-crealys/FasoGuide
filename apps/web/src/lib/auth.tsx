import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Role } from "@FasoGuide/shared";
import { api } from "./api";

export interface Me { id: string; fullName: string; email: string; role: Role; administrationId: string | null; arrondissementId: string | null }
interface Ctx { me: Me | null; ready: boolean; login: (email: string, password: string) => Promise<void>; logout: () => Promise<void> }
const C = createContext<Ctx>(null as never);
export const useAuth = () => useContext(C);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null), [ready, setReady] = useState(false);
  const refresh = useCallback(() => api<Me>("/auth/me").then(setMe).catch(() => setMe(null)).finally(() => setReady(true)), []);
  useEffect(() => { refresh(); }, [refresh]);
  const login = async (email: string, password: string) => { await api("/auth/login", { method: "POST", body: { email, password } }); await refresh(); };
  const logout = async () => { await api("/auth/logout", { method: "POST", body: {} }).catch(() => undefined); setMe(null); };
  return <C.Provider value={{ me, ready, login, logout }}>{children}</C.Provider>;
}
