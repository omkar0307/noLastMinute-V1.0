"use client";

import { useAuth } from "@/components/providers/auth-provider";
import { Loader2 } from "lucide-react";
import LayoutWrapper from "@/components/layout/layout-wrapper";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, loading } = useAuth();

  // Show spinner while auth is being checked
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-1">
        <Loader2 className="w-8 h-8 text-purple-accent animate-spin" />
      </div>
    );
  }

  // AuthProvider handles the redirect — just don't render protected content
  if (!session) return null;

  return <LayoutWrapper>{children}</LayoutWrapper>;
}
