import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeSpeed,
  formatSpeedLabel,
  sliderToSpeed,
  speedToSlider,
  SPEED_MIN,
  SPEED_MAX,
} from "../../src/autoScrollController.js";

const SPEED_SPAN = SPEED_MAX - SPEED_MIN;
const SPEED_MID = SPEED_MIN + SPEED_SPAN * Math.pow(0.5, 3);

test("saved speed is clamped but not snapped", () => {
  assert.equal(normalizeSpeed("16.113112450912393"), 16.113112450912393);
  assert.equal(normalizeSpeed(20), 20);
  assert.equal(normalizeSpeed(0.4), 20);
  assert.equal(normalizeSpeed(0), 20);
  assert.equal(normalizeSpeed(500), SPEED_MAX);
  assert.equal(normalizeSpeed("junk", 20), 20);
  assert.equal(normalizeSpeed(-1, 20), 20);
});

test("label: integers no decimals, else two", () => {
  assert.equal(formatSpeedLabel(16.113112450912393), "16.11 px/s");
  assert.equal(formatSpeedLabel(16), "16 px/s");
  assert.equal(formatSpeedLabel(16.1), "16.10 px/s");
  assert.equal(formatSpeedLabel(20), "20 px/s");
  assert.equal(formatSpeedLabel(21.224160000000005), "21.22 px/s");
  assert.equal(formatSpeedLabel(SPEED_MIN), "8 px/s");
});

test("cubic stretched map: endpoints and midpoint", () => {
  assert.equal(sliderToSpeed(0), SPEED_MIN);
  assert.equal(sliderToSpeed(1), SPEED_MAX);
  assert.equal(sliderToSpeed(0.5), SPEED_MID);
  assert.equal(speedToSlider(SPEED_MIN), 0);
  assert.equal(speedToSlider(SPEED_MAX), 1);
  assert.equal(sliderToSpeed(speedToSlider(20)), 20);
});

test("stretched cubic profile: power-of-three shape on span", () => {
  const atQuarter = sliderToSpeed(0.25);
  const expectedQuarter = SPEED_MIN + SPEED_SPAN * Math.pow(0.25, 3);
  assert.equal(atQuarter, expectedQuarter);
  assert.ok(atQuarter > SPEED_MIN);
  assert.ok(atQuarter < SPEED_MID);
});

test("fine steps near slider center are sub-4 px/s", () => {
  const mid = sliderToSpeed(0.5);
  const justRight = sliderToSpeed(0.51);
  const justLeft = sliderToSpeed(0.49);
  assert.equal(mid, SPEED_MID);
  assert.ok(justRight > mid);
  assert.ok(justLeft < mid);
  assert.ok(justRight - mid < 2);
  assert.ok(mid - justLeft < 2);
  assert.ok(Math.abs(justRight - mid) < 4);
  assert.ok(Math.abs(mid - justLeft) < 4);
});

test("a saved 20 px/s maps below slider center (default reading speed)", () => {
  assert.ok(speedToSlider(normalizeSpeed(20)) < 0.5);
  assert.ok(speedToSlider(normalizeSpeed(20)) > 0.4);
});