"use client";

import { useState } from "react";
import { cn, getPriorityColor, getProgressGradient, formatShortDate } from "@/lib/utils";
import type { Task } from "@/lib/types";
import { Clock, Flag, CheckCircle2, Loader2 } from "lucide-react";
import { updateTaskStatus } from "@/lib/api/tasks";

interface TaskCardProps {
  task: Task;
  className?: string;
  onStatusChange?: () => void;
  onClick?: (task: Task) => void;
}

export default function TaskCard({ task, className, onStatusChange, onClick }: TaskCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [optimisticStatus, setOptimisticStatus] = useState(task.status);

  const handleComplete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (optimisticStatus === "completed" || isUpdating) return;

    // Optimistic update
    setOptimisticStatus("completed");
    setIsUpdating(true);

    try {
      await updateTaskStatus(task.id, "completed");
      onStatusChange?.();
    } catch {
      // Revert on failure
      setOptimisticStatus(task.status);
    } finally {
      setIsUpdating(false);
    }
  };

  const isCompleted = optimisticStatus === "completed";
  const progress = isCompleted ? 100 : (task.progress ?? 0);
  const priority = task.priority || "medium";

  return (
    <div
      onClick={() => onClick?.(task)}
      className={cn(
        "glass rounded-2xl p-5 transition-all duration-300 hover:bg-white/[0.08] hover:translate-y-[-2px] group cursor-pointer border border-white/0 hover:border-white/[0.06]",
        isCompleted && "opacity-60",
        className
      )}
    >
      {/* Top row: Title + Priority */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className={cn(
          "text-sm font-semibold leading-snug flex-1 group-hover:text-white/90 transition-colors",
          isCompleted ? "text-white/50 line-through" : "text-white"
        )}>
          {task.title}
        </h3>
        <span
          className={cn(
            "flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg border capitalize flex-shrink-0",
            getPriorityColor(priority)
          )}
        >
          <Flag size={10} />
          {priority}
        </span>
      </div>

      {/* Subject tag */}
      <div className="mb-4">
        <span className="inline-block text-[11px] font-medium px-2.5 py-1 rounded-lg bg-purple-accent/15 text-purple-accent border border-purple-accent/20">
          {task.subject || "General"}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] text-white/40">Progress</span>
          <span className="text-[11px] text-white/60 font-medium">
            {progress}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full bg-gradient-to-r transition-all duration-500",
              getProgressGradient(progress)
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Bottom row: Deadline + Complete button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-white/30">
          <Clock size={12} />
          <span className="text-[11px]">
            Due {formatShortDate(task.deadline || task.end_time)}
          </span>
        </div>
        <button
          onClick={handleComplete}
          disabled={isCompleted || isUpdating}
          className={cn(
            "flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg transition-all duration-200",
            isCompleted
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
              : "bg-white/[0.06] text-white/40 hover:text-emerald-400 hover:bg-emerald-500/10 border border-white/[0.08]"
          )}
        >
          {isUpdating ? (
            <Loader2 size={10} className="animate-spin" />
          ) : (
            <CheckCircle2 size={10} />
          )}
          {isCompleted ? "Done" : "Complete"}
        </button>
      </div>
    </div>
  );
}

/**
 * Loading skeleton for TaskCard
 */
export function TaskCardSkeleton() {
  return (
    <div className="glass rounded-2xl p-5 space-y-3">
      <div className="flex justify-between">
        <div className="h-4 w-3/5 rounded-md bg-white/[0.06] animate-pulse" />
        <div className="h-5 w-16 rounded-lg bg-white/[0.06] animate-pulse" />
      </div>
      <div className="h-5 w-20 rounded-lg bg-white/[0.04] animate-pulse" />
      <div className="space-y-1.5">
        <div className="h-1.5 w-full rounded-full bg-white/[0.06] animate-pulse" />
      </div>
      <div className="h-3 w-24 rounded bg-white/[0.04] animate-pulse" />
    </div>
  );
}
