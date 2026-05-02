import { useState } from "react";
import {
  useCreateEmotionalCheckin,
  useGenerateAgentPlan,
  getGetLatestEmotionalQueryKey,
} from "@workspace/api-client-react";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Send, Brain } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function EmotionalCheckin() {
  const [content, setContent] = useState("");
  const [stressLevel, setStressLevel] = useState([5]);
  const createCheckin = useCreateEmotionalCheckin();
  const generatePlan = useGenerateAgentPlan();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    createCheckin.mutate(
      { data: { content, stressLevel: stressLevel[0] } },
      {
        onSuccess: () => {
          setContent("");
          setStressLevel([5]);
          queryClient.invalidateQueries({ queryKey: getGetLatestEmotionalQueryKey() });

          toast({
            title: "Check-in logged",
            description: "Recalibrating protocol based on new psychological data…",
          });

          generatePlan.mutate(undefined, {
            onSuccess: () => {
              queryClient.invalidateQueries({ queryKey: ["/api/plan/today"] });
            },
          });
        },
      }
    );
  };

  const stressColor =
    stressLevel[0] <= 3
      ? "rgba(52,211,153,1)"
      : stressLevel[0] <= 6
      ? "rgba(251,191,36,1)"
      : "rgba(248,113,113,1)";

  const isSubmitting = createCheckin.isPending || generatePlan.isPending;

  return (
    <form onSubmit={handleSubmit} className="px-4 py-4 md:px-6 space-y-3 max-w-2xl mx-auto">
      {/* Label row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-3.5 w-3.5 text-white/30" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/40">
            Psychological Check-in
          </span>
        </div>
        <span
          className="text-xs font-bold px-2.5 py-0.5 rounded-full transition-all duration-300"
          style={{
            background: `${stressColor.replace(",1)", ",0.1)")}`,
            border: `1px solid ${stressColor.replace(",1)", ",0.3)")}`,
            color: stressColor,
          }}
        >
          Stress {stressLevel[0]}/10
        </span>
      </div>

      {/* Stress slider */}
      <div className="px-1">
        <Slider
          value={stressLevel}
          onValueChange={setStressLevel}
          max={10}
          min={1}
          step={1}
          className="py-1"
          data-testid="slider-stress"
        />
      </div>

      {/* Textarea + send button */}
      <div className="flex gap-2 items-end">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="How are you feeling today? Describe your mental state…"
          className="flex-1 min-h-[52px] max-h-[110px] text-sm resize-none leading-relaxed"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "16px",
            color: "rgba(255,255,255,0.85)",
            outline: "none",
          }}
          data-testid="input-journal"
        />
        <button
          type="submit"
          disabled={isSubmitting || !content.trim()}
          className="shrink-0 w-[52px] h-[52px] rounded-2xl flex items-center justify-center transition-all duration-200 disabled:opacity-40"
          style={{
            background: isSubmitting
              ? "rgba(34,211,238,0.05)"
              : "rgba(34,211,238,0.15)",
            border: "1px solid rgba(34,211,238,0.3)",
            color: "rgb(34,211,238)",
            boxShadow: isSubmitting ? "none" : "0 0 16px rgba(34,211,238,0.2)",
          }}
          data-testid="button-submit-checkin"
        >
          <Send className={`h-4 w-4 ${isSubmitting ? "animate-pulse" : ""}`} />
        </button>
      </div>
    </form>
  );
}
