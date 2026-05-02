import { DashboardSummary } from "@/components/dashboard-summary";
import { NervousSystemState } from "@/components/nervous-system-state";
import { DynamicProtocol } from "@/components/dynamic-protocol";
import { EmotionalCheckin } from "@/components/emotional-checkin";
import { Terminal } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground p-4 md:p-8 font-sans selection:bg-primary selection:text-primary-foreground overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-border">
          <div>
            <h1 className="text-2xl md:text-3xl font-mono tracking-tighter uppercase flex items-center gap-3">
              <Terminal className="h-6 w-6 text-primary" />
              Bio-Individuality <span className="text-muted-foreground">OS</span>
            </h1>
            <p className="text-sm font-mono text-muted-foreground tracking-widest mt-1">v0.1.0-alpha // Telemetry Active</p>
          </div>
          <div className="flex gap-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse delay-75" />
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse delay-150" />
          </div>
        </header>

        {/* Top Summary Row */}
        <DashboardSummary />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Vitals & Inputs */}
          <div className="lg:col-span-5 space-y-8 flex flex-col h-full">
            <div className="flex-1">
              <NervousSystemState />
            </div>
            <div className="flex-none">
              <EmotionalCheckin />
            </div>
          </div>

          {/* Right Column: AI Protocol */}
          <div className="lg:col-span-7 h-full">
            <DynamicProtocol />
          </div>
          
        </div>
      </div>
    </div>
  );
}
