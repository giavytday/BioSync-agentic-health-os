import { 
  useGetLatestBiometrics, 
  useListBiometrics, 
  useSimulateBiometrics,
  getGetLatestBiometricsQueryKey,
  getListBiometricsQueryKey,
  getGetDashboardSummaryQueryKey
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Play, Activity, Thermometer, Brain, HeartPulse, BatteryCharging } from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";

export function NervousSystemState() {
  const { data: latest, isLoading } = useGetLatestBiometrics();
  const { data: history } = useListBiometrics({ limit: 10 });
  const queryClient = useQueryClient();
  const simulate = useSimulateBiometrics();

  const handleSimulate = (scenario: "bad_sleep_high_stress" | "high_recovery" | "moderate" | "random") => {
    simulate.mutate({ data: { scenario } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetLatestBiometricsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListBiometricsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      }
    });
  };

  if (isLoading) {
    return <Skeleton className="h-96 bg-card border-border border" />;
  }

  if (!latest) {
    return (
      <Card className="border-border bg-card rounded-none h-full flex flex-col items-center justify-center p-8 text-center">
        <Activity className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-xl font-mono mb-2">No Biometric Data</h3>
        <p className="text-muted-foreground text-sm max-w-sm mb-6">
          System requires initial calibration. Connect biometric sensors or simulate data stream to begin.
        </p>
        <Button 
          variant="outline" 
          className="rounded-none border-primary text-primary hover:bg-primary/10"
          onClick={() => handleSimulate("random")}
          data-testid="button-simulate-initial"
        >
          <Play className="mr-2 h-4 w-4" /> Initialize Telemetry
        </Button>
      </Card>
    );
  }

  const hrvData = history?.map(h => ({ value: h.hrvScore })).reverse() || [];
  
  return (
    <Card className="border-border bg-card rounded-none h-full flex flex-col">
      <CardHeader className="border-b border-border p-4 bg-muted/30">
        <CardTitle className="text-sm font-mono uppercase tracking-widest flex items-center justify-between">
          <span className="flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /> Live Telemetry</span>
          <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 animate-pulse">ACTIVE</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 flex-1 flex flex-col gap-6">
        
        {/* HRV Hero Metric */}
        <div className="flex flex-col md:flex-row gap-6 items-end">
          <div className="flex-1">
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <HeartPulse className="h-3 w-3" /> Heart Rate Variability
            </p>
            <div className="text-5xl font-mono font-light text-foreground flex items-baseline gap-2">
              {latest.hrvScore} <span className="text-lg text-muted-foreground">ms</span>
            </div>
            <Progress value={Math.min((latest.hrvScore / 150) * 100, 100)} className="h-1 mt-3 bg-muted" indicatorClassName="bg-primary" />
          </div>
          
          <div className="h-16 w-full md:w-32 opacity-70">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hrvData}>
                <YAxis domain={['dataMin - 10', 'dataMax + 10']} hide />
                <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-6 mt-4">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <BatteryCharging className="h-3 w-3 text-chart-3" /> Recovery
            </p>
            <div className="text-2xl font-mono text-foreground">{latest.recoveryScore}/100</div>
            <Progress value={latest.recoveryScore} className="h-0.5 mt-2 bg-muted" indicatorClassName="bg-chart-3" />
          </div>
          
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <Brain className="h-3 w-3 text-chart-5" /> Stress Index
            </p>
            <div className="text-2xl font-mono text-foreground">{latest.stressIndex}/10</div>
            <Progress value={(latest.stressIndex / 10) * 100} className="h-0.5 mt-2 bg-muted" indicatorClassName="bg-chart-5" />
          </div>

          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <Activity className="h-3 w-3 text-chart-2" /> Resting HR
            </p>
            <div className="text-2xl font-mono text-foreground">{latest.restingHeartRate} <span className="text-sm text-muted-foreground">bpm</span></div>
          </div>
          
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
              <Thermometer className="h-3 w-3 text-chart-4" /> Glucose
            </p>
            <div className="text-2xl font-mono text-foreground">{latest.glucoseLevel} <span className="text-sm text-muted-foreground">mg/dL</span></div>
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">Simulation Controls</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <Button variant="outline" size="sm" className="rounded-none text-xs h-8 border-border hover:bg-chart-5 hover:text-white hover:border-chart-5 transition-colors" onClick={() => handleSimulate("bad_sleep_high_stress")} data-testid="button-sim-stress">High Stress</Button>
            <Button variant="outline" size="sm" className="rounded-none text-xs h-8 border-border hover:bg-chart-3 hover:text-white hover:border-chart-3 transition-colors" onClick={() => handleSimulate("high_recovery")} data-testid="button-sim-recovery">Recovery</Button>
            <Button variant="outline" size="sm" className="rounded-none text-xs h-8 border-border hover:bg-primary/20 hover:text-primary transition-colors" onClick={() => handleSimulate("moderate")} data-testid="button-sim-moderate">Moderate</Button>
            <Button variant="outline" size="sm" className="rounded-none text-xs h-8 border-border hover:bg-primary/20 hover:text-primary transition-colors" onClick={() => handleSimulate("random")} data-testid="button-sim-random">Random</Button>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
