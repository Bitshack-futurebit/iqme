// Client-side scoring. All math runs in the browser — no server, no data leaves the device.
import { items } from './items.js';

// ---------------------------------------------------------------------------
// PLACEHOLDER NORMS.
// These are illustrative values for the demo item set, NOT validated norms.
// A raw score is mapped to a standard score with IQ = 100 + 15 * z.
// To make this defensible, replace MEAN/SD with a published norm table
// (e.g. ICAR online-sample norms) for the exact items you ship.
// ---------------------------------------------------------------------------
const NORM = {
  // Expressed as fractions of the total item count so the test can grow/shrink
  // without the scoring drifting. Illustrative values, not validated norms.
  meanFrac: 0.58, // expected proportion correct for an "average" test-taker
  sdFrac: 0.17, // spread of raw scores as a fraction of total
  // Standard error of measurement (in IQ points) for the confidence band.
  // Real value comes from test reliability: SEM = 15 * sqrt(1 - reliability).
  semIq: 7
};

// Abramowitz & Stegun 7.1.26 error-function approximation.
function erf(x) {
  const sign = x < 0 ? -1 : 1;
  x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-x * x);
  return sign * y;
}

export function normalCdf(z) {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

export function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

// Reads the finished jsPsych data object and returns a result summary.
export function scoreToResult(jsPsych) {
  const trials = jsPsych.data.get().filter({ task: 'test' });
  const raw = trials.filter({ correct: true }).count();
  const total = items.length;

  const mean = NORM.meanFrac * total;
  const sd = NORM.sdFrac * total;
  const z = (raw - mean) / sd;
  const iqRaw = 100 + 15 * z;
  const iq = Math.round(clamp(iqRaw, 55, 145));
  const percentile = clamp(Math.round(normalCdf(z) * 100), 1, 99);

  // 68% confidence band (±1 SEM).
  const ciLow = Math.round(clamp(iq - NORM.semIq, 55, 145));
  const ciHigh = Math.round(clamp(iq + NORM.semIq, 55, 145));

  return { raw, total, iq, percentile, ciLow, ciHigh };
}
