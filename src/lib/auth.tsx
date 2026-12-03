import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { profileQuery, rolesQuery } from "./data";
import type { AppRole, Profile } from "./types";
import {
  clearDemoSession,
  getDemoSession,
  saveDemoSession,
  type DemoSession,
} from "./demo-session";

type AuthValue = {
  user: User | null;
  loading: boolean;
  profile: Profile | null;
  roles: AppRole[];
  isAdmin: boolean;
  isStaff: boolean;
  demo: DemoSession | null;
  isLoggedIn: boolean;
  displayName: string;
  email: string | null;
  signInDemo: (s: DemoSession) => void;
  signOutDemo: () => void;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState<DemoSession | null>(null);

  useEffect(() => {
    setDemo(getDemoSession());
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const { data: profile } = useQuery(profileQuery(user?.id));
  const { data: roles } = useQuery(rolesQuery(user?.id));
  const r: AppRole[] = demo && !user ? [demo.role] : (roles ?? []);
  const isAdmin = r.includes("administrador");

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        profile: profile ?? null,
        roles: r,
        isAdmin,
        isStaff: isAdmin, // sin rol organizador: solo el administrador gestiona actividades
        demo,
        isLoggedIn: !!user || !!demo,
        displayName: profile?.nombre || demo?.nombre || "",
        email: user?.email ?? (demo ? `${demo.role}@utp.ac.pa` : null),
        signInDemo: (s) => {
          saveDemoSession(s);
          setDemo(s);
        },
        signOutDemo: () => {
          clearDemoSession();
          setDemo(null);
        },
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
