/**
 * Golden regression tests for roof pitch / rafter math.
 * Run: npm run test:golden
 *
 * Edges: 0 run guard, 4/12 ≈ 18.43°, 6/12 ≈ 26.57°,
 * 22.5° → pitch ≈ 4.97/12, multiplier checks.
 */
import {
  fromRiseRun,
  fromPitchX12,
  fromAngleDegrees,
  fromSlopePercent,
  rafterWithHorizontalOverhang,
  pitchChart,
  DEFAULT_RUN,
  round,
} from "../src/lib/roofPitch.ts";

let failed = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failed++;
  } else {
    console.log("ok:", msg);
  }
}

function approx(a, b, eps = 1e-6) {
  return Math.abs(a - b) <= eps;
}

// --- Zero / invalid run guard ---
{
  assert(fromRiseRun(4, 0) === null, "rise+run with run=0 → null");
  assert(fromRiseRun(4, -1) === null, "rise+run with run=-1 → null");
  assert(fromRiseRun(-1, 12) === null, "negative rise → null");
  assert(fromPitchX12(4, 0) === null, "pitch with run=0 → null");
  assert(fromAngleDegrees(22.5, 0) === null, "angle with run=0 → null");
  assert(fromSlopePercent(50, 0) === null, "slope% with run=0 → null");
  assert(fromAngleDegrees(90, 12) === null, "90° angle → null (undefined rise)");
  assert(fromAngleDegrees(-5, 12) === null, "negative angle → null");
}

// --- 4/12 golden ---
{
  const p = fromPitchX12(4, 12);
  assert(p !== null, "4/12 exists");
  assert(p.rise === 4 && p.run === 12, "4/12 → rise=4 run=12");
  assert(approx(p.degrees, 18.43494882, 1e-4), "4/12 angle ≈ 18.43°");
  assert(approx(p.slopePercent, 33.333333, 1e-4), "4/12 slope% ≈ 33.333%");
  assert(approx(p.rafterLength, Math.sqrt(16 + 144), 1e-9), "4/12 rafter = sqrt(16+144)");
  assert(approx(p.multiplier, p.rafterLength / 12, 1e-12), "4/12 multiplier = rafter/run");
  assert(approx(p.multiplier, Math.sqrt(1 + (4 / 12) ** 2), 1e-12), "4/12 multiplier formula");
  assert(approx(p.pitchXPer12, 4, 1e-12), "4/12 pitchXPer12 = 4");
}

// --- 6/12 golden ---
{
  const p = fromPitchX12(6, 12);
  assert(p !== null, "6/12 exists");
  assert(approx(p.degrees, 26.56505118, 1e-4), "6/12 angle ≈ 26.57°");
  assert(approx(p.slopePercent, 50, 1e-9), "6/12 slope% = 50%");
  assert(approx(p.multiplier, Math.sqrt(1 + 0.25), 1e-12), "6/12 multiplier = √1.25");
}

// --- 22.5° → pitch ≈ 4.97/12 ---
{
  const p = fromAngleDegrees(22.5, 12);
  assert(p !== null, "22.5° exists");
  assert(approx(p.degrees, 22.5, 1e-9), "22.5° preserved");
  // tan(22.5°) ≈ 0.414213562 → *12 ≈ 4.970562744
  assert(approx(p.pitchXPer12, 12 * Math.tan((22.5 * Math.PI) / 180), 1e-9), "22.5° pitchX exact tan");
  assert(approx(p.pitchXPer12, 4.970562748, 1e-5), "22.5° → pitch ≈ 4.97/12");
  assert(approx(p.run, DEFAULT_RUN, 1e-12), "angle drive locks run=12");
}

// --- Slope % drive ---
{
  const p = fromSlopePercent(100 / 3, 12); // ~33.333% → 4/12
  assert(p !== null, "slope% exists");
  assert(approx(p.pitchXPer12, 4, 1e-6), "33.333% → ~4/12");
  const flat = fromSlopePercent(0, 12);
  assert(flat !== null && flat.degrees === 0 && flat.rafterLength === 12, "0% → flat run-length rafter");
}

// --- Bidirectional rise+run ---
{
  const p = fromRiseRun(8, 12);
  assert(p !== null && approx(p.pitchXPer12, 8, 1e-12), "8 rise / 12 run → 8/12");
  const custom = fromRiseRun(3, 10);
  assert(custom !== null, "custom rise/run");
  assert(approx(custom.pitchXPer12, 12 * (3 / 10), 1e-12), "pitch scales for non-12 run");
  assert(approx(custom.multiplier, Math.sqrt(1 + 0.09), 1e-12), "custom multiplier");
}

// --- fromPitchX12 with custom run preserves run ---
{
  const p = fromPitchX12(4, 24);
  assert(p !== null && p.run === 24, "pitch with run=24 locks that run");
  assert(approx(p.rise, 8, 1e-12), "4/12 on run 24 → rise 8");
  assert(approx(p.pitchXPer12, 4, 1e-12), "still 4/12");
}

// --- Overhang (horizontal) ---
{
  const p = fromPitchX12(4, 12);
  const total = rafterWithHorizontalOverhang(p.rafterLength, 2, p.multiplier);
  assert(total !== null, "overhang total exists");
  assert(
    approx(total, p.rafterLength + 2 * p.multiplier, 1e-12),
    "total = hyp + overhang_h * multiplier",
  );
  assert(rafterWithHorizontalOverhang(10, -1, 1.1) === null, "negative overhang → null");
  assert(rafterWithHorizontalOverhang(10, 1, 0) === null, "zero multiplier → null");
}

// --- Pitch chart 1–12 ---
{
  const rows = pitchChart(1, 12);
  assert(rows.length === 12, "chart has 12 rows");
  assert(rows[0].x === 1 && rows[11].x === 12, "chart 1…12");
  assert(approx(rows[3].degrees, 18.43494882, 1e-4), "chart 4/12 degrees");
  assert(approx(rows[5].slopePercent, 50, 1e-9), "chart 6/12 = 50%");
}

// --- round helper ---
{
  assert(round(18.43494882, 2) === 18.43, "round to 2 decimals");
}

if (failed > 0) {
  console.error(`\n${failed} test(s) failed`);
  process.exit(1);
}
console.log("\nAll golden tests passed.");
