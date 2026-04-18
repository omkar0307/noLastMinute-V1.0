"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Session, User } from "@supabase/supabase-js";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

const PUBLIC_ROUTES = ["/auth", "/"];
const ONBOARDING_ROUTE = "/onboarding";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialCheckDone, setInitialCheckDone] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // 1. Get initial session — runs ONCE on mount
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!mounted) return;
      console.log("[AUTH] Initial session check:", s ? "LOGGED IN" : "NO SESSION");
      setSession(s);
      setLoading(false);
      setInitialCheckDone(true);
    });

    // Listen for auth state changes (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!mounted) return;
      console.log("[AUTH] State change:", _event, s ? "HAS SESSION" : "NO SESSION");
      setSession(s);
      // Don't set loading=false here on first load — let getSession handle it
      if (initialCheckDone) {
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Single redirect effect — THE ONLY PLACE redirects happen
  useEffect(() => {
    if (loading) return; // Wait for session check to complete

    const isPublicRoute = PUBLIC_ROUTES.includes(pathname);
    const isOnboarding = pathname === ONBOARDING_ROUTE;

    if (!session && !isPublicRoute && !isOnboarding) {
      // Not logged in + trying to access protected page → go to auth
      console.log("[AUTH] No session, redirecting to /auth from:", pathname);
      router.replace("/auth");
    }
    // NOTE: We do NOT redirect authenticated users away from /auth here.
    // The auth page handles that itself to avoid race conditions.
  }, [session, loading, pathname, router]);

  const handleSignOut = useCallback(async () => {
    console.log("[AUTH] Signing out...");
    await supabase.auth.signOut();
    setSession(null);
    router.replace("/auth");
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        session,
        loading,
        signOut: handleSignOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
