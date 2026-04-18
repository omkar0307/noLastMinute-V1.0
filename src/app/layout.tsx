import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/components/providers/auth-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "No Last Minute — AI Productivity Planner",
  description:
    "Plan smarter, never procrastinate again. AI-powered productivity planner that helps you stay on track.",
  keywords: ["productivity", "planner", "AI", "tasks", "scheduling"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-surface-1">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
