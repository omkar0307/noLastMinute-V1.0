"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Clock,
  Brain,
  Zap,
  Target,
  Timer,
  CalendarCheck,
  Hourglass,
  Focus,
  Gauge,
  Repeat,
  Shuffle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/components/providers/auth-provider";
import { callApi } from "@/lib/api";
import type { LucideIcon } from "lucide-react";

interface StepOption {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

interface Step {
  key: string;
  question: string;
  subtitle: string;
  options: StepOption[];
}

const steps: Step[] = [
  {
    key: "start_behavior",
    question: "When do you usually start assignments?",
    subtitle: "This helps AI understand your procrastination pattern",
    options: [
      {
        id: "immediately",
        label: "Immediately after receiving them",
        description: "I start right away, no delays",
        icon: Zap,
      },
      {
        id: "few_days_before",
        label: "A few days before deadline",
        description: "I give myself some buffer time",
        icon: CalendarCheck,
      },
      {
        id: "one_day_before",
        label: "1 day before deadline",
        description: "I work best under mild pressure",
        icon: Clock,
      },
      {
        id: "last_hours",
        label: "Last few hours",
        description: "I'm a classic last-minute person",
        icon: Hourglass,
      },
    ],
  },
  {
    key: "distraction_level",
    question: "How often do you get distracted while working?",
    subtitle: "AI will adjust task sizes based on your focus ability",
    options: [
      {
        id: "rarely",
        label: "Rarely",
        description: "I can stay focused for long periods",
        icon: Target,
      },
      {
        id: "sometimes",
        label: "Sometimes",
        description: "Occasional distractions, but manageable",
        icon: Focus,
      },
      {
        id: "often",
        label: "Often",
        description: "I frequently lose track of what I'm doing",
        icon: Brain,
      },
      {
        id: "very_frequently",
        label: "Very frequently",
        description: "I get distracted every few minutes",
        icon: Shuffle,
      },
    ],
  },
  {
    key: "time_estimation",
    question: "How accurate are you at estimating time for tasks?",
    subtitle: "AI will calibrate scheduling buffers for you",
    options: [
      {
        id: "very_accurate",
        label: "Very accurate",
        description: "My estimates are usually spot on",
        icon: CheckCircle2,
      },
      {
        id: "slightly_underestimate",
        label: "Slightly underestimate",
        description: "Tasks take a bit longer than I expect",
        icon: Timer,
      },
      {
        id: "often_underestimate",
        label: "Often underestimate",
        description: "I regularly run out of time",
        icon: Clock,
      },
      {
        id: "completely_inaccurate",
        label: "Completely inaccurate",
        description: "I have no idea how long things take",
        icon: AlertCircle,
      },
    ],
  },
  {
    key: "focus_duration",
    question: "What is your typical focus duration?",
    subtitle: "AI will break tasks into sessions that match your rhythm",
    options: [
      {
        id: "90_plus",
        label: "90+ minutes",
        description: "Deep work comes naturally to me",
        icon: Gauge,
      },
      {
        id: "45_60",
        label: "45–60 minutes",
        description: "Solid sessions with short breaks",
        icon: Timer,
      },
      {
        id: "20_30",
        label: "20–30 minutes",
        description: "I need frequent breaks to stay sharp",
        icon: Brain,
      },
      {
        id: "less_15",
        label: "Less than 15 minutes",
        description: "I struggle to maintain focus",
        icon: Zap,
      },
    ],
  },
  {
    key: "consistency",
    question: "How consistent are you with your schedule?",
    subtitle: "AI will adapt to your routine reliability",
    options: [
      {
        id: "very_consistent",
        label: "Very consistent",
        description: "I follow my plan almost perfectly",
        icon: CalendarCheck,
      },
      {
        id: "mostly_consistent",
        label: "Mostly consistent",
        description: "I stick to it most days with minor changes",
        icon: Repeat,
      },
      {
        id: "inconsistent",
        label: "Inconsistent",
        description: "My schedule varies a lot day to day",
        icon: Clock,
      },
      {
        id: "completely_random",
        label: "Completely random",
        description: "I have no fixed routine at all",
        icon: Shuffle,
      },
    ],
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { session, loading: authLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect if no session
  useEffect(() => {
    if (!authLoading && !session) {
      router.replace("/auth");
    }
  }, [session, authLoading, router]);

  const step = steps[currentStep];
  const totalSteps = steps.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const isLastStep = currentStep === totalSteps - 1;
  const currentSelection = selections[step.key];

  const handleSelect = (optionId: string) => {
    setSelections((prev) => ({ ...prev, [step.key]: optionId }));
  };

  const handleNext = async () => {
    if (isLastStep) {
      setIsSubmitting(true);
      setError(null);
      try {
        // Build structured behavior profile JSON
        const onboarding_answers: Record<string, string> = {};
        steps.forEach((s) => {
          onboarding_answers[s.key] = selections[s.key];
        });

        await callApi("create-profile", {
          method: "POST",
          body: JSON.stringify({ onboarding_answers }),
        });

        router.push("/dashboard");
      } catch {
        setError("Something went wrong. Try again.");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setError(null);
      setCurrentStep((prev) => prev - 1);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-1">
        <Loader2 className="w-8 h-8 text-purple-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-1 flex flex-col">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-purple-500/10 blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-blue-500/10 blur-[150px]" />
      </div>

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 lg:px-12 py-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="text-sm font-bold gradient-text">No Last Minute</span>
        </div>
        <span className="text-xs text-white/30">
          Step {currentStep + 1} of {totalSteps}
        </span>
      </div>

      {/* Progress bar */}
      <div className="relative z-10 px-6 lg:px-12">
        <Progress
          value={progress}
          className="h-1.5 bg-white/[0.06] [&>div]:gradient-primary [&>div]:transition-all [&>div]:duration-500"
        />
      </div>

      {/* Main content */}
      <div className="flex-1 relative z-10 flex items-center justify-center px-6 py-8 lg:py-12">
        <div className="w-full max-w-2xl animate-fade-in" key={currentStep}>
          {/* Question */}
          <div className="text-center mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold text-white mb-3 tracking-tight">
              {step.question}
            </h2>
            <p className="text-sm text-white/40">{step.subtitle}</p>
          </div>

          {/* Error toast */}
          {error && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400 text-center flex items-center justify-center gap-2">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {/* Options grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {step.options.map((option) => {
              const isSelected = currentSelection === option.id;
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  onClick={() => handleSelect(option.id)}
                  className={cn(
                    "flex items-start gap-4 p-5 rounded-2xl text-left transition-all duration-300",
                    "border hover:scale-[1.02]",
                    isSelected
                      ? "bg-gradient-to-br from-purple-accent/15 to-blue-accent/10 border-purple-accent/40 shadow-lg shadow-purple-500/10"
                      : "glass border-white/[0.06] hover:bg-white/[0.06]"
                  )}
                >
                  <div
                    className={cn(
                      "flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-colors",
                      isSelected
                        ? "bg-purple-accent/20"
                        : "bg-white/[0.06]"
                    )}
                  >
                    <Icon
                      size={20}
                      className={cn(
                        "transition-colors",
                        isSelected ? "text-purple-accent" : "text-white/40"
                      )}
                    />
                  </div>
                  <div>
                    <h3
                      className={cn(
                        "text-sm font-semibold mb-0.5 transition-colors",
                        isSelected ? "text-white" : "text-white/70"
                      )}
                    >
                      {option.label}
                    </h3>
                    <p className="text-xs text-white/30 leading-relaxed">
                      {option.description}
                    </p>
                  </div>
                  {isSelected && (
                    <CheckCircle2
                      size={18}
                      className="flex-shrink-0 text-purple-accent ml-auto mt-1"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-10">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="text-white/40 hover:text-white/70 hover:bg-white/[0.06] rounded-xl disabled:opacity-20"
            >
              <ArrowLeft size={16} className="mr-2" />
              Back
            </Button>

            <Button
              onClick={handleNext}
              disabled={!currentSelection || isSubmitting}
              className={cn(
                "rounded-xl px-6 font-semibold shadow-lg transition-all",
                currentSelection && !isSubmitting
                  ? "gradient-primary text-white shadow-purple-500/20 hover:opacity-90"
                  : "bg-white/[0.06] text-white/30"
              )}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  Analyzing your productivity pattern...
                </span>
              ) : (
                <>
                  {isLastStep ? "Get Started" : "Next"}
                  <ArrowRight size={16} className="ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
