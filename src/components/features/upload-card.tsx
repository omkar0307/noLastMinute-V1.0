"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, FileText, X, Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadAssignment } from "@/lib/api/dashboard";

interface UploadCardProps {
  className?: string;
  onUploadSuccess?: () => void;
}

export default function UploadCard({ className, onUploadSuccess }: UploadCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form fields
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [deadline, setDeadline] = useState("");
  const [difficulty, setDifficulty] = useState(5);
  const [estimatedTime, setEstimatedTime] = useState(60);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    setSelectedFiles(files);
    setShowForm(true);
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
    if (files.length > 0) setShowForm(true);
  }, []);

  const removeFile = useCallback((index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleSubmit = async () => {
    if (!title || !subject || !deadline) {
      setError("Please fill in title, subject, and deadline");
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(null);

    try {
      await uploadAssignment({
        title,
        subject,
        deadline: new Date(deadline).toISOString(),
        difficulty,
        estimated_time: estimatedTime,
      });

      setSuccess("Assignment uploaded! AI is generating your tasks...");
      setTitle("");
      setSubject("");
      setDeadline("");
      setDifficulty(5);
      setEstimatedTime(60);
      setSelectedFiles([]);
      setShowForm(false);

      // Refresh parent data
      setTimeout(() => {
        onUploadSuccess?.();
        setSuccess(null);
      }, 2000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setError(message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={cn("glass rounded-2xl p-5", className)}>
      <h3 className="text-sm font-semibold text-white mb-3">Upload Assignment</h3>

      {/* Success message */}
      {success && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 size={14} />
          {success}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
          {error}
        </div>
      )}

      {/* Drop Zone */}
      {!showForm && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "relative flex flex-col items-center justify-center gap-3 py-8 px-4 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-300",
            isDragging
              ? "border-purple-accent bg-purple-accent/10"
              : "border-white/10 hover:border-white/20 hover:bg-white/[0.03]"
          )}
        >
          <div
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
              isDragging ? "bg-purple-accent/20" : "bg-white/[0.06]"
            )}
          >
            <Upload
              size={22}
              className={cn(
                "transition-colors",
                isDragging ? "text-purple-accent" : "text-white/40"
              )}
            />
          </div>
          <div className="text-center">
            <p className="text-sm text-white/60">
              <span className="text-purple-accent font-medium">
                Click to upload
              </span>{" "}
              or drag and drop
            </p>
            <p className="text-[11px] text-white/30 mt-1">
              PDF, DOCX, TXT up to 10MB
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.docx,.txt,.doc"
          />
        </div>
      )}

      {/* Assignment Form */}
      {showForm && (
        <div className="space-y-3">
          {/* Selected Files */}
          {selectedFiles.length > 0 && (
            <div className="space-y-2">
              {selectedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06]"
                >
                  <FileText size={16} className="text-purple-accent flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white/70 truncate">{file.name}</p>
                    <p className="text-[10px] text-white/30">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                    className="p-1 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white/60 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Form fields */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-white/35 uppercase tracking-[0.1em]">Title</label>
            <Input
              placeholder="e.g. Math Chapter 5"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 bg-white/[0.03] border-white/[0.08] text-white text-sm placeholder:text-white/15 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-white/35 uppercase tracking-[0.1em]">Subject</label>
            <Input
              placeholder="e.g. Mathematics"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="h-10 bg-white/[0.03] border-white/[0.08] text-white text-sm placeholder:text-white/15 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-white/35 uppercase tracking-[0.1em]">Deadline</label>
            <Input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="h-10 bg-white/[0.03] border-white/[0.08] text-white text-sm rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-white/35 uppercase tracking-[0.1em]">Difficulty (1-10)</label>
              <Input
                type="number"
                min={1}
                max={10}
                value={difficulty}
                onChange={(e) => setDifficulty(Number(e.target.value))}
                className="h-10 bg-white/[0.03] border-white/[0.08] text-white text-sm rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-white/35 uppercase tracking-[0.1em]">Est. Time (min)</label>
              <Input
                type="number"
                min={5}
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(Number(e.target.value))}
                className="h-10 bg-white/[0.03] border-white/[0.08] text-white text-sm rounded-xl"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              variant="ghost"
              onClick={() => { setShowForm(false); setSelectedFiles([]); }}
              className="flex-1 h-10 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/[0.06] text-sm"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isUploading}
              className="flex-1 h-10 gradient-primary text-white font-semibold rounded-xl text-sm shadow-lg shadow-purple-500/20 disabled:opacity-50"
            >
              {isUploading ? (
                <span className="flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin" />
                  Uploading...
                </span>
              ) : (
                "Upload"
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Quick create button when no form is shown */}
      {!showForm && (
        <Button
          onClick={() => setShowForm(true)}
          className="w-full mt-3 h-9 bg-white/[0.04] border border-white/[0.08] text-white/50 hover:text-white/80 hover:bg-white/[0.06] rounded-xl text-xs font-medium"
        >
          Or create manually
        </Button>
      )}
    </div>
  );
}
