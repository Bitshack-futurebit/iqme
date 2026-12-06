// Email-capture path of the unlock gate (one of three options — see unlockGate.js).
// Renders the email form, validates, and POSTs to our own VPS endpoint. Offline-
// first: if the network is down we still let the player through and queue the
// address to send on a later visit.

// ── Configuration ───────────────────────────────────────────────────────────
// Self-hosted endpoint on the same VPS (no third party). It's a PHP file shipped
// in public/save-email.php that appends each address to /var/www/iqme/data/.
// Same origin as the app, so a relative path works and there's no CORS to set up.
const EMAIL_ENDPOINT = '/save-email.php';

const EMAIL_KEY = 'iqme.email'; // the address, once captured
const QUEUE_KEY = 'iqme.email.pending'; // addresses awaiting send (offline)

const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

function readQueue() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

// POST one address to our endpoint. Resolves true on success, false on any failure.
async function sendEmail(payload) {
  try {
    const res = await fetch(EMAIL_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch {
    return false;
  }
}

// Try to send any addresses that were queued while offline. Called on load.
export async function flushPendingEmails() {
  const queue = readQueue();
  if (!queue.length || !navigator.onLine) return;
  const stillPending = [];
  for (const entry of queue) {
    const ok = await sendEmail(entry);
    if (!ok) stillPending.push(entry);
  }
  localStorage.setItem(QUEUE_KEY, JSON.stringify(stillPending));
}

// Persist locally, then send now or queue for later. Never throws.
async function captureEmail(email, testTitle, website = '') {
  const payload = { email: email.trim(), test: testTitle, website, ts: new Date().toISOString() };
  localStorage.setItem(EMAIL_KEY, payload.email);
  const sent = await sendEmail(payload);
  if (!sent) {
    const queue = readQueue();
    queue.push(payload);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  }
}

// ── Email form sub-screen ─────────────────────────────────────────────────────
// Renders the email form into #app. Calls onDone() once a valid address has been
// accepted (we unlock optimistically — the local save always succeeds). onBack
// returns to the three-option chooser.
export function showEmailForm(testTitle, onDone, onBack) {
  const app = document.getElementById('app');
  app.innerHTML = `
    <section class="screen gate">
      <button class="gate-back" type="button">Back to all options</button>
      <h2>Get it by email</h2>
      <p class="gate-sub">Enter your email and we'll unlock your score on the next screen.</p>
      <form id="gate-form" class="email-form" novalidate>
        <input
          id="gate-email"
          class="email-input"
          type="email"
          inputmode="email"
          autocomplete="email"
          placeholder="you@example.com"
          aria-label="Email address"
        />
        <!-- Honeypot: hidden from real users; bots that fill it are silently dropped. -->
        <input
          id="gate-website"
          class="hp-field"
          type="text"
          name="website"
          tabindex="-1"
          autocomplete="off"
          aria-hidden="true"
        />
        <p id="gate-error" class="gate-error" role="alert" hidden></p>
        <button type="submit" class="primary-btn">Reveal my score</button>
      </form>
      <p class="consent">We'll email you occasionally about new tests. No spam, and you can unsubscribe anytime.</p>
    </section>`;

  const form = document.getElementById('gate-form');
  const input = document.getElementById('gate-email');
  const honeypot = document.getElementById('gate-website');
  const error = document.getElementById('gate-error');
  const submit = form.querySelector('button[type="submit"]');

  app.querySelector('.gate-back').addEventListener('click', onBack);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = input.value;
    if (!isValidEmail(email)) {
      error.textContent = 'Please enter a valid email address.';
      error.hidden = false;
      input.focus();
      return;
    }
    error.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Unlocking…';
    await captureEmail(email, testTitle, honeypot.value);
    onDone();
  });

  input.focus();
}
