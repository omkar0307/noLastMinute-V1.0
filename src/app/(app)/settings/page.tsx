"use client";

import { useState, useEffect } from "react";
import { 
  User, 
  Bell, 
  Shield, 
  Smartphone,
  CreditCard,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/auth-provider";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [focusGoals, setFocusGoals] = useState(5);

  // Load user data on mount
  useEffect(() => {
    if (user) {
      setName(user.user_metadata?.name || "");
      // Load settings from users table
      supabase
        .from("users")
        .select("name")
        .eq("id", user.id)
        .single()
        .then(({ data }) => {
          if (data?.name) setName(data.name);
        });
    }
  }, [user]);

  const initials = name
    ? name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || "U";

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      // Update users table
      const { error: dbError } = await supabase
        .from("users")
        .update({ name })
        .eq("id", user?.id);

      if (dbError) throw dbError;

      // Update auth metadata
      await supabase.auth.updateUser({
        data: { name },
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to save";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-sm text-white/40 mt-1">Manage your account and app preferences</p>
      </div>

      {/* Success */}
      {success && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400">
          Settings saved successfully!
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Navigation Tabs (Vertical) */}
        <div className="space-y-1">
          <button className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium bg-purple-accent/10 text-purple-accent border border-purple-accent/20">
            <User size={18} />
            Profile
          </button>
          <button className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
            <Bell size={18} />
            Notifications
          </button>
          <button className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
            <Shield size={18} />
            Security
          </button>
          <button className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
            <CreditCard size={18} />
            Billing
          </button>
        </div>

        {/* Content Area */}
        <div className="md:col-span-3 space-y-6">
          {/* Profile Section */}
          <section className="glass rounded-3xl p-8 space-y-6">
            <div className="flex items-center gap-6">
              <div className="relative group">
                <Avatar className="w-24 h-24 border-2 border-white/10 group-hover:border-purple-accent/50 transition-all">
                  <AvatarFallback className="bg-gradient-to-br from-purple-accent to-blue-accent text-3xl font-bold text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <button className="absolute bottom-0 right-0 p-2 rounded-full gradient-primary text-white shadow-lg border-2 border-surface-2 group-hover:scale-110 transition-transform">
                  <Smartphone size={14} />
                </button>
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">{name || "User Name"}</h3>
                <p className="text-sm text-white/40">{user?.email || "user@example.com"}</p>
                <div className="flex gap-2 pt-2">
                  <span className="text-[10px] uppercase font-bold px-2 py-1 rounded-md bg-white/5 text-white/40 border border-white/10">Free Account</span>
                </div>
              </div>
            </div>

            <Separator className="bg-white/5" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-[0.1em]">Full Name</label>
                <Input
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 bg-white/[0.03] border-white/10 rounded-2xl focus:border-purple-accent/50 focus:ring-purple-accent/10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-[0.1em]">Email address</label>
                <Input
                  disabled
                  value={user?.email || ""}
                  placeholder="user@example.com"
                  className="h-12 bg-white/[0.01] border-white/5 text-white/20 rounded-2xl cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-[0.1em]">Focus Goals (Tasks / Day)</label>
              <Input
                type="number"
                value={focusGoals}
                onChange={(e) => setFocusGoals(Number(e.target.value))}
                className="h-12 bg-white/[0.03] border-white/10 rounded-2xl focus:border-purple-accent/50 focus:ring-purple-accent/10"
              />
            </div>
          </section>

          {/* Preferences Section */}
          <section className="glass rounded-3xl p-8 space-y-6">
            <h3 className="text-lg font-bold text-white">Appearance & Behavior</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/70">Dark Mode Only</p>
                  <p className="text-xs text-white/30 tracking-tight">Optimized for productivity and focus</p>
                </div>
                <Switch checked disabled className="data-[state=checked]:bg-purple-accent" />
              </div>

              <Separator className="bg-white/5" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/70">Smart AI Refresh</p>
                  <p className="text-xs text-white/30 tracking-tight">Auto-update schedule based on task performance</p>
                </div>
                <Switch defaultChecked className="data-[state=checked]:bg-purple-accent" />
              </div>

              <Separator className="bg-white/5" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/70">Haptic Feedback</p>
                  <p className="text-xs text-white/30 tracking-tight">Subtle vibrations on task completion</p>
                </div>
                <Switch defaultChecked className="data-[state=checked]:bg-purple-accent" />
              </div>
            </div>
          </section>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <Button variant="ghost" className="rounded-2xl text-white/40 hover:text-white/70 hover:bg-white/5">Cancel</Button>
            <Button 
                onClick={handleSave}
                disabled={isSaving}
                className="rounded-2xl gradient-primary text-white font-bold h-11 px-8 shadow-lg shadow-purple-500/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </span>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
