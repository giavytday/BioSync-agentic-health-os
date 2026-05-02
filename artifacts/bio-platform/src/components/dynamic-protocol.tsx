import { useGetTodayPlan, useGenerateAgentPlan, getGetTodayPlanQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, RefreshCw, Dumbbell, Apple, Moon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

export function DynamicProtocol() {
  const { data: plan, isLoading } = useGetTodayPlan();
  const generatePlan = useGenerateAgentPlan();
  const queryClient = useQueryClient();

  const handleGenerate = () => {
    generatePlan.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTodayPlanQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  if (isLoading) {
    return <Skeleton className="h-96 bg-card border-border border" />;
  }

  const isProcessing = generatePlan.isPending;

  return (
    <Card className="border-border bg-card rounded-none h-full flex flex-col relative overflow-hidden">
      <AnimatePresence>
        {isProcessing && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center"
          >
            <Bot className="h-12 w-12 text-primary animate-pulse mb-4" />
            <p className="font-mono text-primary text-sm uppercase tracking-widest animate-pulse">Recalibrating Protocol...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <CardHeader className="border-b border-border p-4 bg-muted/30 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center gap-2">
          <Bot className="h-4 w-4 text-primary" /> AI Protocol Override
        </CardTitle>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleGenerate} 
          disabled={isProcessing}
          className="h-8 rounded-none border-border hover:bg-primary/20 hover:text-primary transition-colors text-xs font-mono"
          data-testid="button-run-ai"
        >
          <RefreshCw className={`mr-2 h-3 w-3 ${isProcessing ? 'animate-spin' : ''}`} /> 
          Run Supervisor
        </Button>
      </CardHeader>
      
      <CardContent className="p-0 flex-1 overflow-y-auto">
        {!plan ? (
          <div className="p-8 text-center h-full flex flex-col items-center justify-center">
            <Bot className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-mono mb-2">No Protocol Active</h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              Run the AI Health Supervisor to generate your optimized daily plan based on current telemetry.
            </p>
            <Button 
              className="rounded-none bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleGenerate}
              data-testid="button-generate-initial-plan"
            >
              Generate AI Plan
            </Button>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="p-4 bg-accent/10 border-b border-accent/20">
              <p className="text-xs text-accent-foreground uppercase tracking-widest font-mono mb-2 flex items-center gap-2">
                Supervisor Rationale
              </p>
              <p className="text-sm text-foreground/90 font-mono leading-relaxed">
                "{plan.supervisorRationale}"
              </p>
            </div>

            <div className="flex-1 p-6 space-y-8">
              <ProtocolBlock 
                icon={<Dumbbell className="h-4 w-4" />}
                title="Exercise"
                original={plan.originalExercise}
                adjusted={plan.adjustedExercise}
                changed={plan.exerciseChanged}
                colorClass="text-chart-2"
                bgClass="bg-chart-2/10"
                borderClass="border-chart-2/20"
              />

              <ProtocolBlock 
                icon={<Apple className="h-4 w-4" />}
                title="Diet"
                original={plan.originalDiet}
                adjusted={plan.adjustedDiet}
                changed={plan.dietChanged}
                colorClass="text-chart-3"
                bgClass="bg-chart-3/10"
                borderClass="border-chart-3/20"
              />

              <ProtocolBlock 
                icon={<Moon className="h-4 w-4" />}
                title="Rest"
                original={plan.originalRest}
                adjusted={plan.adjustedRest}
                changed={plan.restChanged}
                colorClass="text-chart-1"
                bgClass="bg-chart-1/10"
                borderClass="border-chart-1/20"
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ProtocolBlock({ icon, title, original, adjusted, changed, colorClass, bgClass, borderClass }: any) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <div className={`p-1.5 ${bgClass} ${colorClass} border ${borderClass}`}>
          {icon}
        </div>
        <h4 className="text-sm font-mono uppercase tracking-widest text-muted-foreground">{title}</h4>
        {changed && (
          <span className="ml-auto text-[10px] font-mono uppercase bg-destructive/20 text-destructive px-2 py-0.5 border border-destructive/30 animate-pulse">
            OVERRIDDEN
          </span>
        )}
      </div>
      
      <div className="pl-9 space-y-2">
        {changed ? (
          <>
            <div className="relative">
              <div className="absolute inset-0 top-1/2 h-px bg-muted-foreground/50 -rotate-1 pointer-events-none"></div>
              <p className="text-sm text-muted-foreground font-mono opacity-50">{original}</p>
            </div>
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`p-3 border-l-2 ${borderClass} bg-muted/30`}
            >
              <p className={`text-sm font-mono ${colorClass}`}>{adjusted}</p>
            </motion.div>
          </>
        ) : (
          <p className="text-sm text-foreground font-mono">{original}</p>
        )}
      </div>
    </div>
  );
}
