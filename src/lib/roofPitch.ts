/**
 * Roof pitch / rafter geometry — pure math (educational estimate).
 *
 * Convention when driving from pitch X/12, angle, or slope %:
 *   lock run = DEFAULT_RUN (12 units) and solve rise.
 * When driving from rise+run: use the entered values as-is.
 *
 * Lengths share one unit (in / ft / cm in the UI). Ratios (X/12, slope %)
 * and angles are dimensionless; the UI converts length fields on unit toggle.
 *
 * Not engineering advice. Not building-code compliance.
 */

/** Default locked run when driving from pitch / angle / slope %. */
export const DEFAULT_RUN = 12;

export interface PitchParts {
  rise: number;
  run: number;
  /** Pitch as X in X:12 (also X/12). */
  pitchXPer12: number;
  degrees: number;
  slopePercent: number;
  /** Hypotenuse of the right triangle (rise, run). */
  rafterLength: number;
  /** Carpentry pitch multiplier = rafter / run = sqrt(1 + (rise/run)²). */
  multiplier: number;
}

export interface PitchChartRow {
  x: number;
  degrees: number;
  slopePercent: number;
  multiplier: number;
  rafterForRun12: number;
}

function isFiniteNonNeg(n: number): boolean {
  return typeof n === "number" && Number.isFinite(n) && n >= 0;
}

/**
 * Core: rise + run → all derived outputs.
 * Returns null if run ≤ 0, or rise is negative / non-finite.
 */
export function fromRiseRun(rise: number, run: number): PitchParts | null {
  if (!isFiniteNonNeg(rise) || !Number.isFinite(run) || !(run > 0)) return null;
  const ratio = rise / run;
  const pitchXPer12 = 12 * ratio;
  const degrees = (Math.atan(ratio) * 180) / Math.PI;
  const slopePercent = 100 * ratio;
  const rafterLength = Math.sqrt(rise * rise + run * run);
  const multiplier = rafterLength / run;
  return {
    rise,
    run,
    pitchXPer12,
    degrees,
    slopePercent,
    rafterLength,
    multiplier,
  };
}

/**
 * Drive from pitch X/12. Default: rise = X * (run/12) with run = DEFAULT_RUN (12),
 * so rise = X and run = 12 when using defaults.
 */
export function fromPitchX12(x: number, run: number = DEFAULT_RUN): PitchParts | null {
  if (!isFiniteNonNeg(x) || !(run > 0)) return null;
  const rise = x * (run / 12);
  return fromRiseRun(rise, run);
}

/**
 * Drive from angle θ (degrees). Locks run (default 12), rise = run * tan(θ).
 * Angle must be in [0, 90).
 */
export function fromAngleDegrees(
  theta: number,
  run: number = DEFAULT_RUN,
): PitchParts | null {
  if (!Number.isFinite(theta) || theta < 0 || theta >= 90 || !(run > 0)) return null;
  const rise = run * Math.tan((theta * Math.PI) / 180);
  return fromRiseRun(rise, run);
}

/**
 * Drive from slope percent. Locks run (default 12), rise = run * (s/100).
 */
export function fromSlopePercent(
  s: number,
  run: number = DEFAULT_RUN,
): PitchParts | null {
  if (!isFiniteNonNeg(s) || !(run > 0)) return null;
  const rise = run * (s / 100);
  return fromRiseRun(rise, run);
}

/**
 * Overhang measured horizontally (along the run direction).
 * Extra rafter length along the slope = overhang_horizontal * multiplier.
 * total = triangle hypotenuse + that add.
 */
export function rafterWithHorizontalOverhang(
  hypotenuse: number,
  overhangHorizontal: number,
  multiplier: number,
): number | null {
  if (
    !Number.isFinite(hypotenuse) ||
    hypotenuse < 0 ||
    !isFiniteNonNeg(overhangHorizontal) ||
    !Number.isFinite(multiplier) ||
    multiplier <= 0
  ) {
    return null;
  }
  return hypotenuse + overhangHorizontal * multiplier;
}

/** Pitch chart rows for 1:12 … 12:12. */
export function pitchChart(from = 1, to = 12): PitchChartRow[] {
  const rows: PitchChartRow[] = [];
  for (let x = from; x <= to; x++) {
    const p = fromPitchX12(x, 12);
    if (!p) continue;
    rows.push({
      x,
      degrees: p.degrees,
      slopePercent: p.slopePercent,
      multiplier: p.multiplier,
      rafterForRun12: p.rafterLength,
    });
  }
  return rows;
}

/** Format helpers for UI / tests. */
export function round(n: number, digits = 4): number {
  if (!Number.isFinite(n)) return n;
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function formatPitchSlash(xPer12: number, digits = 2): string {
  const x = round(xPer12, digits);
  return `${trimNum(x)}/12`;
}

export function formatPitchColon(xPer12: number, digits = 2): string {
  const x = round(xPer12, digits);
  return `${trimNum(x)}:12`;
}

function trimNum(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return String(n).replace(/\.?0+$/, "");
}
