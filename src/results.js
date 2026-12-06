// Results screen: bell curve + score, with an honest disclaimer.
import { normalCdf } from './scoring.js';

function drawBellCurve(canvas, iq, ciLow, ciHigh) {
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth || 320;
  const cssH = 200;
  canvas.width = cssW * dpr;
  canvas.height = cssH * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const padX = 16;
  const baseY = cssH - 28;
  const top = 16;
  const loIq = 55;
  const hiIq = 145;
  const xFor = (v) => padX + ((v - loIq) / (hiIq - loIq)) * (cssW - 2 * padX);
  // The page's accent (style.css), so the marker reads in both light and dark.
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#38bdf8';

  // Standard-normal curve shape, scaled to the canvas.
  const peak = 1 / Math.sqrt(2 * Math.PI);
  const yFor = (v) => {
    const z = (v - 100) / 15;
    const d = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
    return baseY - (d / peak) * (baseY - top);
  };

  // Shaded confidence band under the curve.
  ctx.beginPath();
  ctx.moveTo(xFor(ciLow), baseY);
  for (let v = ciLow; v <= ciHigh; v += 1) ctx.lineTo(xFor(v), yFor(v));
  ctx.lineTo(xFor(ciHigh), baseY);
  ctx.closePath();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.globalAlpha = 1;

  // The curve.
  ctx.beginPath();
  for (let v = loIq; v <= hiIq; v += 1) {
    const x = xFor(v);
    const y = yFor(v);
    v === loIq ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Baseline + tick labels.
  ctx.strokeStyle = 'rgba(148,163,184,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, baseY);
  ctx.lineTo(cssW - padX, baseY);
  ctx.stroke();
  ctx.fillStyle = '#64748b';
  ctx.font = '14px system-ui, sans-serif'; // the page's small size (style.css --fs-small)
  ctx.textAlign = 'center';
  [70, 85, 100, 115, 130].forEach((v) => ctx.fillText(String(v), xFor(v), baseY + 18));

  // User marker.
  const mx = xFor(iq);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mx, yFor(iq));
  ctx.lineTo(mx, baseY);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(mx, yFor(iq), 5, 0, Math.PI * 2);
  ctx.fill();
}

export function renderResults(result, nav) {
  const { onRetake, onHome } = nav || {};
  const { raw, total, iq, percentile, ciLow, ciHigh } = result;
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="screen results">
      <p class="eyebrow">Your estimate</p>
      <div class="score">${iq}</div>
      <p class="sub">68% confidence range ${ciLow}–${ciHigh}</p>
      <canvas id="curve" class="curve"></canvas>
      <div class="stats">
        <div><span class="stat-num">${raw}/${total}</span><span class="stat-lbl">correct</span></div>
        <div><span class="stat-num">~${percentile}%</span><span class="stat-lbl">percentile</span></div>
      </div>
      <p class="disclaimer">
        This is a <strong>for-fun estimate</strong> from a short visual reasoning task, not a
        validated or clinical IQ measurement. A real score needs a larger, normed item set and a
        representative comparison sample. Your score stays on your device. We only store
        the email address you choose to share.
      </p>
      <button id="retake" class="primary-btn">Take it again</button>
      <button id="home" class="secondary-btn">All tests</button>
    </section>`;

  drawBellCurve(document.getElementById('curve'), iq, ciLow, ciHigh);
  if (onRetake) document.getElementById('retake').addEventListener('click', onRetake);
  if (onHome) document.getElementById('home').addEventListener('click', onHome);
}
