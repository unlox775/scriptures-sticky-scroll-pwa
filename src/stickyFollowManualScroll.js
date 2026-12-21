// Thresholds for disabling sticky-follow during manual scroll (instant peak + 30s average).

export const SLOW_READING_THRESHOLD = 564;
export const STICKY_FOLLOW_FAST_SCROLL_DISABLE_PX_PER_SEC = 2700;

export function isAverageVelocityTooHigh(averageVelocity) {
  return averageVelocity > SLOW_READING_THRESHOLD;
}

/** Returns true when sticky-follow should drop due to fast *manual* scroll (auto-scroll exempt). */
export function shouldDisableStickyOnManualScroll(meta, followDecisionReason) {
  if (meta?.autoScrolling) return false;
  if (Math.abs(meta?.velocity ?? 0) > STICKY_FOLLOW_FAST_SCROLL_DISABLE_PX_PER_SEC) return true;
  if (followDecisionReason === "average_velocity_too_high") return true;
  return false;
}