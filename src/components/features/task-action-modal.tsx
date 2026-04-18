"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Trash2, Clock, Calendar, Link as LinkIcon } from "lucide-react";
import { updateTaskStatus, deleteTask } from "@/lib/api/tasks";

interface TaskActionModalProps {
  task: any;
  isOpen: boolean;
  onClose: () => void;
  onActionComplete: () => void;
}

export function TaskActionModal({
  task,
  isOpen,
  onClose,
  onActionComplete,
}: TaskActionModalProps) {
  const [loading, setLoading] = useState(false);

  if (!task) return null;

  const handleToggleComplete = async () => {
    try {
      setLoading(true);
      const newStatus = task.status === "completed" ? "pending" : "completed";
      await updateTaskStatus(task.id, newStatus);
      onActionComplete();
      onClose();
    } catch (error) {
      console.error("Failed to update task:", error);
      alert("Failed to update task status");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      setLoading(true);
      await deleteTask(task.id);
      onActionComplete();
      onClose();
    } catch (error) {
      console.error("Failed to delete task:", error);
      alert("Failed to delete task");
    } finally {
      setLoading(false);
    }
  };

  const duration = task.start_time && task.end_time 
    ? Math.round((new Date(task.end_time).getTime() - new Date(task.start_time).getTime()) / 60000)
    : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-surface-2 border-white/[0.06]">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-purple-accent/10">
              <LinkIcon size={16} className="text-purple-accent" />
            </div>
            <span className="text-xs font-medium text-white/40 uppercase tracking-wider">Task Action</span>
          </div>
          <DialogTitle className="text-xl font-bold text-white">{task.title}</DialogTitle>
          <DialogDescription className="text-white/60">
            Manage your task status or remove it from your schedule.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
              <div className="flex items-center gap-2 text-white/40 mb-1">
                <Clock size={14} />
                <span className="text-[11px] font-medium uppercase">Duration</span>
              </div>
              <p className="text-sm font-semibold text-white">{duration} mins</p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
              <div className="flex items-center gap-2 text-white/40 mb-1">
                <Calendar size={14} />
                <span className="text-[11px] font-medium uppercase">Priority</span>
              </div>
              <p className="text-sm font-semibold text-white">{(task.priority_score * 100).toFixed(0)}%</p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-row gap-3 sm:justify-between items-center sm:gap-0">
          <Button
            variant="ghost"
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
            onClick={handleDelete}
            disabled={loading}
          >
            <Trash2 size={16} className="mr-2" />
            Delete
          </Button>
          
          <Button
            className={task.status === "completed" 
              ? "bg-white/10 hover:bg-white/20 text-white" 
              : "bg-purple-accent hover:bg-purple-700 text-white shadow-lg shadow-purple-500/20"
            }
            onClick={handleToggleComplete}
            disabled={loading}
          >
            <CheckCircle2 size={16} className="mr-2" />
            {task.status === "completed" ? "Mark Pending" : "Mark Complete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
