import { useState } from "react";
import { useCreateEmotionalCheckin, useGenerateAgentPlan, getGetLatestEmotionalQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { MessageSquare, Send } from "lucide-react";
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

    createCheckin.mutate({ data: { content, stressLevel: stressLevel[0] } }, {
      onSuccess: () => {
        setContent("");
        setStressLevel([5]);
        queryClient.invalidateQueries({ queryKey: getGetLatestEmotionalQueryKey() });
        
        toast({
          title: "Check-in logged",
          description: "Recalibrating protocol based on new psychological data...",
        });

        // Trigger plan regeneration automatically
        generatePlan.mutate(undefined, {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/plan/today"] });
          }
        });
      }
    });
  };

  return (
    <Card className="border-border bg-card rounded-none h-full">
      <CardHeader className="border-b border-border p-4 bg-muted/30">
        <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary" /> Psychological Input
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6 flex flex-col h-full">
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-mono uppercase text-muted-foreground tracking-widest">Perceived Stress</label>
              <span className="text-sm font-mono text-primary bg-primary/10 px-2 py-0.5">{stressLevel[0]}/10</span>
            </div>
            <Slider 
              value={stressLevel} 
              onValueChange={setStressLevel} 
              max={10} 
              min={1} 
              step={1}
              className="py-2"
              data-testid="slider-stress"
            />
          </div>

          <div className="space-y-2 flex-1 flex flex-col">
            <label className="text-xs font-mono uppercase text-muted-foreground tracking-widest">Journal Context</label>
            <Textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Dump unstructured psychological data here..."
              className="flex-1 min-h-[120px] rounded-none bg-muted/20 border-border font-mono text-sm resize-none focus-visible:ring-1 focus-visible:ring-primary focus-visible:ring-offset-0"
              data-testid="input-journal"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 font-mono uppercase tracking-widest"
            disabled={createCheckin.isPending || !content.trim()}
            data-testid="button-submit-checkin"
          >
            {createCheckin.isPending ? (
              "Processing..."
            ) : (
              <><Send className="mr-2 h-4 w-4" /> Submit & Recalibrate</>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
