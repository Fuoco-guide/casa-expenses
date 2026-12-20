/* ---------- the Spent card on Home (batch D, 18 December 2026, from Pluty v46) ----------
   The card replaces the ring: "Spent", the figure of the house, a pill with the change against
   the month before, then Left or Over and Daily avg. In Month the running total of the month is
   drawn on the right, the month before dotted behind it, an amber halo on today.
   The chart is explained two ways, as in Pluty:
   1. a finger on the chart shows any day ("Spent by 12 Dec", "vs 12 Nov"), like the Stats line
   2. the "i" opens a white sheet: the answer first, the chart drawing itself, what Left and
      Daily avg mean
   Pluty's first time tour is NOT ported (Debora, port plan of 18 Dec: no Home tour).
   Phones 350 wide or less get layout S2: the chart top right and the figures in a strip.
   Only house categories count (statsShared), like the figure itself. */

const HOME_CHART = { w: 200, h: 200 };
// what the card shows now: the line model of the month, or null when there is no chart
let homeChart = null;

const HOME_COLORS = { left: '#6EE7B7', over: '#FF8A80', overText: '#FFC9C2', avg: 'rgba(255, 255, 255, 0.55)' };

function homeTri(up) {
  return `<svg class="sc-tri" width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><path d="${up ? 'M6 2 11 10H1Z' : 'M6 10 1 2H11Z'}" fill="currentColor"/></svg>`;
}
// "12 Dec": a day and its month never part
function homeShort(iso) {
  return statsDate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).replace(/ /g, ' ');
}

// The month on screen as one line, with the month before when it can be compared fairly
// (the same rule as Stats). Null in Day, Week, Year, picked dates and an empty month.
function homeChartModel(frame) {
  if (frame.period !== 'month' || state.statsPicked) return null;
  const shared = statsShared();
  if (!statsBetween(shared, frame.start, frame.end).length) return null;
  const cmp = statsCompare(frame, shared, null);
  const m = statsLineModel(frame, shared, cmp ? shared : null);
  if (m.upto < 1) return null;
  const top = Math.max(m.drawn[m.upto], m.prev.length ? m.prevDrawn[m.prev.length] : 0, 0.01) * 1.22;
  return { ...m, cmp, frame, chartTop: top };
}
// The difference on day d against the same day of the month before (its last day when shorter).
function homeDiffAt(m, d) {
  if (!m.prev.length) return null;
  // a finished month on its last day is read against the whole month before, like its pill
  // (February against all of January, Rita)
  const p = !m.frame.current && d === m.upto ? m.prev.length : Math.min(d, m.prev.length);
  return { diff: m.sum[d] - m.prevSum[p], prevIso: m.prevDates[p - 1] };
}

// A running total as a smooth path, the same curve as the Stats line.
function homePath(drawn, x, y, from = 0, to = drawn.length - 1) {
  let out = '';
  for (let d = from; d <= to; d++) {
    if (d === from) { out += `M${x(d).toFixed(1)},${y(drawn[d]).toFixed(1)}`; continue; }
    const mid = ((x(d - 1) + x(d)) / 2).toFixed(1);
    out += `C${mid},${y(drawn[d - 1]).toFixed(1)} ${mid},${y(drawn[d]).toFixed(1)} ${x(d).toFixed(1)},${y(drawn[d]).toFixed(1)}`;
  }
  return out;
}
// The shaded part between the two lines, from the first day to `upto`.
function homeBandPath(m, x, y, upto) {
  const last = Math.min(upto, m.prev.length);
  if (last < 1) return '';
  let back = '';
  for (let d = last; d >= 0; d--) back += `L${x(d).toFixed(1)},${y(m.prevDrawn[d]).toFixed(1)}`;
  return homePath(m.drawn, x, y, 0, last) + back + 'Z';
}

function homeChartSVG(m) {
  const { w, h } = HOME_CHART;
  const x = (d) => (d / m.n) * w, y = (v) => h - (v / m.chartTop) * (h - 26);
  let grid = '';
  for (let i = 1; i < 5; i++) grid += `<line class="sc-grid" x1="0" x2="${w}" y1="${(h / 5 * i).toFixed(1)}" y2="${(h / 5 * i).toFixed(1)}"/><line class="sc-grid" y1="0" y2="${h}" x1="${(w / 5 * i).toFixed(1)}" x2="${(w / 5 * i).toFixed(1)}"/>`;
  const now = homePath(m.drawn, x, y, m.from, m.upto);
  const less = m.prev.length && m.sum[m.upto] - m.prevSum[Math.min(m.upto, m.prev.length)] <= 0;
  const ex = x(m.upto).toFixed(1), ey = y(m.drawn[m.upto]).toFixed(1);
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="sc-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    ${grid}
    ${m.prev.length ? `<path class="sc-band ${less ? 'less' : 'more'}" d="${homeBandPath(m, x, y, m.upto)}"/><path class="sc-prev" d="${homePath(m.prevDrawn, x, y)}"/>` : ''}
    <path d="${now}L${ex},${h}L${x(m.from).toFixed(1)},${h}Z" fill="url(#sc-fill)"/>
    <line class="sc-drop" x1="${ex}" x2="${ex}" y1="${ey}" y2="${h}"/>
    <path class="sc-now" d="${now}"/>
  </svg>`;
}
// Where a day sits in the chart box, in percent, so round dots stay round on any width.
function homeChartPoint(m, d, prev) {
  const { h } = HOME_CHART;
  const v = prev ? m.prevDrawn[Math.min(d, m.prev.length)] : m.drawn[d];
  return { left: (d / m.n) * 100, top: ((h - (v / m.chartTop) * (h - 26)) / h) * 100 };
}

// The pill and its words: "▼ €64.00 vs last month". Same figure: the words alone, no arrow.
function homeChangeHTML(diff, vsText, sameText) {
  if (Math.abs(diff) < 0.005) return `<span class="sc-vs">${escapeHTML(sameText)}</span>`;
  const up = diff > 0;
  return `<span class="sc-pill ${up ? 'up' : 'down'}">${homeTri(up)}<b>${displayAmount(Math.abs(diff), 11)}</b></span><span class="sc-vs">${escapeHTML(vsText)}</span>`;
}

// One figure row: a coloured dot, the name, the value.
function homeFactHTML(label, value, dot, tone) {
  return `<div class="sc-fact"><span class="sc-k">${dot ? `<i style="background:${dot}"></i>` : '<i class="none"></i>'}${escapeHTML(label)}</span><b${tone ? ` style="color:${tone}"` : ''}>${value}</b></div>`;
}

// Draws the card. Called by renderDashboard with the figures it already counted.
function renderSpentCard(frame, totalSpent, facts, average, averageLabel) {
  const card = document.getElementById('spent-card');
  const text = document.getElementById('overall-wheel');
  const factsBox = document.getElementById('home-facts');
  const chartBox = document.getElementById('sc-chart');
  const info = document.getElementById('sc-info');
  const inMonth = frame.period === 'month' && !state.statsPicked;
  homeChart = homeChartModel(frame);
  const m = homeChart;
  card.classList.toggle('has-chart', !!m);
  chartBox.classList.toggle('hidden', !m);
  info.classList.toggle('hidden', !m);

  const amount = displayAmount(totalSpent, m ? 11 : 13);
  const label = inMonth ? 'Spent' : escapeHTML(frame.cap);
  const dates = inMonth ? '' : periodDates(frame);
  const monthName = statsDate(frame.start).toLocaleDateString('en-GB', { month: 'long' });
  let change = '', spokenChange = '';
  if (m && m.cmp) {
    const vs = frame.current ? 'vs last month' : fill('vs {month}', { month: frame.prevTitle });
    const same = frame.current ? 'Same as last month' : fill('Same as {month}', { month: frame.prevTitle });
    change = homeChangeHTML(m.cmp.diff, vs, same);
    spokenChange = Math.abs(m.cmp.diff) < 0.005 ? fill('The same as {when}', { when: frame.prevText })
      : fill(m.cmp.diff > 0 ? '{amount} more than {when}' : '{amount} less than {when}', { amount: displayAmount(Math.abs(m.cmp.diff)), when: frame.prevText });
  }
  text.innerHTML = `
    <div class="sc-label" id="sc-label">${label}</div>
    <div class="dial-amount sc-amount ${amountSize(amount)}" id="sc-amount">${splitAmountHTML(amount)}</div>
    ${dates ? `<div class="sc-dates">${escapeHTML(dates)}</div>` : ''}
    <div class="sc-change" id="sc-change"${change ? '' : ' hidden'}>${change}</div>
  `;
  text.dataset.change = change;

  // Left or Over (Under budget for a finished month), then Daily avg
  const rows = [];
  const spoken = [`${inMonth ? fill('Spent in {month}: {amount}', { month: monthLabel(periodMonth()), amount }) : `${[frame.cap, dates].filter(Boolean).join(', ')}: ${amount}`}`];
  if (spokenChange) spoken.push(spokenChange);
  if (facts) {
    const value = displayAmount(Math.abs(facts.left), 11);
    const dot = facts.unused ? '' : facts.over ? HOME_COLORS.over : HOME_COLORS.left;
    rows.push(homeFactHTML(facts.label, facts.unused ? displayAmount(facts.budget, 11) : value, dot, facts.over ? HOME_COLORS.overText : ''));
    spoken.push(`${facts.label}: ${facts.unused ? displayAmount(facts.budget) : displayAmount(Math.abs(facts.left))}`);
  }
  if (average !== null && totalSpent > 0) {
    const avgLabel = inMonth ? 'Daily avg' : averageLabel;
    rows.push(homeFactHTML(avgLabel, displayAmount(average, 11), HOME_COLORS.avg));
    spoken.push(`${inMonth ? 'Daily average' : averageLabel}: ${displayAmount(average)}`);
  }
  factsBox.innerHTML = rows.join('');
  factsBox.classList.toggle('hidden', !rows.length);
  factsBox.classList.toggle('two', rows.length === 2);
  text.setAttribute('aria-label', spoken.join('. ') + '. ' + 'Opens the spending breakdown.');

  homeFitCard();
  if (!m) { chartBox.innerHTML = ''; return; }
  const today = homeChartPoint(m, m.upto);
  chartBox.innerHTML = `${homeChartSVG(m)}
    <i class="sc-guide" id="sc-guide" hidden></i>
    <i class="sc-pdot" id="sc-pdot" hidden></i>
    <i class="sc-sdot" id="sc-sdot" hidden></i>
    <i class="sc-dot${frame.current ? ' today' : ''}" style="left:${today.left.toFixed(2)}%;top:${today.top.toFixed(2)}%"></i>
    <span class="sc-date" id="sc-date" hidden></span>`;
  chartBox.setAttribute('aria-label', m.prev.length
    ? fill('{month} day by day, against {prev}.', { month: capFirst(monthName), prev: frame.prevTitle })
    : fill('{month} day by day.', { month: capFirst(monthName) }));
  chartBox.setAttribute('aria-valuemin', String(m.from + 1));
  chartBox.setAttribute('aria-valuemax', String(m.upto));
  homeScrub(null);
}

// Layout S2 on a phone 350 wide or less, and on a wider one when the figures or the pill do not
// fit beside the chart (Italian "Media al giorno 43,30 €", a five figure Left, baht). Measured, so
// any language and any currency is covered. Also run when the screen turns or the font arrives.
function homeFitCard() {
  const card = document.getElementById('spent-card');
  if (!card) return;
  const change = document.getElementById('sc-change');
  card.classList.remove('s2');
  if (change) change.classList.remove('wrap');
  if (!card.classList.contains('has-chart')) return;
  if (narrowPhone()) { card.classList.add('s2'); return; }
  if (!card.offsetWidth) return; // not on screen: measured again when Home shows
  const facts = document.getElementById('home-facts');
  const text = document.getElementById('overall-wheel');
  const tooWide = (el) => el && el.scrollWidth > el.clientWidth + 1;
  if (tooWide(facts) || tooWide(document.getElementById('sc-amount')) || tooWide(text)) { card.classList.add('s2'); return; }
  if (tooWide(change)) change.classList.add('wrap');
}

// The finger (or the arrow keys) on the chart: the card tells that day, Left and Daily avg
// fade because they belong to today. null puts the card back.
let homeScrubDay = null;
function homeScrub(d) {
  const m = homeChart;
  if (!m) return;
  const box = document.getElementById('sc-chart');
  const factsBox = document.getElementById('home-facts');
  const text = document.getElementById('overall-wheel');
  const ids = ['sc-guide', 'sc-pdot', 'sc-sdot', 'sc-date'].map(id => document.getElementById(id));
  const valueText = (day) => {
    const at = homeDiffAt(m, day);
    const base = `${homeShort(m.dates[day - 1])}: ${displayAmount(m.sum[day])}`;
    if (!at) return base;
    // spoken like the lines around it: "the same as by 9 Nov" (Nora, batch D)
    if (Math.abs(at.diff) < 0.005) return `${base}, ${fill('the same as by {date}', { date: homeShort(at.prevIso) })}`;
    return `${base}, ${fill(at.diff > 0 ? '{amount} more than by {date}' : '{amount} less than by {date}', { amount: displayAmount(Math.abs(at.diff)), date: homeShort(at.prevIso) })}`;
  };
  if (d === null || d === m.upto && homeScrubDay === null) {
    homeScrubDay = null;
    ids.forEach(el => { if (el) el.hidden = true; });
    factsBox.classList.remove('dim');
    if (text.dataset.scrubbed) {
      // back to the card as drawn
      document.getElementById('sc-label').textContent = 'Spent';
      const amount = displayAmount(totalFor(statsBetween(statsShared(), m.frame.start, m.frame.end)), 11);
      const el = document.getElementById('sc-amount');
      el.className = `dial-amount sc-amount ${amountSize(amount)}`;
      el.innerHTML = splitAmountHTML(amount);
      const change = document.getElementById('sc-change');
      change.innerHTML = text.dataset.change || '';
      change.hidden = !text.dataset.change;
      delete text.dataset.scrubbed;
    }
    box.setAttribute('aria-valuenow', String(m.upto));
    box.setAttribute('aria-valuetext', valueText(m.upto));
    return;
  }
  d = Math.min(m.upto, Math.max(m.from + 1, d));
  homeScrubDay = d;
  text.dataset.scrubbed = '1';
  document.getElementById('sc-label').textContent = fill('Spent by {date}', { date: homeShort(m.dates[d - 1]) });
  const amount = displayAmount(m.sum[d], 11);
  const amountEl = document.getElementById('sc-amount');
  amountEl.className = `dial-amount sc-amount ${amountSize(amount)}`;
  amountEl.innerHTML = splitAmountHTML(amount);
  const at = homeDiffAt(m, d);
  const change = document.getElementById('sc-change');
  change.innerHTML = at ? homeChangeHTML(at.diff, fill('vs {date}', { date: homeShort(at.prevIso) }), fill('Same as {date}', { date: homeShort(at.prevIso) })) : '';
  change.hidden = !at;
  factsBox.classList.add('dim');
  const [guide, pdot, sdot, chip] = ids;
  const p = homeChartPoint(m, d);
  guide.style.left = p.left.toFixed(2) + '%';
  sdot.style.left = p.left.toFixed(2) + '%'; sdot.style.top = p.top.toFixed(2) + '%';
  chip.style.left = p.left.toFixed(2) + '%';
  chip.textContent = homeShort(m.dates[d - 1]);
  guide.hidden = sdot.hidden = chip.hidden = false;
  pdot.hidden = !m.prev.length;
  if (m.prev.length) {
    const q = homeChartPoint(m, d, true);
    pdot.style.left = q.left.toFixed(2) + '%'; pdot.style.top = q.top.toFixed(2) + '%';
  }
  box.setAttribute('aria-valuenow', String(d));
  box.setAttribute('aria-valuetext', valueText(d));
}

// Wired once: the chart, the "i" and the keys. The card is drawn again on every render.
function wireSpentCard() {
  const box = document.getElementById('sc-chart');
  const dayFrom = (ev) => {
    const r = box.getBoundingClientRect();
    return Math.round(((ev.clientX - r.left) / r.width) * homeChart.n);
  };
  let held = false;
  box.addEventListener('pointerdown', (ev) => { if (!homeChart) return; held = true; homeScrub(dayFrom(ev)); });
  box.addEventListener('pointermove', (ev) => { if (homeChart && (held || ev.pointerType === 'mouse')) homeScrub(dayFrom(ev)); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => box.addEventListener(type, () => { held = false; homeScrub(null); }));
  box.addEventListener('keydown', (ev) => {
    if (!homeChart) return;
    const at = homeScrubDay === null ? homeChart.upto : homeScrubDay;
    const to = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: homeChart.from + 1, End: homeChart.upto }[ev.key];
    if (to === undefined) return;
    ev.preventDefault();
    homeScrub(to);
  });
  box.addEventListener('blur', () => homeScrub(null));
  document.getElementById('sc-info').addEventListener('click', openHomeChartSheet);
  window.addEventListener('resize', homeFitCard);
  // the card is drawn while the opening screen still hides it: measured again once it has a width
  if (typeof ResizeObserver === 'function') {
    let lastWidth = 0;
    const watch = new ResizeObserver(() => { const w = document.getElementById('spent-card').offsetWidth; if (w && w !== lastWidth) { lastWidth = w; homeFitCard(); } });
    watch.observe(document.getElementById('spent-card'));
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(homeFitCard).catch(() => {});
}

/* ---- the "i": a white sheet that answers first, then shows how to read the chart ---- */

function homeAnswer(m) {
  const frame = m.frame;
  const monthName = statsDate(frame.start).toLocaleDateString('en-GB', { month: 'long' });
  if (!m.cmp) return { html: 'There is no full month before this one to compare with.', first: true };
  const diff = frame.current ? homeDiffAt(m, m.upto).diff : m.cmp.diff;
  const prevIso = frame.current ? homeDiffAt(m, m.upto).prevIso : null;
  const same = Math.abs(diff) < 0.005;
  const chunk = same ? '' : fill(diff > 0 ? '{amount} more' : '{amount} less', { amount: displayAmount(Math.abs(diff)) });
  const coloured = `<span class="${diff > 0 ? 'more' : 'less'}">${chunk}</span>`;
  let html;
  if (frame.current) html = same ? fill('So far you spent the same as by {date}.', { date: homeShort(prevIso) }) : fill('So far you spent {diff} than by {date}.', { diff: coloured, date: homeShort(prevIso) });
  else html = same ? fill('In {month} you spent the same as in {prev}.', { month: monthName, prev: frame.prevTitle }) : fill('In {month} you spent {diff} than in {prev}.', { month: monthName, prev: frame.prevTitle, diff: coloured });
  return { html, chunk, more: diff > 0, same, first: false };
}

function homeSheetChart(m, answer) {
  const W = 320, H = 150;
  const x = (d) => (d / m.n) * W, y = (v) => H - 6 - (v / m.chartTop) * 1.1 * (H - 22);
  let grid = '';
  for (let i = 1; i < 4; i++) grid += `<line x1="0" x2="${W}" y1="${(H / 4 * i).toFixed(1)}" y2="${(H / 4 * i).toFixed(1)}" class="hs-grid"/>`;
  const end = { x: x(m.upto), y: y(m.drawn[m.upto]) };
  const band = m.prev.length && !answer.same ? `<path class="hs-band ${answer.more ? 'more' : 'less'}" d="${homeBandPath(m, x, y, m.upto)}"/>` : '';
  // near the right edge the chip stands to the left of the point, so it never leaves the box
  const chipShift = end.x / W > 0.7 ? 'transform:translateX(-100%);' : '';
  const chip = band ? `<span class="hs-chip ${answer.more ? 'more' : 'less'}" style="${chipShift}left:${(end.x / W * 100).toFixed(1)}%;top:calc(${(end.y / H * 100).toFixed(1)}% + 12px)">${escapeHTML(answer.chunk)}</span>` : '';
  const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" preserveAspectRatio="none" aria-hidden="true">${grid}${band}
    ${m.prev.length ? `<path class="hs-prev" d="${homePath(m.prevDrawn, x, y)}" vector-effect="non-scaling-stroke"/>` : ''}
    <path class="hs-now" pathLength="1" d="${homePath(m.drawn, x, y, m.from, m.upto)}" vector-effect="non-scaling-stroke"/></svg>
    ${m.frame.current ? `<i class="hs-today" style="left:${(end.x / W * 100).toFixed(1)}%;top:${(end.y / H * 100).toFixed(1)}%"></i>` : ''}${chip}`;
  const monthName = statsDate(m.frame.start).toLocaleDateString('en-GB', { month: 'long' });
  const leg = (cls, t) => `<span><i class="${cls}"></i>${escapeHTML(t)}</span>`;
  const legend = leg('now', capFirst(monthName)) + (m.prev.length ? leg('prev', capFirst(m.frame.prevTitle)) : '') + (m.frame.current ? leg('today', 'Today') : '');
  return `<div class="hs-chart"><div class="hs-plot">${svg}</div><div class="hs-legend">${legend}</div></div>`;
}

function openHomeChartSheet() {
  const m = homeChart;
  if (!m) return;
  const facts = budgetFacts();
  const answer = homeAnswer(m);
  const defs = [];
  if (facts && !facts.unused) {
    defs.push([facts.label, facts.over ? 'What you spent above the budget.' : 'Budget minus what you spent.']);
  }
  defs.push(['Daily avg', m.frame.current ? 'Spent divided by the days so far.' : 'Spent divided by the days of the month.']);
  const hand = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.6 14a1.5 1.5 0 0 1 2.4-1.8L9 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  openSetSheet(m.frame.cap, `
    <p class="hs-answer${answer.first ? ' first' : ''}">${answer.html}</p>
    ${homeSheetChart(m, answer)}
    <div class="hs-defs">${defs.map(([k, v]) => `<div><b>${escapeHTML(k)}</b><span>${escapeHTML(v)}</span></div>`).join('')}</div>
    <div class="hs-hint">${hand}<span>${'Touch the chart on Home to see any day.'}</span></div>
    <button type="button" class="hs-ok" id="hs-ok">${'Got it'}</button>`);
  const sheet = document.querySelector('#modal-set .modal-sheet');
  sheet.classList.add('sheet-white');
  document.getElementById('hs-ok').addEventListener('click', closeSetSheet);
  document.getElementById('btn-close-set').focus({ focusVisible: false });
}
