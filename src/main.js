import { initJsPsych } from 'jspsych';
// NB: we deliberately do NOT import 'jspsych/css/jspsych.css' — it bundles ~470 kB of
// unused @fontsource webfonts. The few structural rules jsPsych needs live in style.css.
import './style.css';
import { getTest } from './tests/index.js';
import { renderHome } from './home.js';
import { hasUnlocked, showUnlockGate, appendShareButton } from './unlockGate.js';
import { flushPendingEmails } from './emailGate.js';

// Send any addresses that were captured while offline on a previous visit.
flushPendingEmails();

function showHome() {
  renderHome(launchTest);
}

function launchTest(testId) {
  const test = getTest(testId);
  if (!test) return showHome();

  // Fresh jsPsych instance per run; clear the mount point first so nothing stacks up.
  document.getElementById('app').innerHTML = '';
  const jsPsych = initJsPsych({
    display_element: 'app',
    show_progress_bar: true,
    auto_update_progress_bar: true,
    on_finish: () => {
      // Reveal the score, then offer (optional) sharing.
      const reveal = () => {
        test.renderResults(jsPsych, {
          onRetake: () => launchTest(testId),
          onHome: showHome
        });
        appendShareButton();
      };
      // First-time players hit the unlock gate; returning players go straight through.
      if (hasUnlocked()) reveal();
      else showUnlockGate(test.title, reveal);
    }
  });

  jsPsych.run(test.build(jsPsych));
}

showHome();
