"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Mail, Lock, Eye, EyeOff, User, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { signUp, signIn, getUserProfile } from "@/lib/api/auth";

const rotatingTaglines = [
  "Start earlier",
  "Stay consistent",
  "Beat deadlines",
];

export default function AuthPage() {
  const router = useRouter();
  const { session, loading: authLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rotatingIndex, setRotatingIndex] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);

  // If already authenticated and NOT in the middle of signing in, redirect
  useEffect(() => {
    if (!authLoading && session && !isSubmitting) {
      console.log("[AUTH PAGE] Already authenticated, redirecting to /dashboard");
      router.replace("/dashboard");
    }
  }, [session, authLoading, router, isSubmitting]);

  // Rotating text — cycle every 2.5s
  useEffect(() => {
    const interval = setInterval(() => {
      setRotatingIndex((prev) => (prev + 1) % rotatingTaglines.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Cursor-following subtle glow on left panel
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!leftPanelRef.current) return;
    const rect = leftPanelRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        await signUp(email, password, name);
        setSuccess("Account created! Check your email to confirm, then sign in.");
        setIsSignUp(false);
      } else {
        const { user } = await signIn(email, password);
        if (user) {
          // Check if onboarding is completed
          try {
            const profile = await getUserProfile(user.id);
            if (!profile?.behavior_profile || Object.keys(profile.behavior_profile).length === 0) {
              router.push("/onboarding");
            } else {
              router.push("/dashboard");
            }
          } catch {
            // Profile doesn't exist yet, go to onboarding
            router.push("/onboarding");
          }
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-1">
        <Loader2 className="w-8 h-8 text-purple-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex relative bg-surface-1 overflow-hidden">
      {/* BACKGROUND DEPTH — Floating Glow Circles */}
      <div className="absolute top-[-10%] left-[-5%] w-[50vw] h-[50vw] rounded-full bg-purple-600/[0.07] blur-[140px] animate-float pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[45vw] h-[45vw] rounded-full bg-blue-600/[0.06] blur-[130px] animate-float pointer-events-none [animation-delay:-3s]" />
      
      {/* Subtle noise texture overlay */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.015] z-[1]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* LEFT — Gradient Panel */}
      <div
        ref={leftPanelRef}
        onMouseMove={handleMouseMove}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center"
      >
        {/* Animated gradient background — very slow shift */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-indigo-950 to-blue-950 animate-gradient-slow bg-[length:200%_200%]" />

        {/* Radial glow overlays for depth */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,_rgba(124,58,237,0.15),_transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_80%,_rgba(59,130,246,0.12),_transparent_60%)]" />

        {/* Gradient blobs — low opacity, slow pulse */}
        <div className="absolute top-[15%] left-[10%] w-72 h-72 bg-purple-500/[0.08] blur-[80px] rounded-full animate-pulse [animation-duration:4s]" />
        <div className="absolute bottom-[15%] right-[10%] w-96 h-96 bg-blue-500/[0.06] blur-[100px] rounded-full animate-pulse [animation-duration:5s] [animation-delay:1.5s]" />

        {/* Cursor-following glow */}
        <div
          className="absolute w-80 h-80 rounded-full bg-purple-400/[0.06] blur-[100px] pointer-events-none transition-all duration-[800ms] ease-out"
          style={{
            left: mousePos.x - 160,
            top: mousePos.y - 160,
          }}
        />

        {/* Faint grid to add structure */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Content */}
        <div className="relative z-10 text-center px-12 animate-fade-in group">
          {/* AI Identity Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] mb-8 backdrop-blur-lg shadow-[0_0_20px_rgba(124,58,237,0.15)] animate-slide-up">
            <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-purple-300/70">
              ✨ AI-Powered Study Planner
            </span>
          </div>

          {/* Logo with pulsing glow orb */}
          <div className="relative mb-10 inline-block">
            {/* Outer glow orb */}
            <div className="absolute -inset-6 bg-purple-500/30 blur-[60px] rounded-full animate-pulse-soft" />
            {/* Inner glow ring */}
            <div className="absolute -inset-3 bg-purple-400/10 blur-[30px] rounded-full animate-pulse [animation-duration:3s]" />
            <div className="relative w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto shadow-2xl shadow-purple-500/40 transition-all duration-700 group-hover:scale-110 group-hover:shadow-purple-500/60 group-hover:rotate-3">
              <Sparkles size={36} className="text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.5)]" />
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-5 tracking-tight leading-tight drop-shadow-[0_2px_20px_rgba(124,58,237,0.15)]">
            No Last Minute
          </h1>

          <div className="space-y-5">
            {/* Main tagline */}
            <p className="text-2xl text-white/80 font-light max-w-md mx-auto leading-relaxed">
              Start before it&apos;s too late.
            </p>

            {/* Rotating Text Animation — fade + slide up */}
            <div className="h-7 overflow-hidden relative">
              {rotatingTaglines.map((text, i) => (
                <p
                  key={text}
                  className={cn(
                    "absolute inset-0 text-base font-medium transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    i === rotatingIndex
                      ? "opacity-100 translate-y-0 text-purple-400/90"
                      : "opacity-0 translate-y-5 text-purple-400/0"
                  )}
                >
                  {text}
                </p>
              ))}
            </div>

            <p className="text-[11px] text-white/20 font-medium tracking-widest uppercase pt-2">
              Built for students who hate last-minute stress
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT — Form Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 relative z-10">
        <div className="w-full max-w-md animate-slide-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Sparkles size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold gradient-text">No Last Minute</h1>
          </div>

          {/* Form Card — Enhanced Glassmorphism */}
          <div className="relative rounded-3xl p-8 transition-all duration-300 hover:translate-y-[-2px] group/card bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] shadow-[0_0_50px_rgba(124,58,237,0.12)] hover:shadow-[0_8px_60px_rgba(124,58,237,0.2)]">
            {/* Subtle top-edge highlight */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent rounded-t-3xl" />

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-2 tracking-tight transition-colors duration-300">
                {isSignUp ? "Create Account" : "Welcome Back"}
              </h2>
              <p className="text-sm text-white/50">
                {isSignUp
                  ? "Start ahead of the curve."
                  : "Pick up where you left off."}
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Success message */}
            {success && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name (sign up only) */}
              {isSignUp && (
                <div className="space-y-2 group/input">
                  <label className="text-[10px] font-bold text-white/35 uppercase tracking-[0.15em]">
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 transition-colors duration-200 group-focus-within/input:text-purple-400"
                    />
                    <Input
                      type="text"
                      placeholder="Your Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="pl-11 h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/15 rounded-2xl transition-all duration-200 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)] focus:bg-white/[0.05]"
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div className="space-y-2 group/input">
                <label className="text-[10px] font-bold text-white/35 uppercase tracking-[0.15em]">
                  Email
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 transition-colors duration-200 group-focus-within/input:text-purple-400"
                  />
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-11 h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/15 rounded-2xl transition-all duration-200 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)] focus:bg-white/[0.05]"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2 group/input">
                <label className="text-[10px] font-bold text-white/35 uppercase tracking-[0.15em]">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 transition-colors duration-200 group-focus-within/input:text-purple-400"
                  />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-11 pr-11 h-12 bg-white/[0.03] border-white/[0.08] text-white placeholder:text-white/15 rounded-2xl transition-all duration-200 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 focus:shadow-[0_0_15px_rgba(124,58,237,0.1)] focus:bg-white/[0.05]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/15 hover:text-white/40 transition-all duration-200"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Submit — Enhanced glow + scale */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 gradient-primary text-white font-bold rounded-2xl transition-all duration-300 shadow-[0_4px_20px_rgba(124,58,237,0.3)] hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] hover:scale-105 active:scale-[0.97] disabled:opacity-50 disabled:hover:scale-100"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" />
                    {isSignUp ? "Creating Account..." : "Signing In..."}
                  </span>
                ) : (
                  isSignUp ? "Get Early Access" : "Sign In"
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
              <span className="text-[10px] font-bold text-white/15 uppercase tracking-widest">or</span>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
            </div>

            {/* Google Login */}
            <Button
              variant="outline"
              className="w-full h-12 bg-white/[0.02] border-white/[0.08] text-white/50 hover:text-white/80 hover:bg-white/[0.05] hover:border-white/[0.12] rounded-2xl font-semibold transition-all duration-300 group"
            >
              <svg className="w-4 h-4 mr-3 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </Button>

            {/* Toggle */}
            <p className="text-center text-xs text-white/25 mt-8">
              {isSignUp ? "Already a member?" : "New to the future?"}{" "}
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError(null);
                  setSuccess(null);
                }}
                className="text-purple-400 hover:text-purple-300 font-bold underline-offset-4 hover:underline transition-all duration-200"
              >
                {isSignUp ? "Sign In" : "Get Started"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
