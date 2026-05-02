import { useGetDashboardSummary } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Heart, Moon, Zap } from "lucide-react";
import { motion } from "framer-motion";

export function DashboardSummary() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-24 bg-muted border-border border" />
        ))}
      </div>
    );
  }

  if (!summary) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4"
    >
      <Card className="border-border bg-card rounded-none rounded-tl-lg">
        <CardContent className="p-4 flex flex-col justify-center">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
            <Zap className="h-3 w-3 text-chart-4" /> System Score
          </p>
          <div className="text-3xl font-mono tracking-tight font-light flex items-baseline gap-2">
            {summary.nervousSystemScore}
            <span className="text-xs text-muted-foreground uppercase tracking-widest">{summary.trend}</span>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-border bg-card rounded-none">
        <CardContent className="p-4 flex flex-col justify-center">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
            <Activity className="h-3 w-3 text-primary" /> State
          </p>
          <div className="text-lg font-mono tracking-tight text-primary">
            {summary.nervousSystemState}
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-border bg-card rounded-none">
        <CardContent className="p-4 flex flex-col justify-center">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
            <Heart className="h-3 w-3 text-chart-5" /> 7D Avg HRV
          </p>
          <div className="text-2xl font-mono tracking-tight font-light">
            {summary.avgHrv7Days}<span className="text-sm text-muted-foreground ml-1">ms</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card rounded-none">
        <CardContent className="p-4 flex flex-col justify-center">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
            <Moon className="h-3 w-3 text-chart-2" /> 7D Avg Sleep
          </p>
          <div className="text-2xl font-mono tracking-tight font-light">
            {summary.avgSleep7Days}<span className="text-sm text-muted-foreground ml-1">/100</span>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-border bg-card rounded-none rounded-tr-lg col-span-2 lg:col-span-1">
        <CardContent className="p-4 flex flex-col justify-center">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-2">
            <Activity className="h-3 w-3 text-chart-3" /> 7D Avg Recovery
          </p>
          <div className="text-2xl font-mono tracking-tight font-light">
            {summary.avgRecovery7Days}<span className="text-sm text-muted-foreground ml-1">/100</span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
