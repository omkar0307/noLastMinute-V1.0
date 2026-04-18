"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Trophy,
  CheckCircle2,
  Flame,
  BookOpen,
  Calendar,
  Star,
  TrendingUp,
} from "lucide-react";
import StatCard from "@/components/features/stat-card";
import ChartCard from "@/components/features/chart-card";
import { getAnalytics } from "@/lib/api/analytics";
import type { ChartDataPoint } from "@/lib/types";
import { usePathname } from "next/navigation";

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weeklyData, setWeeklyData] = useState<ChartDataPoint[]>([]);
  const [subjectData, setSubjectData] = useState<ChartDataPoint[]>([]);
  const [trendData, setTrendData] = useState<ChartDataPoint[]>([]);
  const [stats, setStats] = useState({
    weeklyScore: "—",
    tasksCompleted: 0,
    streak: "0 days",
    bestSubject: null as string | null,
    bestDay: null as string | null,
  });

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAnalytics();

      if (data) {
        setStats({
          weeklyScore: data.weekly_score != null ? `${data.weekly_score}%` : "—",
          tasksCompleted: data.tasks_completed || 0,
          streak: data.streak ? `${data.streak} days` : "0 days",
          bestSubject: data.best_subject || null,
          bestDay: data.best_day || null,
        });

        // Map backend → {name, value} for ChartCard
        // weekly_activity is primary, weekly_trend is fallback
        const activity = data.weekly_activity || data.weekly_trend || [];
        setWeeklyData(
          activity.map((d: any) => ({ name: d.day || d.name, value: d.completed ?? d.value ?? 0 }))
        );

        setSubjectData(
          (data.subject_breakdown || []).map((d: any) => ({
            name: d.subject || d.name || "General",
            value: d.total ?? d.count ?? d.value ?? 0,
          }))
        );

        setTrendData(
          (data.progress_trend || activity || []).map((d: any) => ({
            name: d.week || d.day || d.name,
            value: d.rate ?? (d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0) ?? d.value ?? 0,
          }))
        );
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load analytics";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/analytics") {
      fetchAnalytics();
    }
  }, [pathname, fetchAnalytics]);

  return (
    <div className="space-y-6 lg:space-y-8 max-w-7xl">
      {/* Error */}
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
          {error}
          <button onClick={fetchAnalytics} className="ml-3 underline hover:text-red-300">Retry</button>
        </div>
      )}

      {/* Top stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Weekly Score"
          value={loading ? undefined : stats.weeklyScore}
          icon={Trophy}
          loading={loading}
        />
        <StatCard
          title="Tasks Completed"
          value={loading ? undefined : stats.tasksCompleted}
          icon={CheckCircle2}
          loading={loading}
        />
        <StatCard
          title="Current Streak"
          value={loading ? undefined : stats.streak}
          icon={Flame}
          loading={loading}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <ChartCard
          title="Weekly Activity"
          type="bar"
          data={weeklyData}
          loading={loading}
          className="lg:col-span-1"
        />
        <ChartCard
          title="Subject Breakdown"
          type="pie"
          data={subjectData}
          loading={loading}
          className="lg:col-span-1"
        />
        <ChartCard
          title="Progress Trend"
          type="area"
          data={trendData}
          loading={loading}
          className="lg:col-span-1"
        />
      </div>

      {/* Insight cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Best Subject */}
        <div className="glass rounded-2xl p-6 hover:bg-white/[0.08] transition-all duration-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
              <BookOpen size={20} className="text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Best Subject</h3>
              <p className="text-xs text-white/30">Highest completion rate</p>
            </div>
          </div>
          {loading ? (
            <div className="space-y-2">
              <div className="h-6 w-32 rounded bg-white/[0.06] animate-pulse" />
              <div className="h-4 w-24 rounded bg-white/[0.04] animate-pulse" />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center">
                <Star size={20} className={stats.bestSubject ? "text-emerald-400" : "text-white/15"} />
              </div>
              <div>
                <p className="text-sm text-white/40">
                  {stats.bestSubject || "No data yet"}
                </p>
                <p className="text-xs text-white/20">
                  {stats.bestSubject ? "Keep it up!" : "Complete tasks to see insights"}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Best Day */}
        <div className="glass rounded-2xl p-6 hover:bg-white/[0.08] transition-all duration-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center">
              <Calendar size={20} className="text-blue-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Most Productive Day
              </h3>
              <p className="text-xs text-white/30">Your peak performance day</p>
            </div>
          </div>
          {loading ? (
            <div className="space-y-2">
              <div className="h-6 w-32 rounded bg-white/[0.06] animate-pulse" />
              <div className="h-4 w-24 rounded bg-white/[0.04] animate-pulse" />
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center">
                <TrendingUp size={20} className={stats.bestDay ? "text-blue-400" : "text-white/15"} />
              </div>
              <div>
                <p className="text-sm text-white/40">
                  {stats.bestDay || "No data yet"}
                </p>
                <p className="text-xs text-white/20">
                  {stats.bestDay ? "Peak performance!" : "Track tasks to discover your best day"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
