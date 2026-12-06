// The Matrix Reasoning test, packaged as a self-contained test module.
// Implements the shared test descriptor interface (see src/tests/index.js):
//   { id, title, tagline, badge, meta, build(jsPsych) -> timeline, renderResults(jsPsych, nav) }
import htmlButtonResponse from '@jspsych/plugin-html-button-response';
import { items, practiceItem } from '../items.js';
import { gridSVG, optionSVG } from '../svg.js';
import { scoreToResult } from '../scoring.js';
import { renderResults } from '../results.js';

const TEST_ITEM_MS = 45000; // 45s per scored item

function infoScreen(html, buttonLabel) {
  return {
    type: htmlButtonResponse,
    stimulus: `<div class="screen info">${html}</div>`,
    choices: [buttonLabel],
    button_html: (choice) => `<button class="primary-btn">${choice}</button>`,
    data: { task: 'info' }
  };
}

function matrixTrial(item, isPractice) {
  return {
    type: htmlButtonResponse,
    stimulus: `<div class="screen trial">
      <p class="prompt">Pick the option that completes the pattern.</p>
      <div class="matrix">${gridSVG(item.gridCells)}</div>
    </div>`,
    choices: item.options.map(optionSVG),
    button_html: (choice) => `<button class="opt-btn">${choice}</button>`,
    button_layout: 'grid',
    grid_columns: 2,
    trial_duration: isPractice ? null : TEST_ITEM_MS,
    data: { task: isPractice ? 'practice' : 'test', correct_choice: item.correctIndex },
    on_finish: (d) => {
      d.correct = d.response === d.correct_choice;
    }
  };
}

export const matrixTest = {
  id: 'matrix',
  title: 'Matrix Reasoning',
  tagline: 'Spot the hidden rule and complete each grid.',
  badge: 'IQ-style',
  meta: `${items.length} puzzles, about 12 minutes`,

  build(jsPsych) {
    const timeline = [];

    timeline.push(
      infoScreen(
        `<h2>How it works</h2>
         <p>Each puzzle shows a 3 × 3 grid of shapes that follows a hidden rule. One cell is blank.</p>
         <p>Work out the rule, then choose the option that belongs in the blank cell.</p>
         <p>Let’s try one for practice. It won’t be scored.</p>`,
        'Try a practice puzzle'
      )
    );

    timeline.push(matrixTrial(practiceItem, true));

    timeline.push({
      type: htmlButtonResponse,
      stimulus: () => {
        const last = jsPsych.data.get().filter({ task: 'practice' }).last(1).values()[0];
        const ok = last && last.correct;
        return `<div class="screen info">
          <h2>${ok ? 'Correct ✓' : 'Good effort'}</h2>
          <p>${ok ? 'That’s exactly the idea.' : 'No problem. The real puzzles work the same way.'}</p>
          <p>The scored test starts next. Take your time; up to 45 seconds per puzzle.</p>
        </div>`;
      },
      choices: ['Begin the test'],
      button_html: (choice) => `<button class="primary-btn">${choice}</button>`,
      data: { task: 'info' }
    });

    items.forEach((item) => timeline.push(matrixTrial(item, false)));
    return timeline;
  },

  renderResults(jsPsych, nav) {
    renderResults(scoreToResult(jsPsych), nav);
  }
};
