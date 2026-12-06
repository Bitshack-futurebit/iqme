// Home screen: a catalogue of available tests. Selecting one launches it.
import { tests } from './tests/index.js';
import { themeToggleMarkup, toggleTheme } from './theme.js';

export function renderHome(onSelect) {
  const app = document.getElementById('app');
  const cards = tests
    .map(
      (t) => `
      <button class="test-card" data-id="${t.id}">
        <span class="test-card-main">
          <span class="test-card-title">${t.title}</span>
          <span class="test-card-tagline">${t.tagline}</span>
          <span class="test-card-meta">${t.meta || ''}</span>
        </span>
        ${t.badge ? `<span class="test-badge">${t.badge}</span>` : ''}
        <span class="test-card-go" aria-hidden="true">→</span>
      </button>`
    )
    .join('');

  app.innerHTML = `
    ${themeToggleMarkup}
    <section class="screen home">
      <header class="home-head">
        <h1>IQme</h1>
        <p class="sub">Quick cognitive tests that run right here in your browser.</p>
      </header>
      <div class="test-list">${cards}</div>
      <p class="home-foot">For educational and entertainment use — not clinical assessments.<br><a href="https://bitshack.co.za/dev/" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;">Built by BitShack Dev</a></p>
    </section>`;

  app.querySelectorAll('.test-card').forEach((el) => {
    el.addEventListener('click', () => onSelect(el.dataset.id));
  });
  app.querySelector('[data-theme-toggle]').addEventListener('click', toggleTheme);
}
