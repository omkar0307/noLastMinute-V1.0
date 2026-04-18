"use client";

import { Bell, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/auth-provider";
import Link from "next/link";

interface NavbarProps {
  title?: string;
}

export default function Navbar({ title = "Dashboard" }: NavbarProps) {
  const { user } = useAuth();

  const initials = user?.user_metadata?.name
    ? user.user_metadata.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 w-full h-16 flex items-center justify-between px-6 lg:px-8 bg-surface-1/60 backdrop-blur-xl border-b border-white/[0.06]">
      {/* Left — Page Title */}
      <div className="flex items-center gap-4">
        {/* spacer for mobile hamburger */}
        <div className="w-8 lg:hidden" />
        <h2 className="text-lg font-semibold text-white tracking-tight">
          {title}
        </h2>
      </div>

      {/* Right — Actions */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <button className="p-2.5 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/[0.06] transition-all duration-200">
          <Search size={18} />
        </button>

        {/* Notifications */}
        <Link
          href="/notifications"
          className="relative p-2.5 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/[0.06] transition-all duration-200"
        >
          <Bell size={18} />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-purple-accent animate-pulse" />
        </Link>

        {/* Avatar */}
        <div className="ml-2">
          <Avatar className="w-8 h-8 border border-white/10">
            <AvatarFallback className="bg-gradient-to-br from-purple-accent to-blue-accent text-white text-xs font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
