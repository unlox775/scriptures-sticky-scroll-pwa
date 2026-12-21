import test from "node:test";
import assert from "node:assert/strict";
import {
  shouldDisableStickyOnManualScroll,
  isAverageVelocityTooHigh,
  SLOW_READING_THRESHOLD,
  STICKY_FOLLOW_FAST_SCROLL_DISABLE_PX_PER_SEC,
} from "../../src/stickyFollowManualScroll.js";

test("thresholds are 3x the previous main-branch values", () => {
  assert.equal(SLOW_READING_THRESHOLD, 188 * 3);
  assert.equal(STICKY_FOLLOW_FAST_SCROLL_DISABLE_PX_PER_SEC, 900 * 3);
});

test("moderate manual reading speeds keep sticky-follow", () => {
  const readingVelocity = 250;
  assert.ok(readingVelocity < STICKY_FOLLOW_FAST_SCROLL_DISABLE_PX_PER_SEC);
  assert.equal(
    shouldDisableStickyOnManualScroll({ velocity: readingVelocity, autoScrolling: false }, "ok"),
    false,
  );
  assert.equal(isAverageVelocityTooHigh(180), false);
});

test("genuinely fast manual fling still drops sticky-follow", () => {
  assert.equal(
    shouldDisableStickyOnManualScroll(
      { velocity: STICKY_FOLLOW_FAST_SCROLL_DISABLE_PX_PER_SEC + 50, autoScrolling: false },
      "ok",
    ),
    true,
  );
  assert.equal(isAverageVelocityTooHigh(SLOW_READING_THRESHOLD + 1), true);
  assert.equal(
    shouldDisableStickyOnManualScroll({ velocity: 100, autoScrolling: false }, "average_velocity_too_high"),
    true,
  );
});

test("auto-scroll never triggers manual sticky-drop", () => {
  assert.equal(
    shouldDisableStickyOnManualScroll(
      { velocity: STICKY_FOLLOW_FAST_SCROLL_DISABLE_PX_PER_SEC + 500, autoScrolling: true },
      "average_velocity_too_high",
    ),
    false,
  );
});