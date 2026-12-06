import { initJsPsych } from 'jspsych';
// NB: we deliberately do NOT import 'jspsych/css/jspsych.css' — it bundles ~470 kB of
// unused @fontsource webfonts. The few structural rules jsPsych needs live in style.css.
import './style.css';
import { getTest } from './tests/index.js';
import { renderHome } from './home.js';
import { hasPermanentUnlock, showUnlockGate, appendShareButton } from './unlockGate.js';
import { flushPendingEmails } from './emailGate.js';
import { followSystemTheme } from './theme.js';

followSystemTheme();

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
    message_progress_bar: 'Progress', // jsPsych's default label is "Completion Progress"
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
      // Players who gave an email or donated are unlocked forever; everyone else
      // (incl. share-only) sees the chooser again on every result.
      if (hasPermanentUnlock()) reveal();
      else showUnlockGate(test.title, reveal);
    }
  });

  jsPsych.run(test.build(jsPsych));
}

showHome();
