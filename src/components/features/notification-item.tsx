"use client";

import { cn, getRelativeTime } from "@/lib/utils";
import type { Notification, NotificationType } from "@/lib/types";
import { Clock, AlertTriangle, Lightbulb, Trophy } from "lucide-react";

interface NotificationItemProps {
  notification: Notification;
  className?: string;
  onMarkRead?: (id: string) => void;
}

const typeConfig: Record<
  NotificationType,
  { icon: typeof Clock; color: string; bg: string; label: string }
> = {
  deadline: {
    icon: AlertTriangle,
    color: "text-red-400",
    bg: "bg-red-500/15 border-red-500/20",
    label: "Deadline",
  },
  suggestion: {
    icon: Lightbulb,
    color: "text-blue-400",
    bg: "bg-blue-500/15 border-blue-500/20",
    label: "Suggestion",
  },
  achievement: {
    icon: Trophy,
    color: "text-emerald-400",
    bg: "bg-emerald-500/15 border-emerald-500/20",
    label: "Achievement",
  },
};

export default function NotificationItem({
  notification,
  className,
  onMarkRead,
}: NotificationItemProps) {
  const config = typeConfig[notification.type];
  const Icon = config.icon;
  const isRead = notification.is_read || notification.read;

  const handleClick = () => {
    if (!isRead && onMarkRead) {
      onMarkRead(notification.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "flex items-start gap-4 px-5 py-4 rounded-2xl transition-all duration-200 cursor-pointer",
        "hover:bg-white/[0.06]",
        isRead ? "opacity-60" : "glass",
        className
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center",
          isRead ? "bg-white/[0.06]" : "bg-white/[0.08]"
        )}
      >
        <Icon size={18} className={config.color} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h4
            className={cn(
              "text-sm leading-snug",
              isRead
                ? "text-white/50 font-normal"
                : "text-white font-medium"
            )}
          >
            {notification.title || config.label}
          </h4>
          <span
            className={cn(
              "flex-shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-md border",
              config.bg,
              config.color
            )}
          >
            {config.label}
          </span>
        </div>

        {notification.message && (
          <p className="text-xs text-white/30 leading-relaxed mb-1.5 line-clamp-2">
            {notification.message}
          </p>
        )}

        <div className="flex items-center gap-1.5 text-white/25">
          <Clock size={11} />
          <span className="text-[11px]">
            {getRelativeTime(notification.timestamp || notification.created_at)}
          </span>
        </div>
      </div>

      {/* Unread indicator */}
      {!isRead && (
        <div className="flex-shrink-0 mt-2">
          <div className="w-2 h-2 rounded-full bg-purple-accent" />
        </div>
      )}
    </div>
  );
}

/**
 * Skeleton loader for NotificationItem
 */
export function NotificationItemSkeleton() {
  return (
    <div className="flex items-start gap-4 px-5 py-4 rounded-2xl">
      <div className="w-10 h-10 rounded-xl bg-white/[0.06] animate-pulse" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 rounded bg-white/[0.06] animate-pulse" />
        <div className="h-3 w-1/2 rounded bg-white/[0.04] animate-pulse" />
        <div className="h-3 w-20 rounded bg-white/[0.03] animate-pulse" />
      </div>
    </div>
  );
}
