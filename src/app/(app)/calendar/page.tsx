"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  ListChecks,
  CheckCircle2,
  Calendar as CalendarIcon,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import StatCard from "@/components/features/stat-card";
import { getCalendar } from "@/lib/api/calendar";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { TaskActionModal } from "@/components/features/task-action-modal";
import { usePathname } from "next/navigation";

// Matches the edge function response shape
interface CalendarTask {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  status: "pending" | "completed";
  priority_score: number;
  assignments?: {
    title: string;
    subject: string;
    deadline: string;
    difficulty: number;
  };
}

interface CalendarDay {
  date: string; // "YYYY-MM-DD"
  tasks: CalendarTask[];
  completed: number;
  pending: number;
  total: number;
}

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6AM–10PM

function getDaysOfWeek(baseDate: Date): Date[] {
  const startOfWeek = new Date(baseDate);
  const day = startOfWeek.getDay();
  startOfWeek.setDate(startOfWeek.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(d.getDate() + i);
    return d;
  });
}

function formatDayShort(date: Date): string {
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

function formatDayNum(date: Date): string {
  return date.getDate().toString();
}

function isToday(date: Date): boolean {
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

function getEventColor(subject?: string): string {
  const colors = [
    "bg-purple-500/20 border-purple-500/30 text-purple-300",
    "bg-blue-500/20 border-blue-500/30 text-blue-300",
    "bg-emerald-500/20 border-emerald-500/30 text-emerald-300",
    "bg-amber-500/20 border-amber-500/30 text-amber-300",
    "bg-pink-500/20 border-pink-500/30 text-pink-300",
  ];
  if (!subject) return colors[0];
  const hash = subject.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<CalendarTask | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const days = useMemo(() => getDaysOfWeek(currentDate), [currentDate]);

  const fetchCalendar = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getCalendar();
      const entries = result?.calendar ?? [];
      setCalendarDays(entries);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load calendar";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/calendar") {
      fetchCalendar();
    }
  }, [pathname, fetchCalendar]);

  const navigateWeek = (direction: number) => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + direction * 7);
      return next;
    });
  };

  const monthYear = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const getEventsForSlot = (dayDate: Date, hour: number) => {
    const dateStr = dayDate.toISOString().slice(0, 10);
    const dayEntry = calendarDays.find((d) => d.date === dateStr);
    if (!dayEntry) return [];
    return dayEntry.tasks.filter((task) => {
      const start = new Date(task.start_time);
      return start.getHours() === hour;
    });
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayEntry = calendarDays.find((d) => d.date === todayStr);
  const todayTaskCount = todayEntry?.total ?? 0;
  const completedToday = todayEntry?.completed ?? 0;

  const handleTaskClick = (task: CalendarTask) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  return (
    <TooltipProvider>
      <div className="flex flex-col lg:flex-row gap-6 max-w-7xl">
        {/* Main calendar */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between glass rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <CalendarIcon size={20} className="text-purple-accent" />
              <h2 className="text-lg font-semibold text-white">{monthYear}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateWeek(-1)}
                className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/[0.06] transition-all"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-purple-accent bg-purple-accent/10 hover:bg-purple-accent/20 transition-all"
              >
                Today
              </button>
              <button
                onClick={() => navigateWeek(1)}
                className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/[0.06] transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
              {error}
              <button onClick={fetchCalendar} className="ml-3 underline hover:text-red-300">Retry</button>
            </div>
          )}

          <div className="glass rounded-2xl overflow-hidden">
            <div className="grid grid-cols-8 border-b border-white/[0.06]">
              <div className="p-3 text-center">
                <Clock size={14} className="text-white/20 mx-auto" />
              </div>
              {days.map((day, i) => (
                <div
                  key={i}
                  className={cn(
                    "p-3 text-center border-l border-white/[0.06]",
                    isToday(day) && "bg-purple-accent/5"
                  )}
                >
                  <p className="text-[11px] text-white/30 uppercase">
                    {formatDayShort(day)}
                  </p>
                  <p
                    className={cn(
                      "text-lg font-semibold mt-0.5",
                      isToday(day) ? "text-purple-accent" : "text-white/70"
                    )}
                  >
                    {formatDayNum(day)}
                  </p>
                </div>
              ))}
            </div>

            {loading && (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-6 h-6 text-purple-accent animate-spin" />
              </div>
            )}

            {!loading && (
              <div className="max-h-[500px] overflow-y-auto">
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    className="grid grid-cols-8 border-b border-white/[0.04] min-h-[52px]"
                  >
                    <div className="p-2 flex items-start justify-center">
                      <span className="text-[11px] text-white/20 font-mono">
                        {hour > 12
                          ? `${hour - 12} PM`
                          : hour === 12
                          ? "12 PM"
                          : `${hour} AM`}
                      </span>
                    </div>
                    {days.map((day, i) => {
                      const slotTasks = getEventsForSlot(day, hour);
                      return (
                        <div
                          key={i}
                          className="border-l border-white/[0.04] hover:bg-white/[0.02] transition-colors cursor-pointer relative p-0.5"
                        >
                          {slotTasks.map((task) => (
                            <Tooltip key={task.id}>
                              <TooltipTrigger>
                                <div
                                  onClick={() => handleTaskClick(task)}
                                  className={cn(
                                    "text-[10px] px-1.5 py-1 rounded-md border truncate mb-0.5 transition-all hover:scale-[1.02] active:scale-95",
                                    getEventColor(task.assignments?.subject),
                                    task.status === "completed" && "opacity-50 line-through grayscale-[0.5]"
                                  )}
                                >
                                  {task.title}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="flex flex-col gap-1 bg-surface-2 border-white/[0.08] shadow-2xl p-2.5 min-w-[160px]">
                                <p className="font-semibold text-white text-xs">{task.title}</p>
                                <div className="flex items-center gap-2 text-white/40 text-[10px]">
                                  <Clock size={10} />
                                  <span>
                                    {new Date(task.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    {" - "}
                                    {new Date(task.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span className={cn(
                                    "px-1.5 py-0.5 rounded-full text-[9px] font-bold uppercase",
                                    task.status === "completed" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
                                  )}>
                                    {task.status}
                                  </span>
                                  <span className="text-[9px] text-white/20 font-medium">
                                    Priority: {(task.priority_score * 100).toFixed(0)}%
                                  </span>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {!loading && calendarDays.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-center -mt-[200px] relative z-10 pointer-events-none">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.04] flex items-center justify-center mb-3 backdrop-blur-sm">
                  <CalendarIcon size={24} className="text-white/15" />
                </div>
                <p className="text-sm text-white/30 font-medium">No events scheduled</p>
                <p className="text-xs text-white/15 mt-1">Your time blocks will appear here</p>
              </div>
            )}
          </div>
        </div>

        <div className="w-full lg:w-72 space-y-4">
          <StatCard title="Today's Tasks" value={todayTaskCount} icon={ListChecks} />
          <StatCard title="Completed" value={completedToday} icon={CheckCircle2} />
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-purple-accent" />
              <h3 className="text-sm font-semibold text-white">Pro Tip</h3>
            </div>
            <p className="text-xs text-white/40 leading-relaxed">
              Try time-blocking your most important tasks during your peak productivity hours.
            </p>
          </div>
        </div>

        <TaskActionModal
          task={selectedTask}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onActionComplete={fetchCalendar}
        />
      </div>
    </TooltipProvider>
  );
}
