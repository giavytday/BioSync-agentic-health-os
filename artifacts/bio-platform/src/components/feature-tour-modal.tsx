import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ShieldCheck,
  Activity,
  LineChart,
  Cpu,
} from "lucide-react";

// ── Tour slide data ───────────────────────────────────────────────────────────

type Slide = {
  title:          string;
  description:    string;
  icon:           React.ReactNode;
  highlightColor: string;
  glowRgb:        string;
};

const SLIDES: Slide[] = [
  {
    title:          "Meet Genie.",
    description:    "Your proprietary health AI. Genie doesn't just read your data; it acts on it, synthesizing your biometric telemetry to actively manage your physiology.",
    icon:           <Sparkles className="w-10 h-10" />,
    highlightColor: "rgba(34,211,238,1)",
    glowRgb:        "34,211,238",
  },
  {
    title:          "The Gatekeeper.",
    description:    "Wearables are blind to mental burnout. Every morning, you'll log your subjective state before we reveal your hard telemetry, closing the gap between how you feel and what the sensors say.",
    icon:           <ShieldCheck className="w-10 h-10" />,
    highlightColor: "rgba(52,211,153,1)",
    glowRgb:        "52,211,153",
  },
  {
    title:          "Dynamic Overrides.",
    description:    "No more rigid workout plans. If your HRV crashes, Genie will automatically rewrite your training and diet protocols for the day to prioritize CNS recovery.",
    icon:           <Activity className="w-10 h-10" />,
    highlightColor: "rgba(251,113,133,1)",
    glowRgb:        "251,113,133",
  },
  {
    title:          "Actuarial Forecasting.",
    description:    "Stop reacting to burnout. Our predictive engine maps your metabolic trajectory 10 days into the future, catching overtraining before it happens.",
    icon:           <LineChart className="w-10 h-10" />,
    highlightColor: "rgba(167,139,250,1)",
    glowRgb:        "167,139,250",
  },
  {
    title:          "Hardware Ecosystem.",
    description:    "Connect Apple Health, Oura, and more. BioSync becomes the command center for your entire hardware ecosystem.",
    icon:           <Cpu className="w-10 h-10" />,
    highlightColor: "rgba(251,191,36,1)",
    glowRgb:        "251,191,36",
  },
];

// ── Directional slide variants ────────────────────────────────────────────────

const slideVariants = {
  enter: (dir: number) => ({
    x:       dir >= 0 ? 260 : -260,
    opacity: 0,
    scale:   0.96,
  }),
  center: {
    x:          0,
    opacity:    1,
    scale:      1,
    transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
  },
  exit: (dir: number) => ({
    x:          dir >= 0 ? -260 : 260,
    opacity:    0,
    scale:      0.96,
    transition: { duration: 0.32, ease: [0.4, 0, 1, 1] },
  }),
};

// ── Main export ───────────────────────────────────────────────────────────────

export function FeatureTourModal({ onComplete }: { onComplete: () => void }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction,    setDirection]    = useState(1);

  const slide     = SLIDES[currentSlide];
  const isLast    = currentSlide === SLIDES.length - 1;
  const isFirst   = currentSlide === 0;

  function goNext() {
    if (isLast) { onComplete(); return; }
    setDirection(1);
    setCurrentSlide((s) => s + 1);
  }

  function goPrev() {
    if (isFirst) return;
    setDirection(-1);
    setCurrentSlide((s) => s - 1);
  }

  function skip() { onComplete(); }

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{
        zIndex:               300,
        background:           "rgba(0,0,0,0.82)",
        backdropFilter:       "blur(48px) saturate(1.3)",
        WebkitBackdropFilter: "blur(48px) saturate(1.3)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{    opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* Ambient colour orb — shifts per slide */}
      <motion.div
        key={`orb-${currentSlide}`}
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{    opacity: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full blur-[140px]"
          style={{ background: `radial-gradient(circle, rgba(${slide.glowRgb},0.12) 0%, transparent 70%)` }}
        />
      </motion.div>

      {/* Glass card */}
      <motion.div
        className="relative w-full max-w-md overflow-hidden"
        style={{
          background:           "rgba(255,255,255,0.04)",
          backdropFilter:       "blur(48px) saturate(1.5)",
          WebkitBackdropFilter: "blur(48px) saturate(1.5)",
          border:               "1px solid rgba(255,255,255,0.1)",
          borderTopColor:       `rgba(${slide.glowRgb},0.35)`,
          borderRadius:         "2rem",
          padding:              "2.5rem 2rem 2rem",
          boxShadow:            `0 40px 100px rgba(0,0,0,0.65), 0 0 60px rgba(${slide.glowRgb},0.08), inset 0 1px 0 rgba(255,255,255,0.07)`,
          transition:           "border-top-color 0.5s ease, box-shadow 0.5s ease",
        }}
        initial={{ opacity: 0, y: 32, scale: 0.97 }}
        animate={{ opacity: 1, y: 0,  scale: 1    }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Scanning line */}
        <div className="absolute inset-x-0 top-0 h-px pointer-events-none overflow-hidden rounded-t-[2rem]">
          <motion.div
            className="h-full w-1/3"
            style={{ background: `linear-gradient(90deg, transparent, rgba(${slide.glowRgb},0.55), transparent)` }}
            animate={{ x: ["-100%", "400%"] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.8 }}
          />
        </div>

        {/* Step indicator */}
        <p
          className="text-[10px] font-bold uppercase tracking-[0.2em] mb-8 text-center"
          style={{ color: `rgba(${slide.glowRgb},0.55)` }}
        >
          {currentSlide + 1} of {SLIDES.length}
        </p>

        {/* Animated slide content */}
        <div className="relative overflow-hidden" style={{ minHeight: "288px" }}>
          <AnimatePresence custom={direction} mode="popLayout">
            <motion.div
              key={currentSlide}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex flex-col items-center text-center gap-6"
            >
              {/* Icon */}
              <div
                className="w-24 h-24 rounded-[28px] flex items-center justify-center shrink-0"
                style={{
                  background: `radial-gradient(135deg at 30% 30%, rgba(${slide.glowRgb},0.18), rgba(${slide.glowRgb},0.06))`,
                  border:     `1px solid rgba(${slide.glowRgb},0.3)`,
                  boxShadow:  `0 0 40px rgba(${slide.glowRgb},0.22), inset 0 1px 0 rgba(255,255,255,0.08)`,
                  color:      slide.highlightColor,
                  filter:     `drop-shadow(0 0 18px rgba(${slide.glowRgb},0.55))`,
                }}
              >
                {slide.icon}
              </div>

              {/* Text */}
              <div className="px-1">
                <h2 className="text-2xl font-bold text-white mb-3 tracking-tight">
                  {slide.title}
                </h2>
                <p className="text-sm text-white/65 leading-relaxed">
                  {slide.description}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mt-8 mb-8">
          {SLIDES.map((_, i) => {
            const active = i === currentSlide;
            return (
              <button
                key={i}
                onClick={() => {
                  setDirection(i > currentSlide ? 1 : -1);
                  setCurrentSlide(i);
                }}
                className="transition-all duration-400 rounded-full"
                style={{
                  width:      active ? 28 : 8,
                  height:     8,
                  background: active ? slide.highlightColor : "rgba(255,255,255,0.18)",
                  boxShadow:  active ? `0 0 10px rgba(${slide.glowRgb},0.55)` : "none",
                }}
              />
            );
          })}
        </div>

        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          {/* Left: skip or back */}
          {isFirst ? (
            <button
              onClick={skip}
              className="text-xs font-medium text-white/35 hover:text-white/60 transition-colors duration-200 min-h-[44px] px-2"
            >
              Skip Tour
            </button>
          ) : (
            <button
              onClick={goPrev}
              className="flex items-center gap-1 text-xs font-medium text-white/35 hover:text-white/60 transition-colors duration-200 min-h-[44px] px-2"
            >
              ← Back
            </button>
          )}

          {/* Right: Next / Enter */}
          <motion.button
            onClick={goNext}
            className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-bold tracking-wide min-h-[48px] transition-shadow duration-300"
            style={{
              background: `linear-gradient(135deg, rgba(${slide.glowRgb},0.85), rgba(${slide.glowRgb},0.62))`,
              boxShadow:  `0 6px 28px rgba(${slide.glowRgb},0.38), 0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.22)`,
              color:      "rgba(7,9,18,0.92)",
              border:     "1px solid rgba(255,255,255,0.15)",
            }}
            whileTap={{ scale: 0.97 }}
          >
            {isLast ? "Enter BioSync OS" : "Next →"}
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
