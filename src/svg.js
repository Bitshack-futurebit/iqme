// Renders matrix-reasoning cells as inline SVG.
// A "cell spec" is { shape, count, rot, fill, size }:
//   shape: 'circle' | 'square' | 'triangle' | 'diamond'
//   count: 1..4    (how many shapes are drawn in the cell)
//   rot:   degrees (visible on triangle)
//   fill:  boolean (solid vs outline)
//   size:  1..3    (small / medium / large)
// Shapes use `currentColor`, so the cell colour follows CSS — adapting to dark mode for free.

const STROKE = 3;
const SIZE = { 1: 9, 2: 13, 3: 17 }; // radius per size step

// Where to place 1..4 shapes inside a 0..100 cell.
const LAYOUTS = {
  1: [[50, 50]],
  2: [[32, 50], [68, 50]],
  3: [[50, 30], [33, 67], [67, 67]],
  4: [[33, 33], [67, 33], [33, 67], [67, 67]]
};

function shapeMarkup(shape, cx, cy, r, fill, rot) {
  const fillAttr = fill ? 'currentColor' : 'none';
  const common = `fill="${fillAttr}" stroke="currentColor" stroke-width="${STROKE}" stroke-linejoin="round"`;
  const spin = rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : '';

  switch (shape) {
    case 'circle':
      return `<circle cx="${cx}" cy="${cy}" r="${r}" ${common} />`;
    case 'square':
      return `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" rx="2" ${common}${spin} />`;
    case 'diamond':
      return `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" ${common} transform="rotate(${45 + rot} ${cx} ${cy})" />`;
    case 'triangle': {
      const pts = [
        [cx, cy - r],
        [cx - r * 0.87, cy + r * 0.6],
        [cx + r * 0.87, cy + r * 0.6]
      ].map((p) => p.join(',')).join(' ');
      return `<polygon points="${pts}" ${common}${spin} />`;
    }
    case 'arrow': {
      // Asymmetric block arrow pointing up at rot 0 — rotation is fully visible.
      const pts = [
        [cx, cy - r],
        [cx + 0.75 * r, cy - 0.1 * r],
        [cx + 0.3 * r, cy - 0.1 * r],
        [cx + 0.3 * r, cy + r],
        [cx - 0.3 * r, cy + r],
        [cx - 0.3 * r, cy - 0.1 * r],
        [cx - 0.75 * r, cy - 0.1 * r]
      ].map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" ${common}${spin} />`;
    }
    default:
      return '';
  }
}

// Inner markup for a single cell (0..100 coordinate space).
function cellInner(spec) {
  if (!spec || spec.placeholder) {
    return `<text x="50" y="50" text-anchor="middle" dominant-baseline="central"
      font-size="46" fill="currentColor" opacity="0.5">?</text>`;
  }
  const count = Math.min(4, Math.max(1, spec.count || 1));
  const r = SIZE[spec.size] || SIZE[2];
  return LAYOUTS[count]
    .map(([cx, cy]) => shapeMarkup(spec.shape || 'circle', cx, cy, r, !!spec.fill, spec.rot || 0))
    .join('');
}

// The 3x3 stimulus grid. `cells` is a 9-element array; the missing one is { placeholder: true }.
export function gridSVG(cells) {
  const G = 110; // cell pitch
  const cellsSVG = cells
    .map((spec, i) => {
      const x = (i % 3) * G + 6;
      const y = Math.floor(i / 3) * G + 6;
      const box = spec && spec.placeholder ? ' opacity="0.7"' : '';
      return `<g transform="translate(${x} ${y})">
        <rect x="0" y="0" width="100" height="100" rx="10" class="cell-box"${box} />
        ${cellInner(spec)}
      </g>`;
    })
    .join('');
  return `<svg class="matrix-svg" viewBox="0 0 ${G * 3 - 4} ${G * 3 - 4}" role="img" aria-label="3 by 3 matrix puzzle">${cellsSVG}</svg>`;
}

// A single answer option, rendered standalone.
export function optionSVG(spec) {
  return `<svg class="opt-svg" viewBox="0 0 100 100" aria-hidden="true">
    <rect x="2" y="2" width="96" height="96" rx="10" class="cell-box" />
    ${cellInner(spec)}
  </svg>`;
}
