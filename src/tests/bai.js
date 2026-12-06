// Bitcoin Alignment Index (BAI) — a 54-item, 8-dimension Likert assessment.
//
// This is NOT a Bitcoin-knowledge test. It measures *worldview tendencies*:
// time preference, attitudes to rules, institutions, scarcity, sovereignty,
// family/legacy, decentralization and systems thinking. Results are framed as
// leanings, never as right/wrong or better/worse.
//
// Scoring (per the BAI spec):
//   • Every item answered on a 1–7 scale.
//   • Reverse items use Adjusted = 8 − response.
//   • Each dimension is the mean of its (adjusted) item scores → range 1–7.
//   • Weighted score = Σ(dimension mean × weight); weights sum to 1 → range 1–7.
//   • BAI = ((weighted − 1) ÷ 6) × 100 → range 0–100.
import htmlButtonResponse from '@jspsych/plugin-html-button-response';

// 1–7 response scale, shown top → bottom. The numeric value is index + 1.
const LIKERT = [
  '<span class="likert-num">1</span>Strongly disagree',
  '<span class="likert-num">2</span>Disagree',
  '<span class="likert-num">3</span>Slightly disagree',
  '<span class="likert-num">4</span>Neutral',
  '<span class="likert-num">5</span>Slightly agree',
  '<span class="likert-num">6</span>Agree',
  '<span class="likert-num">7</span>Strongly agree'
];

// Each question: { text, dim (0–7), reverse }. `dim` indexes DIMENSIONS below.
// Reverse items match the spec exactly: Q1,5,13,15,17,18,22,24,26,30,41,51.
const QUESTIONS = [
  // D0 — Time Preference & Self-Discipline
  { text: 'I prefer immediate rewards over larger future rewards.', dim: 0, reverse: true },
  { text: 'I am willing to delay gratification to achieve better long-term outcomes.', dim: 0 },
  { text: 'Long-term planning (10+ years) is more important than short-term flexibility.', dim: 0 },
  { text: 'Building assets for future generations is a key life priority.', dim: 0 },
  { text: 'I often choose short-term comfort even when it harms long-term outcomes.', dim: 0, reverse: true },
  { text: 'Discipline and delayed gratification are essential for success.', dim: 0 },
  { text: 'Maintaining consistent physical health habits (diet, exercise) is worth long-term benefits.', dim: 0 },
  { text: 'Practices such as meditation, reflection, or mindfulness improve my decision-making over time.', dim: 0 },
  // D1 — Rules vs Discretion
  { text: 'Systems function best when rules are consistent and predictable.', dim: 1 },
  { text: 'Leaders should rarely be allowed to override established rules.', dim: 1 },
  { text: 'Stability in rules is more important than flexibility in interpretation.', dim: 1 },
  { text: 'Laws should apply equally regardless of status or position.', dim: 1 },
  { text: 'Exceptional circumstances sometimes require rule flexibility.', dim: 1, reverse: true },
  { text: 'A principles-based system is more reliable than one based on discretion.', dim: 1 },
  // D2 — Institutional Trust
  { text: 'Central authorities generally act in the long-term public interest.', dim: 2, reverse: true },
  { text: 'Institutions tend to expand their power over time regardless of intent.', dim: 2 },
  { text: 'Emergency situations justify expanded authority for central institutions.', dim: 2, reverse: true },
  { text: 'Large institutions manage complexity better than decentralized systems.', dim: 2, reverse: true },
  { text: 'Local communities are often more trustworthy than distant institutions.', dim: 2 },
  { text: 'Institutions tend to prioritize self-preservation over public accountability.', dim: 2 },
  // D3 — Scarcity & Value Perception
  { text: 'Scarcity is fundamental to how value is created.', dim: 3 },
  { text: 'Technology and policy can eliminate most meaningful scarcity.', dim: 3, reverse: true },
  { text: 'Constraints often improve creativity and decision-making.', dim: 3 },
  { text: 'Money expansion (e.g., debt or money creation) can sustainably create real prosperity.', dim: 3, reverse: true },
  { text: 'Natural limits should be respected in economic systems.', dim: 3 },
  { text: 'Scarcity is primarily a perception shaped by systems and policy.', dim: 3, reverse: true },
  // D4 — Personal Sovereignty & Responsibility
  { text: 'Individuals should have direct control over their key assets.', dim: 4 },
  { text: 'People should be responsible for the consequences of their financial decisions.', dim: 4 },
  { text: 'Independence from intermediaries is worth reduced convenience.', dim: 4 },
  { text: 'Reliance on institutions is generally the safest option.', dim: 4, reverse: true },
  { text: 'Self-custody and personal control are important values.', dim: 4 },
  { text: 'Societies function better when individuals take greater responsibility.', dim: 4 },
  { text: 'Building personal discipline is essential for independence and resilience.', dim: 4 },
  // D5 — Family, Legacy & Continuity
  { text: 'Family is a foundational structure for a stable society.', dim: 5 },
  { text: 'Decisions should consider long-term impact on future generations.', dim: 5 },
  { text: 'Creating something that outlasts your lifetime is meaningful.', dim: 5 },
  { text: 'Providing for future generations is an important responsibility.', dim: 5 },
  { text: 'Continuity across generations is more important than short-term success.', dim: 5 },
  { text: 'Resource stewardship for future generations is a moral responsibility.', dim: 5 },
  { text: 'Strong families contribute more to society than institutional programs alone.', dim: 5 },
  { text: 'Family obligations should often take priority over personal ambition.', dim: 5, reverse: true },
  // D6 — Decentralization & Local Systems
  { text: 'Problems are best solved by those closest to them.', dim: 6 },
  { text: 'Local cooperation often outperforms centralized planning.', dim: 6 },
  { text: 'Central coordination can improve efficiency even if it reduces autonomy.', dim: 6, reverse: true },
  { text: 'Decision-making should occur at the lowest effective level.', dim: 6 },
  { text: 'Decentralized systems are more resilient even if less efficient.', dim: 6 },
  { text: 'Trust is stronger in local networks than in centralized systems.', dim: 6 },
  // D7 — Systems Thinking & Incentives
  { text: 'Incentives shape behavior more than intentions or beliefs.', dim: 7 },
  { text: 'Institutions tend to evolve toward self-preservation.', dim: 7 },
  { text: 'Concentrated power produces predictable structural risks over time.', dim: 7 },
  { text: 'Good intentions reliably lead to good outcomes in policy.', dim: 7, reverse: true },
  { text: 'Understanding incentives is essential for decision-making.', dim: 7 },
  { text: 'Most systems produce unintended consequences that must be accounted for.', dim: 7 },
  { text: 'Second-order thinking is critical for understanding complex systems.', dim: 7 }
];

// Dimensions in scoring order. `weight` values sum to 1.00.
// `interp` gives a short read for high / mid / low dimension means.
const DIMENSIONS = [
  {
    key: 'time', name: 'Time Preference & Self-Discipline', weight: 0.17,
    high: 'Strong future orientation: you weight long-term outcomes and delayed gratification heavily.',
    mid: 'A balance of present enjoyment and future planning, decided case by case.',
    low: 'A present-focused lean: flexibility and immediate outcomes carry more weight for you.'
  },
  {
    key: 'rules', name: 'Rules vs Discretion', weight: 0.16,
    high: 'You favour consistent, predictable rules applied equally over case-by-case discretion.',
    mid: 'You value rules but accept that judgement and exceptions have their place.',
    low: 'You lean toward flexible, discretion-based decision-making over fixed rules.'
  },
  {
    key: 'institutions', name: 'Institutional Skepticism', weight: 0.13,
    high: 'You are notably skeptical of central institutions and wary of how their power evolves.',
    mid: 'You trust institutions conditionally: useful, but not above scrutiny.',
    low: 'You broadly trust large central institutions to manage complexity and act in good faith.'
  },
  {
    key: 'scarcity', name: 'Scarcity & Value Perception', weight: 0.11,
    high: 'You see scarcity and constraints as fundamental to value and good decisions.',
    mid: 'You see value as partly shaped by scarcity and partly by systems and policy.',
    low: 'You see scarcity as largely a product of policy that technology can engineer away.'
  },
  {
    key: 'sovereignty', name: 'Personal Sovereignty & Responsibility', weight: 0.12,
    high: 'You strongly value direct control, self-custody and personal responsibility.',
    mid: 'You value independence but weigh it against the convenience of intermediaries.',
    low: 'You lean toward relying on institutions and intermediaries for safety and ease.'
  },
  {
    key: 'family', name: 'Family, Legacy & Continuity', weight: 0.12,
    high: 'Multi-generational continuity, legacy and stewardship are core to your values.',
    mid: 'You value family and legacy alongside personal goals, without one dominating.',
    low: 'You weight present-day and individual priorities over long-horizon legacy thinking.'
  },
  {
    key: 'decentralization', name: 'Decentralization & Local Systems', weight: 0.08,
    high: 'You favour solving problems locally and trust decentralized, resilient networks.',
    mid: 'You see roles for both local autonomy and central coordination.',
    low: 'You favour central coordination for the efficiency and scale it can provide.'
  },
  {
    key: 'systems', name: 'Systems Thinking & Incentives', weight: 0.11,
    high: 'You instinctively read incentives, second-order effects and structural risk.',
    mid: 'You consider incentives and consequences, though not always systematically.',
    low: 'You weight intentions and direct effects over incentive-structure analysis.'
  }
];

// Archetype bands over the 0–100 BAI score, with the full report content.
const ARCHETYPES = [
  {
    min: 0, max: 29, name: 'Fiat Dependence Archetype', subtitle: 'The System Reliant Executor',
    overview:
      'Your responses describe someone who works comfortably within established systems and trusts that large, capable institutions are the right bodies to manage complexity. You tend to see central coordination as a feature rather than a flaw: when problems are big, you want competent organisations with the authority and flexibility to act. This is an executor’s worldview. You are oriented toward operating effectively inside the structures that already exist, rather than redesigning or stepping outside them. ' +
      'You likely place real value on convenience, stability and the safety nets that intermediaries provide. Delegating custody, decision-making and risk to trusted institutions feels sensible, not naïve. It frees your attention for the things you actually want to do. Where others see fragility in concentrated systems, you are more inclined to see expertise, scale and the ability to respond quickly when circumstances demand it. ' +
      'This orientation has clear strengths. You are adaptable inside complex organisations, you cooperate well with rules set by others, and you are unlikely to burn energy fighting systems that mostly work. You take a pragmatic view: if a service is reliable and convenient, the philosophical question of who controls it matters less than whether it does its job. ' +
      'The trade-off is exposure. A worldview built on institutional reliance is only as safe as the institutions themselves, and it can underweight what happens when incentives drift, rules change, or access is withdrawn. The BAI frames this not as a deficiency but as a tendency: a particular bet about where safety comes from. Many people in this band are simply optimising for a busy life, and that is a legitimate strategy. The questions worth sitting with are quieter ones: how much of your resilience depends on others continuing to behave well, and where a little more personal control might be worth a little less convenience.',
    money: {
      savings: 'Comfortable using mainstream financial products and credit; saving is shaped more by convenience than by a long-horizon accumulation strategy.',
      risk: 'You prefer the perceived safety of established providers and are wary of going it alone.',
      trust: 'High confidence that institutions will safeguard your interests and manage complexity well.',
      ownership: 'You favour custodied, intermediated ownership: convenience and recoverability over direct control.'
    },
    strengths: ['Adapts smoothly within complex organisations and rules', 'Pragmatic and low-friction, without fighting systems that work', 'Comfortable delegating to specialists and trusted services', 'Cooperative and stable in structured environments'],
    blindspots: ['Resilience depends on institutions continuing to behave well', 'Single points of failure if access or rules change', 'May underweight incentive drift and counterparty risk', 'Convenience can quietly crowd out personal control'],
    path: 'A natural next step is the Institutional Trust Archetype: keeping the trust in structure, but starting to ask which functions are worth holding more directly.'
  },
  {
    min: 30, max: 44, name: 'Institutional Trust Archetype', subtitle: 'The Structured Participant',
    overview:
      'Your responses describe a structured participant: someone who values order, predictability and the steadying role that institutions play, while keeping a measure of healthy scrutiny. You are not uncritical of authority, but your default is that well-run systems and capable organisations are usually worth trusting. You like clear rules, defined processes and the sense that someone competent is accountable for the whole. ' +
      'This is a stabilising worldview. You tend to be reliable, rule-respecting and good at operating within frameworks others have built. You appreciate that complex societies need coordination, and you’re willing to accept some loss of personal autonomy in exchange for efficiency, scale and shared safety nets. At the same time, you are beginning to notice the seams: that institutions can prioritise their own continuity, that emergencies get used to justify expanded power, and that rules are not always applied evenly. ' +
      'Your strengths are consistency and constructive participation. You can be trusted to follow through, to respect commitments, and to improve systems from the inside rather than abandoning them. You bring a temperament that organisations depend on: cooperative, dependable and oriented toward stability over disruption. ' +
      'The tendency to watch for is over-trust: assuming that because a system is large and established, its incentives are aligned with yours. Your own answers hint at an awareness of this tension: you value rules and equal treatment, yet still lean toward central management when stakes are high. The growth edge here is selective skepticism: keeping faith in good structures while learning to distinguish institutions that earn trust from those that merely assume it. None of this is framed as right or wrong. It’s a profile of where you currently place your confidence, and how evenly.',
    money: {
      savings: 'Disciplined within conventional vehicles; you save steadily through trusted, regulated channels.',
      risk: 'Moderate and stability-seeking: you prefer well-understood, lower-variance options.',
      trust: 'Generally high trust in institutions, tempered by a growing eye for accountability.',
      ownership: 'Mostly intermediated ownership, with early curiosity about holding some things more directly.'
    },
    strengths: ['Reliable, consistent and rule-respecting', 'Improves systems from within rather than abandoning them', 'Balances order with an emerging critical eye', 'Strong cooperative and follow-through behaviour'],
    blindspots: ['Can extend trust to institutions that haven’t earned it', 'May accept expanded authority too readily in emergencies', 'Slow to notice misaligned incentives in familiar systems', 'Stability preference can resist worthwhile change'],
    path: 'You may evolve toward the Hybrid Rationalist Archetype as your selective skepticism sharpens into deliberate case-by-case judgement.'
  },
  {
    min: 45, max: 55, name: 'Hybrid Rationalist Archetype', subtitle: 'The Adaptive Balancer',
    overview:
      'Your responses place you near the centre of the index, the mark of an adaptive balancer who resists fixed ideological positions. You don’t reflexively trust institutions, nor do you reflexively reject them; you evaluate each case on its merits. Sometimes central coordination is clearly the better tool, sometimes local autonomy and self-reliance are, and you’re comfortable holding both ideas without forcing a resolution. ' +
      'This is a pragmatic, reality-tested worldview. You weigh trade-offs explicitly: efficiency against resilience, convenience against control, rules against discretion. You can argue both sides credibly, which makes you a useful translator between people who hold stronger, opposite convictions. You tend to update your views when evidence changes, and you’re suspicious of anyone selling certainty in either direction. ' +
      'Your strengths are flexibility, nuance and intellectual honesty. You’re unlikely to be captured by a single narrative, and you can adopt the right structure for the situation rather than the structure your tribe prefers. In a world that rewards loud, simple positions, your willingness to say “it depends” (and mean it) is genuinely valuable. ' +
      'The trade-off is that balance can shade into indecision, and breadth into a lack of commitment. A worldview with no anchor can be pushed around by whoever framed the question last, and the constant weighing of options has real costs in time and conviction. Your own pattern of answers shows this: clear leanings on some dimensions, deliberate neutrality on others. The question worth sitting with is where, beneath the case-by-case reasoning, your non-negotiables actually lie: the few principles you would not trade away even when the pragmatic calculation says you could. Naming those doesn’t make you less adaptive; it gives your adaptability a centre to flex around.',
    money: {
      savings: 'A diversified, pragmatic mix: you spread savings across approaches rather than committing to one philosophy.',
      risk: 'Balanced and context-driven; risk appetite shifts with the situation, not a fixed doctrine.',
      trust: 'Conditional trust: institutions and individuals both earn it case by case.',
      ownership: 'A blend of custodied and self-held assets, chosen for fit rather than ideology.'
    },
    strengths: ['Evaluates each situation on its merits', 'Updates views as evidence changes', 'Translates between opposing camps', 'Resistant to single-narrative capture'],
    blindspots: ['Balance can become chronic indecision', 'May lack firm anchoring principles', 'Susceptible to the last framing heard', 'Constant re-weighing has time and conviction costs'],
    path: 'You could move toward either pole; many in this band drift toward the Sovereignty Seeker Archetype as they identify the principles they won’t trade away.'
  },
  {
    min: 56, max: 70, name: 'Sovereignty Seeker Archetype', subtitle: 'The Emerging Self-Custodian',
    overview:
      'Your responses describe an emerging self-custodian: someone who has begun to favour personal control, direct responsibility and independence from intermediaries. You increasingly see that convenience often carries a hidden cost in autonomy, and you’re willing to accept some friction to hold more of your own decisions, assets and risk directly. The instinct to ask “what happens if the institution behind this changes its mind?” is becoming a default rather than an afterthought. ' +
      'This worldview blends self-reliance with a sharpening read of incentives. You tend to value rules that can’t be bent for the powerful, scarcity as a real constraint that gives things meaning, and decentralization as a source of resilience. You’re not fully outside the conventional system, but you’re deliberately reducing your dependence on it and building the skills and habits that independence requires. ' +
      'Your strengths are responsibility, resilience and follow-through. You take ownership of outcomes rather than outsourcing them, you plan over longer horizons, and you’re willing to do the unglamorous work that self-custody demands. People in this band often combine practical competence with a principled streak. They want both to understand the system and to be less captured by it. ' +
      'The tendency to watch for is the cost of going it alone before the skills are fully in place: self-custody concentrates responsibility as well as control, and mistakes land squarely on you. There can also be a pull toward over-correcting, treating all intermediaries as adversaries when some are genuinely useful tools. Framed as a worldview rather than a verdict, your profile suggests someone in active transition: past simple trust in institutions, not yet a fully self-sufficient builder, and growing steadily toward the latter.',
    money: {
      savings: 'A long-horizon saver building independent reserves; you increasingly prefer assets you can hold and verify yourself.',
      risk: 'You accept personal responsibility for risk and tolerate friction to keep control.',
      trust: 'Trust is earned and verified: you default to skepticism of distant intermediaries.',
      ownership: 'Shifting deliberately toward self-custody and direct, disintermediated ownership.'
    },
    strengths: ['Takes direct ownership of outcomes', 'Long-horizon, resilience-oriented planning', 'Sharpening read of incentives and risk', 'Willing to do the work independence requires'],
    blindspots: ['Self-custody concentrates responsibility, so mistakes land on you', 'Can over-correct and reject genuinely useful intermediaries', 'Skill gaps may lag ambition during the transition', 'Independence can edge toward unnecessary isolation'],
    path: 'You are trending toward the Bitcoin Maximalist Archetype as your self-custody skills and principled conviction consolidate.'
  },
  {
    min: 71, max: 85, name: 'Bitcoin Maximalist Archetype', subtitle: 'The Self-Sovereign Builder',
    overview:
      'Your responses describe a self-sovereign builder: someone whose worldview is strongly organised around personal control, fixed and predictable rules, hard scarcity, long-term thinking and a deep skepticism of concentrated power. You don’t just prefer independence; you build for it. You tend to design your life and decisions so that you depend as little as possible on the goodwill of institutions, and so that the systems you rely on are resilient, verifiable and hard to capture. ' +
      'This is a coherent, principled worldview with a strong incentive lens. You instinctively ask who controls a system, how its rules can change, and who benefits when they do. You value delayed gratification and stewardship, often with an eye on generations beyond your own. Scarcity, to you, isn’t a problem to engineer away. It’s the very thing that anchors value and disciplines decisions. You treat self-custody and personal responsibility as defaults, not options. ' +
      'Your strengths are conviction, foresight and structural thinking. You plan over long horizons, you’re hard to mislead with good intentions unbacked by good incentives, and you build things meant to last. You tend to be self-reliant without being passive, actively constructing the independence others only talk about. ' +
      'The tendency worth watching is the shadow side of strong conviction: certainty can harden into rigidity, and a sharp skepticism of institutions can become a blanket rejection that misses cases where coordination genuinely helps. Strongly held worldviews also filter information, making disconfirming evidence easy to dismiss. None of this makes the orientation wrong. The BAI presents it as one powerful way of seeing the world, with real strengths and real blind spots. Your growth edge is holding the conviction while keeping the door open to nuance, and to the people and tools that don’t fit the frame.',
    money: {
      savings: 'A committed long-term saver in scarce, self-custodied assets; low time preference drives steady accumulation.',
      risk: 'You accept full personal responsibility and prize verifiability over convenience.',
      trust: 'Minimise-trust by default: you rely on rules and verification, not institutions’ goodwill.',
      ownership: 'Strong preference for direct self-custody and assets you fully control.'
    },
    strengths: ['Deep conviction paired with long-horizon foresight', 'Reads incentives and structural risk instinctively', 'Builds resilient, hard-to-capture systems', 'Self-reliant and stewardship-minded across generations'],
    blindspots: ['Conviction can harden into rigidity', 'Blanket institutional rejection misses useful coordination', 'Strong priors filter out disconfirming evidence', 'Self-sufficiency can undervalue collaboration'],
    path: 'At the far end you trend toward the Sovereign Architect Archetype, moving from building for yourself to designing systems others can use.'
  },
  {
    min: 86, max: 100, name: 'Sovereign Architect Archetype', subtitle: 'The System Designer',
    overview:
      'Your responses place you at the far end of the index: a system designer whose worldview is unusually coherent across every dimension the BAI measures. Low time preference, a strong preference for fixed rules over discretion, deep skepticism of concentrated power, respect for hard scarcity, a sovereignty-first stance, multi-generational thinking, faith in decentralization and a reflexive incentive lens all reinforce one another. You don’t just operate inside systems or opt out of them. You think about how systems themselves should be built. ' +
      'This is an architect’s orientation. You tend to reason from first principles and second-order effects, asking not only what a rule does but what behaviour it incentivises and how it will be gamed over time. You design for the case where the people running a system are not benevolent, preferring structures that work regardless of who holds the keys. Stewardship across generations is a natural frame for you, and you’re comfortable accepting near-term friction for long-term, structural soundness. ' +
      'Your strengths are rare: principled consistency, foresight, and the ability to see whole systems and their failure modes at once. You can hold a long time horizon and a hard-nosed view of incentives simultaneously, which makes you effective at building things meant to outlast their builders. ' +
      'The very coherence that is your strength is also the tendency to watch. A worldview this internally consistent can become a closed loop: elegant, self-confirming and resistant to evidence that doesn’t fit. Designing for adversarial conditions can tip into assuming bad faith everywhere, and first-principles confidence can underweight messy, local, human realities that don’t reduce to clean incentives. The BAI offers this as a worldview, not a verdict: a powerful lens with characteristic blind spots. Your growth edge is to keep the architectural clarity while staying genuinely open to the parts of the world your model doesn’t yet capture.',
    money: {
      savings: 'A first-principles long-term allocator; you structure savings around scarcity, self-custody and durability across decades.',
      risk: 'You design for adversarial conditions and accept full responsibility by default.',
      trust: 'Trust-minimised by design: you build for the case where no party can be assumed benevolent.',
      ownership: 'Total preference for direct, verifiable self-custody and systems you control end to end.'
    },
    strengths: ['Reasons from first principles and second-order effects', 'Designs systems that work regardless of who runs them', 'Exceptional long-horizon and structural foresight', 'Principled consistency across every dimension'],
    blindspots: ['Internal coherence can become a closed, self-confirming loop', 'Adversarial design can assume bad faith everywhere', 'May underweight messy, local human realities', 'Hard to update when evidence contradicts the model'],
    path: 'This is the index’s far pole. Development here is depth rather than direction: refining the model while keeping it open to what it doesn’t yet capture.'
  }
];

// ── Scoring helpers ───────────────────────────────────────────────────────────
const archetypeFor = (bai) => ARCHETYPES.find((a) => bai >= a.min && bai <= a.max) || ARCHETYPES[2];

const tierText = (dim, avg) => (avg >= 5.0 ? dim.high : avg >= 3.5 ? dim.mid : dim.low);

// Secondary modifiers, evaluated at the BAI spec's thresholds.
// NOTE: the spec's Institutional-Trust dimension is reverse-scored, so a HIGH score
// means strong skepticism of central institutions (not confidence in them). The
// spec's modifier label "High Institutional Confidence" was therefore inconsistent
// with its own scoring; we keep the >5.5 threshold but use the correct label.
function modifiersFor(means) {
  const out = [];
  if (means[0] > 6.0) out.push({ name: 'High Future Orientation', why: 'An especially low time preference: long-term outcomes dominate your choices.' });
  if (means[4] > 6.0) out.push({ name: 'Strong Sovereignty Drive', why: 'A pronounced pull toward direct control, self-custody and personal responsibility.' });
  if (means[2] > 5.5) out.push({ name: 'High Institutional Skepticism', why: 'A strong wariness of central institutions and how their power and incentives evolve over time.' });
  if (means[6] > 6.0) out.push({ name: 'Decentralization Preference', why: 'A clear preference for local, decentralized problem-solving over central coordination.' });
  if (means[7] > 6.0) out.push({ name: 'Systems Thinker', why: 'You instinctively reason about incentives, second-order effects and structural risk.' });
  return out;
}

function questionTrial(q, index, total) {
  return {
    type: htmlButtonResponse,
    stimulus: `<div class="screen question">
      <p class="q-num">Question ${index + 1} of ${total}</p>
      <p class="q-text">${q.text}</p>
    </div>`,
    choices: LIKERT,
    button_html: (choice) => `<button class="likert-btn">${choice}</button>`,
    button_layout: 'grid',
    grid_columns: 1,
    data: { task: 'bai', dim: q.dim, reverse: !!q.reverse },
    on_finish: (d) => {
      const numeric = d.response + 1; // 1–7
      d.value = d.reverse ? 8 - numeric : numeric; // adjusted score
    }
  };
}

// ── Report builders (kept small so each stays readable) ───────────────────────
function dimensionRows(means) {
  return DIMENSIONS.map((dim, i) => {
    const avg = means[i];
    const pct = ((avg - 1) / 6) * 100;
    return `<div class="dim-row">
        <div class="dim-head"><span class="dim-name">${dim.name}</span><span class="dim-val">${avg.toFixed(2)} / 7</span></div>
        <div class="dim-bar"><div class="dim-fill" style="width:${pct}%"></div></div>
        <p class="dim-interp">${tierText(dim, avg)}</p>
      </div>`;
  }).join('');
}

function modifierBlock(mods) {
  if (!mods.length) return '<p class="report-empty">No secondary modifiers were triggered. Your dimension scores sit below the threshold levels.</p>';
  return mods.map((m) => `<div class="modifier"><span class="modifier-chip">${m.name}</span><p class="modifier-why">${m.why}</p></div>`).join('');
}

const listBlock = (items) => `<ul class="report-list">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;

function buildReport(bai, arch, means, mods) {
  const a = arch;
  return `
    <section class="screen results bai-report">
      <p class="eyebrow">Bitcoin Alignment Index</p>
      <div class="score">${bai}<span class="score-suffix">/100</span></div>
      <div class="spectrum"><div class="spectrum-bar"></div><div class="spectrum-marker" style="left:${bai}%"></div></div>
      <div class="spectrum-ends"><span>Fiat and institutional</span><span>Sovereign and Bitcoin</span></div>
      <p class="band-title">${a.name}</p>
      <p class="archetype-subtitle">“${a.subtitle}”</p>

      <div class="report-section"><h3>Archetype overview</h3><p class="report-prose">${a.overview}</p></div>
      <div class="report-section"><h3>Dimension breakdown</h3>${dimensionRows(means)}</div>
      <div class="report-section"><h3>Secondary modifiers</h3>${modifierBlock(mods)}</div>
      <div class="report-section"><h3>Money & decision-making profile</h3>
        <p class="report-prose"><strong>Savings behaviour.</strong> ${a.money.savings}</p>
        <p class="report-prose"><strong>Risk profile.</strong> ${a.money.risk}</p>
        <p class="report-prose"><strong>Trust profile.</strong> ${a.money.trust}</p>
        <p class="report-prose"><strong>Asset ownership.</strong> ${a.money.ownership}</p>
      </div>
      <div class="report-section"><h3>Strengths</h3>${listBlock(a.strengths)}</div>
      <div class="report-section"><h3>Potential blind spots</h3>${listBlock(a.blindspots)}</div>
      <div class="report-section"><h3>Likely development path</h3><p class="report-prose">${a.path}</p></div>

      <p class="disclaimer">
        The BAI is a reflective, <strong>for-fun</strong> map of worldview tendencies: how you lean on
        time, trust, scarcity, sovereignty and systems. It is <strong>not</strong> a Bitcoin-knowledge test,
        a financial recommendation, or a judgement: no archetype is better or worse than another. Results are
        leanings, not objective truths. Everything is computed on your device. We only store the email you choose to share.
      </p>
      <button id="retake" class="primary-btn">Take it again</button>
      <button id="home" class="secondary-btn">All tests</button>
    </section>`;
}

export const baiTest = {
  id: 'bai',
  title: 'Bitcoin Alignment Index',
  tagline: 'How you lean on time, trust, scarcity and sovereignty. Not a knowledge test.',
  badge: 'Worldview',
  meta: `${QUESTIONS.length} questions, about 9 minutes`,

  build() {
    const timeline = [
      {
        type: htmlButtonResponse,
        stimulus: `<div class="screen info">
          <h2>Bitcoin Alignment Index</h2>
          <p>${QUESTIONS.length} statements about how you naturally think about time, trust, scarcity, responsibility, family, decentralization and systems.</p>
          <p>There are no right or wrong answers, and <strong>no Bitcoin knowledge is needed</strong>. It measures worldview alignment, not expertise. Answer on a 1–7 scale with your honest first instinct.</p>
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
    // Per-dimension means over adjusted item scores.
    const means = DIMENSIONS.map((_, i) => {
      const vals = jsPsych.data.get().filter({ task: 'bai', dim: i }).select('value');
      return vals.count() ? vals.mean() : 4;
    });
    // Weighted mean (weights sum to 1) → normalise to 0–100.
    const weighted = DIMENSIONS.reduce((sum, dim, i) => sum + means[i] * dim.weight, 0);
    const bai = Math.round(((weighted - 1) / 6) * 100);
    const arch = archetypeFor(bai);
    const mods = modifiersFor(means);

    document.getElementById('app').innerHTML = buildReport(bai, arch, means, mods);

    const { onRetake, onHome } = nav || {};
    if (onRetake) document.getElementById('retake').addEventListener('click', onRetake);
    if (onHome) document.getElementById('home').addEventListener('click', onHome);
  }
};
