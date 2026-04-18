"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import NotificationItem, { NotificationItemSkeleton } from "@/components/features/notification-item";
import { getNotifications, markNotificationRead } from "@/lib/api/notifications";
import { normalizeNotification } from "@/lib/types";
import type { Notification, NotificationType, NotificationPreferences } from "@/lib/types";

const filterTabs: { label: string; value: "all" | NotificationType }[] = [
  { label: "All", value: "all" },
  { label: "Deadlines", value: "deadline" },
  { label: "Suggestions", value: "suggestion" },
  { label: "Achievements", value: "achievement" },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeFilter, setActiveFilter] = useState<"all" | NotificationType>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [preferences, setPreferences] = useState<NotificationPreferences>({
    deadlines: true,
    suggestions: true,
    achievements: true,
    email_notifications: false,
  });

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getNotifications();
      const normalized = (data || []).map(normalizeNotification);
      setNotifications(normalized);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load notifications";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true, read: true } : n))
      );
    } catch {
      // Silent fail for mark-read
    }
  };

  const filteredNotifications =
    activeFilter === "all"
      ? notifications
      : notifications.filter((n) => n.type === activeFilter);

  const togglePreference = (key: keyof NotificationPreferences) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6 lg:space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Notifications
          </h1>
          <p className="text-sm text-white/40 mt-1">
            Stay updated on deadlines, suggestions, and achievements
          </p>
        </div>
        <div className="flex items-center gap-2 text-white/30">
          <Bell size={18} />
          <span className="text-sm">{unreadCount > 0 ? unreadCount : notifications.length}</span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error}
          <button onClick={fetchNotifications} className="ml-3 underline hover:text-red-300">Retry</button>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveFilter(tab.value)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200",
              activeFilter === tab.value
                ? "gradient-primary text-white shadow-lg shadow-purple-500/20"
                : "glass text-white/50 hover:text-white/70 hover:bg-white/[0.06]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification list */}
      <div className="glass rounded-2xl overflow-hidden">
        {loading ? (
          <div className="divide-y divide-white/[0.04]">
            <NotificationItemSkeleton />
            <NotificationItemSkeleton />
            <NotificationItemSkeleton />
            <NotificationItemSkeleton />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.04] flex items-center justify-center mb-4">
              <Inbox size={28} className="text-white/15" />
            </div>
            <h4 className="text-sm font-medium text-white/40 mb-1">
              No notifications
            </h4>
            <p className="text-xs text-white/20 max-w-xs">
              Notifications about deadlines, AI suggestions, and achievements
              will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {filteredNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onMarkRead={handleMarkRead}
              />
            ))}
          </div>
        )}
      </div>

      {/* Notification Preferences */}
      <div className="glass rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-white mb-5">
          Notification Preferences
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Deadline Reminders</p>
              <p className="text-xs text-white/30">Get notified before tasks are due</p>
            </div>
            <Switch
              checked={preferences.deadlines}
              onCheckedChange={() => togglePreference("deadlines")}
            />
          </div>
          <div className="h-px bg-white/[0.06]" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">AI Suggestions</p>
              <p className="text-xs text-white/30">
                Receive smart scheduling tips
              </p>
            </div>
            <Switch
              checked={preferences.suggestions}
              onCheckedChange={() => togglePreference("suggestions")}
            />
          </div>
          <div className="h-px bg-white/[0.06]" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Achievements</p>
              <p className="text-xs text-white/30">
                Celebrate your milestones
              </p>
            </div>
            <Switch
              checked={preferences.achievements}
              onCheckedChange={() => togglePreference("achievements")}
            />
          </div>
          <div className="h-px bg-white/[0.06]" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/70">Email Notifications</p>
              <p className="text-xs text-white/30">
                Also receive notifications via email
              </p>
            </div>
            <Switch
              checked={preferences.email_notifications}
              onCheckedChange={() => togglePreference("email_notifications")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
