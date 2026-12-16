// Store only two cumulative counts, separate from the synced study records.
function totals(key) {
  try {
    const { attempted, correct } = JSON.parse(localStorage.getItem(key));
    if (
      Number.isSafeInteger(attempted) &&
      Number.isSafeInteger(correct) &&
      attempted >= correct &&
      correct >= 0
    )
      return { attempted, correct };
  } catch {
    /* Storage may be unavailable or empty. */
  }
  return { attempted: 0, correct: 0 };
}

export function recordAnswer(key, ok) {
  const counts = totals(key);
  counts.attempted++;
  if (ok) counts.correct++;
  try {
    localStorage.setItem(key, JSON.stringify(counts));
  } catch {
    /* Practice still works without storage. */
  }
}

const beam = `<svg viewBox="0 0 300 126" aria-hidden="true">
  <path d="M24 58 264 12V104Z" fill="currentColor" fill-opacity=".13" stroke="currentColor"/>
  <path d="M24 58H264" stroke="currentColor" stroke-dasharray="4 5"/>
  <circle cx="24" cy="58" r="11" fill="none" stroke="currentColor"/>
  <circle cx="24" cy="58" r="6" fill="currentColor"/>
  <path d="M144 35V81" stroke="var(--text)" stroke-width="4" stroke-linecap="round"/>
  <path d="M264 12V104" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
  <g text-anchor="middle" font-size="14" font-weight="600">
    <text x="144" y="104" fill="var(--text)">36 in</text>
    <text x="264" y="124" fill="currentColor">72 in</text>
  </g>
</svg>`;

export function dashboard(key) {
  const { attempted, correct } = totals(key);
  const accuracy = attempted
    ? Math.round((100 * correct) / attempted) + "%"
    : "—";
  return `<div class="lab-home">
    <div class="lab-paths">
      <a href="#math/learn">
        <div class="lab-preview" aria-hidden="true">${beam}</div>
        <h2>Learn</h2>
        <p>Explore a concept with interactive diagrams and worked examples.</p>
      </a>
      <a href="#math/practice">
        <div class="lab-preview" aria-hidden="true">
          <div class="sample-math"><small>Calculate mAs</small>
            <strong>200 mA × 0.05 s</strong>
            <div>10.0 mAs <b>✓</b></div>
          </div>
        </div>
        <h2>Practice</h2>
        <p>Choose your topics and difficulty, then check each answer as you go.</p>
      </a>
    </div>
    <section class="lab-totals"><h2>Practice on this device</h2>
      <dl><div><dt>Answered</dt><dd>${attempted.toLocaleString()}</dd></div>
      <div><dt>Correct</dt><dd>${correct.toLocaleString()}</dd></div>
      <div><dt>Accuracy</dt><dd>${accuracy}</dd></div></dl>
    </section>
  </div>`;
}
