// Matrix-reasoning item bank — original, procedurally generated geometric items.
//
// These are designed to mirror the *logic* of standard matrix-reasoning tests
// (progression, distribution-of-values, rotation, alternation across rows/cols)
// without copying any copyrighted item set. They are self-contained: no external
// images, fully offline, and safe to use commercially.
//
// NOTE: this is a brief reasoning estimate, not a clinically normed IQ test.
// The norm in src/scoring.js is illustrative — see README.md.

const SHAPES = ['circle', 'square', 'triangle', 'diamond'];
const clamp1 = (n, hi) => Math.min(hi, Math.max(1, n));

// Deterministic PRNG so the test layout is identical on every load.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const norm = (s) => ({
  shape: s.shape || 'circle',
  count: clamp1(s.count || 1, 4),
  rot: ((s.rot || 0) % 360 + 360) % 360,
  fill: !!s.fill,
  size: clamp1(s.size || 2, 3)
});
// Reduce rotation by each shape's rotational symmetry so two specs that LOOK
// identical always collapse to the same key — guaranteeing we never emit two
// indistinguishable options (or a "rotation" that's secretly a no-op).
function symRot(shape, rot) {
  if (shape === 'square' || shape === 'diamond') return rot % 90;
  if (shape === 'triangle') return rot % 120;
  if (shape === 'arrow') return rot % 360;
  return 0; // circle: rotation invisible
}
const specKey = (s) => {
  const n = norm(s);
  return `${n.shape}|${n.count}|${symRot(n.shape, n.rot)}|${n.fill ? 1 : 0}|${n.size}`;
};

// Build 5 plausible distractors that each differ *visibly* from the correct cell.
function buildDistractors(correct, rng) {
  const c = norm(correct);
  const idx = SHAPES.indexOf(c.shape);
  const candidates = [
    { ...c, count: clamp1(c.count + 1, 4) },
    { ...c, count: clamp1(c.count - 1, 4) },
    { ...c, fill: !c.fill },
    { ...c, size: clamp1(c.size + 1, 3) },
    { ...c, size: clamp1(c.size - 1, 3) },
    { ...c, shape: SHAPES[(idx + 1) % 4] },
    { ...c, shape: SHAPES[(idx + 3) % 4] },
    { ...c, count: clamp1(c.count + 1, 4), fill: !c.fill },
    { ...c, count: clamp1(c.count - 1, 4), shape: SHAPES[(idx + 1) % 4] },
    { ...c, size: clamp1(c.size + 1, 3), fill: !c.fill }
  ];
  // Rotation distractors only make sense for the (asymmetric) arrow.
  if (c.shape === 'arrow') {
    candidates.push(
      { ...c, rot: (c.rot + 90) % 360 },
      { ...c, rot: (c.rot + 180) % 360 },
      { ...c, rot: (c.rot + 270) % 360 }
    );
  }

  const seen = new Set([specKey(c)]);
  const unique = [];
  for (const cand of candidates) {
    const k = specKey(cand);
    if (!seen.has(k)) {
      seen.add(k);
      unique.push(cand);
    }
  }
  return shuffle(unique, rng).slice(0, 5);
}

// A rule = function (row, col) -> partial cell spec, merged over defaults.
function makeItem(id, weight, rule) {
  const rng = mulberry32(id * 2654435761);
  const cells = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      cells.push(norm({ shape: 'circle', count: 1, rot: 0, fill: true, size: 2, ...rule(r, c) }));
    }
  }
  const correct = cells[8];
  const options = shuffle([correct, ...buildDistractors(correct, rng)], rng);
  const gridCells = cells.slice(0, 8).concat([{ placeholder: true }]);
  return {
    id,
    weight,
    gridCells,
    options,
    correctIndex: options.findIndex((o) => specKey(o) === specKey(correct))
  };
}

// ---- Rule helpers -------------------------------------------------------
const byRow = (key, list) => (r) => ({ [key]: list[r] });
const byCol = (key, list) => (r, c) => ({ [key]: list[c] });
const latin = (key, list) => (r, c) => ({ [key]: list[(r + c) % list.length] });
const tri = ['circle', 'square', 'triangle'];

// ---- Item set: increasing difficulty -----------------------------------
const defs = [
  // Single-dimension (warm-up)
  (r, c) => ({ shape: 'circle', count: c + 1 }), // count grows across columns
  (r) => ({ shape: 'square', count: r + 1 }), // count grows down rows
  (r, c) => ({ shape: 'circle', size: c + 1 }), // size grows across columns
  (r, c) => ({ ...byCol('shape', tri)(r, c), count: 2 }), // shape changes across columns

  // Two-dimension
  (r, c) => ({ shape: 'triangle', count: ((r + c) % 3) + 1 }), // distributed counts
  (r, c) => ({ ...byRow('shape', tri)(r), count: c + 1 }),
  (r, c) => ({ shape: 'diamond', count: 2, fill: (r + c) % 2 === 0 }), // checkerboard fill
  (r, c) => ({ ...byCol('shape', tri)(r, c), count: r + 1 }),
  (r, c) => ({ shape: 'circle', size: r + 1, count: c + 1 }), // size by row, count by col
  (r, c) => ({ shape: 'arrow', rot: c * 90, count: 1 }), // rotation across columns
  (r, c) => ({ shape: 'circle', count: c + 1, fill: c % 2 === 0 }),
  (r, c) => ({ ...byRow('shape', tri)(r), size: c + 1 }),

  // Three-dimension / combined
  (r, c) => ({ ...byRow('shape', tri)(r), count: c + 1, fill: c % 2 === 0 }),
  (r, c) => ({ ...latin('shape', ['square', 'triangle', 'diamond'])(r, c), count: ((r + c) % 3) + 1 }),
  (r, c) => ({ shape: 'arrow', rot: r * 90, count: c + 1 }), // rotation by row, count by col
  (r, c) => ({ shape: 'circle', size: c + 1, fill: r % 2 === 0 }),
  (r, c) => ({ ...byCol('shape', tri)(r, c), count: ((r + c) % 3) + 1 }),
  (r, c) => ({ shape: 'square', count: c + 1, size: r + 1 }),
  (r, c) => ({ shape: 'circle', count: c + 1, fill: (r + c) % 2 === 0 }),
  (r, c) => ({ shape: 'circle', size: ((r + c) % 3) + 1 }), // distributed sizes
  (r, c) => ({ ...byCol('shape', tri)(r, c), size: r + 1 }),
  (r, c) => ({ shape: 'diamond', size: c + 1, fill: c % 2 === 0, count: 2 }),
  (r, c) => ({ shape: 'arrow', rot: ((r + c) % 3) * 90 }), // distributed rotations
  (r, c) => ({ ...byRow('shape', tri)(r), count: c + 1, size: c + 1 }) // hardest: 3 dims
];

export const items = defs.map((rule, i) => makeItem(i + 1, 1.0 + i * 0.05, rule));

// A single practice item (with feedback) so users learn the format before scoring starts.
export const practiceItem = makeItem(901, 0, (r, c) => ({ shape: 'circle', count: c + 1 }));
