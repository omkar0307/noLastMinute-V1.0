// ============================================================
// No Last Minute — Type Definitions
// Aligned with Supabase DB schema
// ============================================================

export type Priority = "low" | "medium" | "high" | "urgent";

export type NotificationType = "deadline" | "suggestion" | "achievement";

export type TaskStatus = "pending" | "completed";

export interface Task {
  id: string;
  assignment_id: string;
  user_id: string;
  title: string;
  start_time: string;
  end_time: string;
  priority_score: number; // 0-1 float from DB
  status: TaskStatus;
  created_at?: string;
  // Derived fields for UI
  subject?: string;
  description?: string;
  priority?: Priority;
  progress?: number;
  deadline?: string;
}

export interface Assignment {
  id: string;
  user_id: string;
  title: string;
  subject: string;
  deadline: string;
  difficulty: number; // 1-10
  estimated_time: number;
  file_url?: string;
  created_at?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  created_at: string;
  // Derived for UI
  title?: string;
  read?: boolean;
  timestamp?: string;
}

export interface OnboardingStep {
  id: number;
  question: string;
  options: OnboardingOption[];
}

export interface OnboardingOption {
  id: string;
  label: string;
  description?: string;
  icon?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface StatCardData {
  title: string;
  value?: string | number;
  icon: string;
  trend?: {
    value: number;
    direction: "up" | "down";
  };
  loading?: boolean;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface CalendarEvent {
  id: string;
  task_id?: string;
  title: string;
  start_time: string;
  end_time: string;
  color?: string;
  subject?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name?: string;
  onboarding_answers?: Record<string, string>;
  behavior_profile?: Record<string, unknown> | null;
  created_at?: string;
}

export interface NotificationPreferences {
  deadlines: boolean;
  suggestions: boolean;
  achievements: boolean;
  email_notifications: boolean;
}

export interface DashboardData {
  tasks: Task[];
  assignments: Assignment[];
  analytics: {
    tasks_completed: number;
    tasks_missed: number;
    avg_completion_time: number;
    streak: number;
  };
  notifications: Notification[];
}

export interface AnalyticsData {
  tasks_completed: number;
  tasks_missed: number;
  avg_completion_time: number;
  streak: number;
  weekly_activity: ChartDataPoint[];
  subject_breakdown: ChartDataPoint[];
  progress_trend: ChartDataPoint[];
}

/**
 * Map a priority_score (0-1) to a Priority label
 */
export function mapPriorityScore(score: number): Priority {
  if (score >= 0.8) return "urgent";
  if (score >= 0.6) return "high";
  if (score >= 0.3) return "medium";
  return "low";
}

/**
 * Normalize a DB notification to the UI format
 */
export function normalizeNotification(n: Notification): Notification {
  const titleMap: Record<NotificationType, string> = {
    deadline: "Deadline Reminder",
    suggestion: "AI Suggestion",
    achievement: "Achievement Unlocked",
  };
  return {
    ...n,
    title: n.title || titleMap[n.type] || "Notification",
    read: !n.is_read,
    timestamp: n.created_at,
  };
}

/**
 * Normalize a DB task to the UI format
 */
export function normalizeTask(task: Task, assignment?: Assignment): Task {
  return {
    ...task,
    priority: mapPriorityScore(task.priority_score),
    subject: assignment?.subject || task.subject || "General",
    deadline: task.end_time,
    progress: task.status === "completed" ? 100 : 0,
  };
}
