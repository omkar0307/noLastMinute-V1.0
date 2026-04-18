"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./sidebar";
import Navbar from "./navbar";
import AiChat from "./ai-chat";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/calendar": "Calendar",
  "/analytics": "Analytics",
  "/notifications": "Notifications",
  "/settings": "Settings",
};

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const title = pageTitles[pathname] || "Dashboard";

  return (
    <div className="min-h-screen bg-surface-1">
      <Sidebar />

      {/* Main content area — offset by sidebar width */}
      <div className="lg:pl-64 transition-all duration-300">
        <Navbar title={title} />
        <main className="p-4 lg:p-8 animate-fade-in">{children}</main>
      </div>

      {/* Floating AI Chat */}
      <AiChat />
    </div>
  );
}
