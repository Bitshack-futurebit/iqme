// Worldview / "rules vs discretion" test — a 30-item Likert scale.
// Demonstrates that the test-platform interface works for non-visual tests too.
//
// Each statement is scored -2..+2. Most are "forward" scored (Strongly agree = +2);
// a few are reverse scored (reverse: true). Positive totals lean toward rules,
// decentralization, scarcity, long-term thinking and skepticism of concentrated
// power; negative totals lean toward discretion, central management and
// institutional trust. Total ranges -60..+60.
import htmlButtonResponse from '@jspsych/plugin-html-button-response';

// Likert options, top → bottom. `base` is the forward-scored value.
const LIKERT = [
  { label: 'Strongly agree', base: 2 },
  { label: 'Agree', base: 1 },
  { label: 'Neutral / Unsure', base: 0 },
  { label: 'Disagree', base: -1 },
  { label: 'Strongly disagree', base: -2 }
];

// reverse: true means agreement indicates the *centralized/institutional* pole.
const QUESTIONS = [
  // Authority vs Individual
  { text: 'Complex problems are usually best solved by experts rather than by ordinary citizens.', reverse: true },
  { text: 'People should be free to make poor choices if they also bear the consequences.' },
  { text: 'Governments should have broad powers to act quickly during emergencies.', reverse: true },
  { text: 'Individual freedom is often sacrificed too easily in the name of collective benefit.' },
  { text: 'Most important decisions should be made as close as possible to the people affected by them.' },
  // Rules vs Discretion
  { text: 'Rules should apply equally even when breaking them could produce a better outcome.' },
  { text: 'Good leaders should be trusted to make exceptions when necessary.', reverse: true },
  { text: 'Predictability is more important than flexibility in important systems.' },
  { text: 'Systems should be designed to work even when the people running them are incompetent.' },
  { text: 'Concentrating power in capable hands usually improves outcomes.', reverse: true },
  // Time Preference
  { text: 'Society would benefit if people saved more and borrowed less.' },
  { text: 'Immediate economic growth is more important than long-term stability.', reverse: true },
  { text: 'Delayed gratification is one of the most important human traits.' },
  { text: 'Easy access to debt improves society overall.', reverse: true },
  { text: 'People should consume less today if it increases future prosperity.' },
  // Incentives and Human Nature
  { text: 'Incentives influence behaviour more than good intentions.' },
  { text: 'Most institutions eventually become more concerned with preserving themselves than serving their original purpose.' },
  { text: 'Power naturally attracts people who want more power.' },
  { text: 'Transparency is more important than efficiency.' },
  { text: 'Trust should be earned continuously rather than assumed.' },
  // Scarcity and Value
  { text: 'Scarcity is necessary for something to have lasting value.' },
  { text: 'Unlimited growth is possible indefinitely.', reverse: true },
  { text: 'Artificially increasing supply often reduces quality.' },
  { text: 'Limits and constraints often create better outcomes than unlimited flexibility.' },
  { text: 'Things that are difficult to create are usually more valuable than things that are easy to create.' },
  // Future and Society
  { text: 'Society is becoming too dependent on centralized institutions.' },
  { text: 'Individuals should have meaningful alternatives to systems controlled by governments or large corporations.' },
  { text: 'Technological systems can sometimes be trusted more than political systems.' },
  { text: 'A system that nobody can change is often safer than a system that can be improved.' },
  { text: 'The greatest long-term threat to freedom is the concentration of power.' }
];

// Classification bands (inclusive ranges over the -60..+60 total).
const BANDS = [
  { min: 41, max: 60, title: 'Strong rules / sovereignty / Bitcoin worldview', blurb: 'You strongly favour fixed rules, decentralization, scarcity and long-term thinking, and you are deeply skeptical of concentrated power.' },
  { min: 21, max: 40, title: 'Moderate rules / decentralization preference', blurb: 'You lean clearly toward decentralization, predictable rules and limits on concentrated power.' },
  { min: 6, max: 20, title: 'Slight decentralization preference', blurb: 'You tilt toward rules-based, decentralized systems, but pragmatically rather than absolutely.' },
  { min: -5, max: 5, title: 'Mixed / pragmatic / inconsistent', blurb: 'Your answers balance rules and discretion. You weigh things case by case rather than from a fixed stance.' },
  { min: -20, max: -6, title: 'Slight centralized management preference', blurb: 'You lean slightly toward central coordination, flexibility and trust in institutions.' },
  { min: -40, max: -21, title: 'Moderate fiat / institutional trust preference', blurb: 'You favour capable institutions, discretion and flexible central management.' },
  { min: -60, max: -41, title: 'Strong fiat / expert management worldview', blurb: 'You strongly trust expert-led institutions and flexible, centrally-managed systems.' }
];

const bandFor = (total) => BANDS.find((b) => total >= b.min && total <= b.max) || BANDS[3];

function questionTrial(q, index, total) {
  return {
    type: htmlButtonResponse,
    stimulus: `<div class="screen question">
      <p class="q-num">Statement ${index + 1} of ${total}</p>
      <p class="q-text">${q.text}</p>
    </div>`,
    choices: LIKERT.map((l) => l.label),
    button_html: (choice) => `<button class="likert-btn">${choice}</button>`,
    button_layout: 'grid',
    grid_columns: 1,
    data: { task: 'worldview', qi: index, reverse: !!q.reverse },
    on_finish: (d) => {
      const base = LIKERT[d.response] ? LIKERT[d.response].base : 0;
      d.value = d.reverse ? -base : base;
    }
  };
}

export const worldviewTest = {
  id: 'worldview',
  title: 'Worldview Compass',
  tagline: 'Rules & decentralization vs. discretion & central management.',
  badge: 'Values',
  meta: `${QUESTIONS.length} statements, about 6 minutes`,

  build() {
    const timeline = [
      {
        type: htmlButtonResponse,
        stimulus: `<div class="screen info">
          <h2>Worldview Compass</h2>
          <p>${QUESTIONS.length} statements about how systems and society should work. There are no right answers.</p>
          <p>Answer honestly with your first instinct. The questions measure underlying assumptions, not opinions about any specific topic.</p>
        </div>`,
        choices: ['Start'],
        button_html: (choice) => `<button class="primary-btn">${choice}</button>`,
        data: { task: 'info' }
      }
    ];
    QUESTIONS.forEach((q, i) => timeline.push(questionTrial(q, i, QUESTIONS.length)));
    return timeline;
  },

  renderResults(jsPsych, nav) {
    const total = jsPsych.data.get().filter({ task: 'worldview' }).select('value').sum();
    const band = bandFor(total);
    const pct = Math.min(100, Math.max(0, ((total + 60) / 120) * 100));
    const { onRetake, onHome } = nav || {};

    const app = document.getElementById('app');
    app.innerHTML = `
      <section class="screen results">
        <p class="eyebrow">Your worldview</p>
        <div class="score">${total > 0 ? '+' : ''}${total}</div>
        <p class="band-title">${band.title}</p>
        <div class="spectrum">
          <div class="spectrum-bar"></div>
          <div class="spectrum-marker" style="left:${pct}%"></div>
        </div>
        <div class="spectrum-ends">
          <span>Fiat and institutional</span>
          <span>Bitcoin and sovereign</span>
        </div>
        <p class="band-blurb">${band.blurb}</p>
        <p class="disclaimer">
          A reflective, <strong>for-fun</strong> profile of underlying assumptions on a single
          axis. It is not a political label, diagnosis or judgement. Range −60 to +60. Your result
          stays on your device. We only store the email address you choose to share.
        </p>
        <button id="retake" class="primary-btn">Take it again</button>
        <button id="home" class="secondary-btn">All tests</button>
      </section>`;

    if (onRetake) document.getElementById('retake').addEventListener('click', onRetake);
    if (onHome) document.getElementById('home').addEventListener('click', onHome);
  }
};
