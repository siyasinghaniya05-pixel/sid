/**
 * Shared Motion Timing & Easing Configuration
 * -------------------------------------------
 * Single source of truth for animation durations, easings, and stagger delays.
 */
export type MotionLevel = "standard" | "rich";

export const MOTION_CONFIG = {
  durations: {
    fastMs: 180,
    normalMs: 250,
    panelMs: 300,
    slowMs: 420,
    fastSec: 0.18,
    normalSec: 0.25,
    panelSec: 0.3,
    slowSec: 0.42,
  },
  stagger: {
    tightMs: 60,
    cardMs: 80,
    stepMs: 150,
  },
  easing: {
    easeOutTuple: [0, 0, 0.2, 1] as const,
    cssEaseOut: "cubic-bezier(0, 0, 0.2, 1)",
  },
} as const;
