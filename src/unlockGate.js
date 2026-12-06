// Unlock gate: after a test finishes, the player picks ONE of three actions to
// reveal their score — donate via Lightning, share the app, or give an email.
//
// By design this is a soft value-exchange, NOT enforcement: none of the three can
// be technically verified (and we don't try to), so a player can pick whatever
// they like and still get through. We just want them to choose one.
//
// Unlock rules: giving an email OR donating grants a PERMANENT unlock — every
// future result, on any test, is then free. Sharing only reveals the CURRENT
// result, so share-only players are asked again every time they finish a test.
import qrcode from 'qrcode-generator';
import { showEmailForm } from './emailGate.js';

// ── Configuration ───────────────────────────────────────────────────────────
// Your Blink Lightning Address — any Lightning wallet can pay it any amount,
// anonymously. No API key / wallet id / webhook needed for a donation.
const LIGHTNING_ADDRESS = 'bitshack@blink.sv';

const SHARE_TEXT = 'I just took a cognitive test on IQme. See how you compare:';
const UNLOCK_KEY = 'iqme.unlocked';

// ── Unlock state ──────────────────────────────────────────────────────────────
// The permanent unlock is granted ONLY by the email and donate paths.
export const hasPermanentUnlock = () => !!localStorage.getItem(UNLOCK_KEY);
const markPermanentUnlock = () => localStorage.setItem(UNLOCK_KEY, '1');

// ── Chooser (the gate's first screen) ────────────────────────────────────────
// onUnlock() reveals the score. Email/donate also remember the player forever;
// share just reveals this one result.
export function showUnlockGate(testTitle, onUnlock) {
  const unlockForever = () => {
    markPermanentUnlock();
    onUnlock();
  };
  const revealOnce = () => onUnlock();
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="screen gate">
      <p class="eyebrow">One quick thing</p>
      <h2>Unlock your result</h2>
      <p class="gate-sub">Pick any one of these to see your score.</p>
      <div class="gate-options">
        <button class="gate-option" data-action="donate">
          <svg class="gate-option-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          <span class="gate-option-main">
            <span class="gate-option-title">Donate via Lightning</span>
            <span class="gate-option-desc">Any amount unlocks every result</span>
          </span>
        </button>
        <button class="gate-option" data-action="share">
          <svg class="gate-option-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          <span class="gate-option-main">
            <span class="gate-option-title">Share the app</span>
            <span class="gate-option-desc">A quick share unlocks this one result</span>
          </span>
        </button>
        <button class="gate-option" data-action="email">
          <svg class="gate-option-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>
          <span class="gate-option-main">
            <span class="gate-option-title">Get it by email</span>
            <span class="gate-option-desc">Unlocks every result</span>
          </span>
        </button>
      </div>
    </section>`;

  const back = () => showUnlockGate(testTitle, onUnlock);
  const actions = {
    donate: () => showDonate(unlockForever, back), // permanent
    share: () => showShare(revealOnce, back), //        this result only
    email: () => showEmailForm(testTitle, unlockForever, back) // permanent
  };
  app.querySelectorAll('.gate-option').forEach((el) => {
    el.addEventListener('click', () => actions[el.dataset.action]());
  });
}

// ── Donate sub-screen ─────────────────────────────────────────────────────────
function showDonate(onDone, onBack) {
  const uri = `lightning:${LIGHTNING_ADDRESS}`;
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="screen gate">
      <button class="gate-back" type="button">Back to all options</button>
      <h2>Donate via Lightning</h2>
      <p class="gate-sub">Send any amount, anonymously. Thank you! We don't see or store anything about your donation.</p>
      <div class="qr-box">${qrDataImg(uri)}</div>
      <p class="ln-address" id="ln-address">${LIGHTNING_ADDRESS}</p>
      <a class="primary-btn" href="${uri}">Open in Lightning wallet</a>
      <button class="secondary-btn" id="copy-ln" type="button">Copy address</button>
      <button class="gate-continue" id="ln-continue" type="button">Continue to your result</button>
    </section>`;

  app.querySelector('.gate-back').addEventListener('click', onBack);
  document.getElementById('ln-continue').addEventListener('click', onDone);
  document.getElementById('copy-ln').addEventListener('click', async (e) => {
    try {
      await navigator.clipboard.writeText(LIGHTNING_ADDRESS);
      e.target.textContent = 'Copied ✓';
    } catch {
      /* clipboard blocked — the address is shown above to copy manually */
    }
  });
}

// ── Share sub-screen ──────────────────────────────────────────────────────────
function showShare(onDone, onBack) {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="screen gate">
      <button class="gate-back" type="button">Back to all options</button>
      <h2>Share the app</h2>
      <p class="gate-sub">Send IQme to someone who'd find it interesting.</p>
      <button class="primary-btn" id="share-now" type="button">Share IQme</button>
      <button class="gate-continue" id="share-continue" type="button">Continue to your result</button>
    </section>`;

  app.querySelector('.gate-back').addEventListener('click', onBack);
  document.getElementById('share-continue').addEventListener('click', onDone);
  document.getElementById('share-now').addEventListener('click', (e) => doShare(e.target));
}

// ── Sharing (used by the share screen and the post-result bonus button) ──────
async function doShare(btn) {
  const data = { title: 'IQme', text: SHARE_TEXT, url: location.href };
  if (navigator.share) {
    try {
      await navigator.share(data);
    } catch {
      /* user dismissed the share sheet — nothing to do */
    }
    return;
  }
  // Desktop / unsupported: copy the link instead and confirm on the button.
  try {
    await navigator.clipboard.writeText(location.href);
    if (btn) btn.textContent = 'Link copied ✓';
  } catch {
    /* clipboard blocked — silently ignore */
  }
}

// Append a share button to the results screen — a friendly bonus after the score.
export function appendShareButton() {
  const section = document.querySelector('.screen.results');
  if (!section || document.getElementById('share-btn')) return;
  const btn = document.createElement('button');
  btn.id = 'share-btn';
  btn.className = 'share-btn';
  btn.textContent = 'Share with a friend';
  btn.addEventListener('click', () => doShare(btn));
  section.appendChild(btn);
}

// ── QR helper ─────────────────────────────────────────────────────────────────
// Renders `text` as a QR <img> (GIF data URL). Zero network, fully offline.
function qrDataImg(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const src = qr.createDataURL(6, 4); // cellSize px, margin cells
  return `<img class="qr-img" src="${src}" alt="Lightning donation QR code" />`;
}
