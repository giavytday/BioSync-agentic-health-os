import { Router, type IRouter } from "express";

const router: IRouter = Router();

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Fixed positive-trend mock data: Day 1 = worst, Day 7 = peak
const TREND_DATA = [
  { hrv: 35,   recovery: 40, stress: 8.0 },
  { hrv: 40,   recovery: 48, stress: 7.2 },
  { hrv: 46,   recovery: 55, stress: 6.4 },
  { hrv: 51,   recovery: 63, stress: 5.5 },
  { hrv: 56,   recovery: 71, stress: 4.5 },
  { hrv: 61,   recovery: 78, stress: 3.7 },
  { hrv: 65,   recovery: 85, stress: 3.0 },
];

router.get("/history", (_req, res): void => {
  // Anchor today to the correct weekday label
  const today = new Date().getDay(); // 0=Sun … 6=Sat
  const data = TREND_DATA.map((d, i) => {
    const dayIndex = (today - (6 - i) + 7) % 7;
    return {
      day: DAY_LABELS[dayIndex],
      hrv: d.hrv,
      recovery: d.recovery,
      stress: d.stress,
    };
  });
  res.json(data);
});

export default router;
