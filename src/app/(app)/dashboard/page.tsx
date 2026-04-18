"use client";

import { useState, useEffect, useCallback } from "react";
import { ListChecks, CheckCircle2, TrendingUp, Inbox } from "lucide-react";
import StatCard from "@/components/features/stat-card";
import UploadCard from "@/components/features/upload-card";
import TaskCard, { TaskCardSkeleton } from "@/components/features/task-card";
import ChartCard from "@/components/features/chart-card";
import { formatDate } from "@/lib/utils";
import { getDashboardData } from "@/lib/api/dashboard";
import { normalizeTask } from "@/lib/types";
import type { Task, ChartDataPoint } from "@/lib/types";
import { TaskActionModal } from "@/components/features/task-action-modal";
import { usePathname } from "next/navigation";

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [stats, setStats] = useState({
    activeTasks: 0,
    completedTasks: 0,
    avgProgress: "0%",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getDashboardData();

      // Tasks now come pre-flattened with subject from the backend
      const fetchedTasks: Task[] = (data?.tasks || []).map((t: any) =>
        normalizeTask({
          ...t,
          // subject is already flattened by the backend
          assignment_id: t.assignment_id || "",
          user_id: t.user_id || "",
          priority_score: t.priority_score ?? 0.5,
        })
      );
      setTasks(fetchedTasks);

      // Use real stats from backend (fallback to client-side count)
      const active = data?.active_tasks ?? fetchedTasks.filter((t) => t.status === "pending").length;
      const completed = data?.completed_tasks ?? fetchedTasks.filter((t) => t.status === "completed").length;
      const progress = data?.avg_progress ?? (fetchedTasks.length > 0
        ? Math.round((completed / fetchedTasks.length) * 100)
        : 0);

      setStats({
        activeTasks: active,
        completedTasks: completed,
        avgProgress: `${progress}%`,
      });

      // Chart data from analytics weekly_activity
      if (data?.analytics?.weekly_activity) {
        setChartData(
          data.analytics.weekly_activity.map((d: any) => ({
            name: d.day,
            value: d.completed,
          }))
        );
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load dashboard";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/dashboard") {
      fetchDashboard();
    }
  }, [pathname, fetchDashboard]);

  return (
    <div className="space-y-6 lg:space-y-8 max-w-7xl">
      {/* Header */}
      <div className="animate-slide-up">
        <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">
          Welcome Back 👋
        </h1>
        <p className="text-sm text-white/40 mt-1">{formatDate(new Date())}</p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error}
          <button onClick={fetchDashboard} className="ml-3 underline hover:text-red-300">
            Retry
          </button>
        </div>
      )}

      {/* Stats Grid — NO hardcoded trend badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Active Tasks"
          value={loading ? undefined : stats.activeTasks}
          icon={ListChecks}
          loading={loading}
        />
        <StatCard
          title="Completed Tasks"
          value={loading ? undefined : stats.completedTasks}
          icon={CheckCircle2}
          loading={loading}
        />
        <StatCard
          title="Avg Progress"
          value={loading ? undefined : stats.avgProgress}
          icon={TrendingUp}
          loading={loading}
        />
      </div>

      {/* Upload + Task List row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Upload Card */}
        <div className="lg:col-span-1">
          <UploadCard onUploadSuccess={fetchDashboard} />
        </div>

        {/* Task List */}
        <div className="lg:col-span-2 glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-semibold text-white">Your Tasks</h3>
            <span className="text-xs text-white/30">
              {tasks.length} total
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <TaskCardSkeleton />
              <TaskCardSkeleton />
              <TaskCardSkeleton />
              <TaskCardSkeleton />
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-2xl bg-white/[0.04] flex items-center justify-center mb-4">
                <Inbox size={28} className="text-white/15" />
              </div>
              <h4 className="text-sm font-medium text-white/40 mb-1">
                No tasks yet
              </h4>
              <p className="text-xs text-white/20 max-w-xs">
                Upload an assignment to get started with your AI-powered
                schedule.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStatusChange={fetchDashboard}
                  onClick={(t) => {
                    setSelectedTask(t);
                    setIsModalOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chart Section */}
      {chartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
          <ChartCard
            title="Weekly Progress"
            type="area"
            data={chartData}
            loading={loading}
          />
          <ChartCard
            title="Task Completion Trend"
            type="bar"
            data={chartData}
            loading={loading}
          />
        </div>
      )}

      <TaskActionModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onActionComplete={fetchDashboard}
      />
    </div>
  );
}
