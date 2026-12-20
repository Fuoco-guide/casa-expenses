/* ---------- the Stats tab ----------
   One wheel in the category colours with the total inside, tiles under it, then a report
   over time, the three biggest expenses and each category against the period before.
   A tap on a slice, a mark or a tile turns the whole screen to that category.

   House spending only, like Home and Expenses: the personal category never counts here.
   Every date is on the local calendar and pinned to midday, like the rest of app.js. */

function statsDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
function statsISO(d) {
  return isoFromParts(d.getFullYear(), d.getMonth() + 1, d.getDate());
}
function statsAddDays(iso, n) {
  const d = statsDate(iso);
  return statsISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12));
}

// Everything the screen needs to know about one period: where it starts and ends, the
// span to compare with the period before, and one entry per bar of the report.
// `offset` is 0 for the period we are in, -1 for the one before, and so on.
// When the period is still running, it is compared with the same days of the one before,
// because a half lived month against a whole one always reads as "less".
// `range` is { from, to } for dates picked in the calendar; its arrows move it by its own length.
function statsFrame(period, offset, today = todayISO(), firstDay = firstDayOfWeek(), range = null) {
  const t = statsDate(today);
  // day and month never part when a long label wraps to two lines
  const keep = (text) => text.replace(/ /g, '\u00a0');
  const short = (iso) => keep(statsDate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  const current = offset === 0;

  if (period === 'day') {
    const iso = statsAddDays(today, offset);
    const named = statsDate(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    // today is still running and expenses carry no time, so it is compared with nothing
    const finished = offset < 0;
    return {
      period, current, start: iso, end: iso, spanEnd: iso,
      label: current ? 'Today' : offset === -1 ? 'Yesterday' : named,
      cap: current ? 'Spent today' : offset === -1 ? 'Spent yesterday' : `Spent on ${named}`,
      prevStart: finished ? statsAddDays(iso, -1) : null,
      prevEnd: finished ? statsAddDays(iso, -1) : null,
      prevText: offset === -1 ? 'the day before yesterday' : 'the day before',
      prevTitle: offset === -1 ? 'the day before yesterday' : 'the day before',
      prevNote: '', pace: null,
      bars: null, // one day has nothing to draw over time
    };
  }

  if (period === 'range' && range) {
    const length = Math.round((statsDate(range.to) - statsDate(range.from)) / 864e5) + 1;
    const start = statsAddDays(range.from, length * offset);
    const end = statsAddDays(start, length - 1);
    // the year is written only when the dates leave the current one
    const withYear = start.slice(0, 4) !== today.slice(0, 4) || end.slice(0, 4) !== today.slice(0, 4);
    const named = (iso) => (withYear ? keep(statsDate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })) : short(iso));
    let bars;
    if (length <= 62) {
      bars = Array.from({ length }, (_, i) => {
        const iso = statsAddDays(start, i);
        const d = statsDate(iso);
        return { from: iso, to: iso, label: length <= 14 || i % 7 === 0 ? String(d.getDate()) : '', tag: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' }), future: iso > today, now: iso === today };
      });
    } else {
      // a long span is drawn month by month, each bar cut to the picked dates
      bars = [];
      for (let d = new Date(statsDate(start).getFullYear(), statsDate(start).getMonth(), 1, 12); statsISO(d) <= end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12)) {
        const first = statsISO(d);
        const last = statsISO(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12));
        bars.push({ from: first < start ? start : first, to: last > end ? end : last, label: d.toLocaleDateString('en-GB', { month: 'narrow' }), tag: d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }), future: first > today, now: first <= today && today <= last });
      }
    }
    return {
      period, current: end >= today, start, end, length,
      label: `${named(start)} to ${named(end)}`,
      cap: `Spent ${named(start)} to ${named(end)}`,
      spanEnd: end > today ? today : end,
      prevStart: statsAddDays(start, -length),
      prevEnd: statsAddDays(start, -1),
      prevText: `the ${length} days before`,
      prevTitle: `the ${length} days before`,
      prevNote: '', pace: null,
      barsTitle: length <= 62 ? 'Day by day' : 'Month by month',
      wide: length <= 14 || length > 62,
      bars,
    };
  }

  if (period === 'week') {
    const back = (t.getDay() - (firstDay % 7) + 7) % 7; // days since the week began
    const start = statsAddDays(today, -back + 7 * offset);
    const end = statsAddDays(start, 6);
    const label = current ? 'This week' : offset === -1 ? 'Last week' : `${short(start)} to ${short(end)}`;
    return {
      period, current, start, end, label,
      cap: current ? 'Spent this week' : offset === -1 ? 'Spent last week' : `Spent ${short(start)} to ${short(end)}`,
      spanEnd: current ? today : end,
      prevStart: statsAddDays(start, -7),
      prevEnd: current ? statsAddDays(today, -7) : statsAddDays(end, -7),
      prevText: current ? 'this time last week' : 'the week before',
      prevTitle: current ? 'last week' : 'the week before',
      prevNote: current ? 'the same days of the week' : '',
      barsTitle: 'Day by day', wide: true, pace: null,
      bars: Array.from({ length: 7 }, (_, i) => {
        const iso = statsAddDays(start, i);
        const d = statsDate(iso);
        return { from: iso, to: iso, label: d.toLocaleDateString('en-GB', { weekday: 'narrow' }), tag: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' }), future: iso > today, now: iso === today };
      }),
    };
  }

  if (period === 'year') {
    const y = t.getFullYear() + offset;
    return {
      period, current, start: isoFromParts(y, 1, 1), end: isoFromParts(y, 12, 31), label: String(y), cap: `Spent in ${y}`,
      spanEnd: current ? today : isoFromParts(y, 12, 31),
      prevStart: null, prevEnd: null, // a year is not compared: the first buyers have one year at most
      barsTitle: 'Month by month', wide: true, pace: null, year: y,
      bars: Array.from({ length: 12 }, (_, i) => {
        const first = new Date(y, i, 1, 12);
        const last = new Date(y, i + 1, 0, 12);
        return { from: statsISO(first), to: statsISO(last), label: first.toLocaleDateString('en-GB', { month: 'narrow' }), tag: first.toLocaleDateString('en-GB', { month: 'short' }), future: statsISO(first) > today, now: current && i === t.getMonth() };
      }),
    };
  }

  // month
  const first = new Date(t.getFullYear(), t.getMonth() + offset, 1, 12);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0, 12);
  const prevFirst = new Date(first.getFullYear(), first.getMonth() - 1, 1, 12);
  const prevLast = new Date(first.getFullYear(), first.getMonth(), 0, 12);
  const name = first.toLocaleDateString('en-GB', { month: 'long' });
  const prevName = prevFirst.toLocaleDateString('en-GB', { month: 'long' });
  const days = last.getDate();
  // the same day number in the month before, or its last day when that month is shorter
  const sameDay = new Date(prevFirst.getFullYear(), prevFirst.getMonth(), Math.min(t.getDate(), prevLast.getDate()), 12);
  const sameYear = first.getFullYear() === t.getFullYear();
  return {
    period: 'month', current, start: statsISO(first), end: statsISO(last),
    label: sameYear ? name : first.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
    cap: `Spent in ${name}`,
    spanEnd: current ? today : statsISO(last),
    prevStart: statsISO(prevFirst),
    prevEnd: current ? statsISO(sameDay) : statsISO(prevLast),
    prevText: current ? `this time in ${prevName}` : prevName,
    prevTitle: prevName,
    // on the first of the month "1 to 1" read as a slip (Pluty v45)
    prevNote: !current ? '' : t.getDate() === 1 ? 'the first day only' : `the same days, 1 to ${t.getDate()}`,
    barsTitle: 'Day by day', wide: false,
    pace: current ? { days, lived: t.getDate(), until: `${days} ${name}` } : null,
    bars: Array.from({ length: days }, (_, i) => {
      const d = new Date(first.getFullYear(), first.getMonth(), i + 1, 12);
      const iso = statsISO(d);
      return { from: iso, to: iso, label: [1, 8, 15, 22, 29].includes(i + 1) ? String(i + 1) : '', tag: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' }), future: iso > today, now: iso === today };
    }),
  };
}

// The period on screen, as the buttons and the calendar left it.
function statsCurrentFrame() {
  return statsFrame(state.statsPeriod, state.statsOffset, todayISO(), firstDayOfWeek(), state.statsRange);
}

/* ---- the dates on screen, shared by Home, Expenses, Stats and a category ----
   Day, Week, Month and Year sit in the sheet the pill opens and keep the dates on screen:
   from October, Week is the last week of October. The arrows move by one day, week, month
   or year. A span from the calendar is "picked": no button of the bar is on.
   (From Pluty v40 to v43, ported 18 December 2026.) */
function resetPeriod() {
  state.statsPeriod = 'month';
  state.statsOffset = 0;
  state.statsRange = null;
  state.statsPicked = false;
}
// The month a budget is read for. None for a year or for picked dates: budgets are monthly.
// The week that holds today belongs to this month, an older week to the month it begins in.
function periodMonth() {
  if (state.statsPicked || state.statsPeriod === 'year' || state.statsPeriod === 'range') return null;
  const frame = statsCurrentFrame();
  return frame.period === 'week' && frame.current ? currentMonthKey() : frame.start.slice(0, 7);
}
// The dates of a day or a week, written out: "2 Dec", "30 Nov to 6 Dec". The year only when it is not this one.
function periodNamed(frame, today = todayISO()) {
  const year = today.slice(0, 4);
  const withYear = frame.start.slice(0, 4) !== year || frame.end.slice(0, 4) !== year;
  const named = (iso) => statsDate(iso).toLocaleDateString('en-GB', withYear ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });
  return frame.start === frame.end ? named(frame.start) : `${named(frame.start)} to ${named(frame.end)}`;
}
// The text of the pill says what is on screen, because the bar is out of view (v43):
// the day, the days of the week, the month, the year or the picked dates.
function periodTitle(frame, today = todayISO()) {
  return frame.period === 'day' || frame.period === 'week' ? periodNamed(frame, today) : frame.label;
}
// The dates under "spent today" and "spent this week". Older days and weeks carry them in their own words.
function periodDates(frame) {
  if (!frame.current || (frame.period !== 'day' && frame.period !== 'week')) return '';
  return periodNamed(frame);
}
// Where an arrow goes: one day, week, month or year from the one on screen (v43).
function periodStep(dir) {
  return { period: state.statsPeriod, offset: state.statsOffset + dir };
}
// A tap on Day, Week, Month or Year keeps the dates on screen (v43). From a month it is that
// month's last day or last week, never past today. From an older week, Month and Year are the
// ones that week begins in. The same button again changes nothing.
function periodSwitch(to, today = todayISO(), firstDay = firstDayOfWeek()) {
  const frame = statsFrame(state.statsPeriod, state.statsOffset, today, firstDay, state.statsRange);
  const end = frame.end > today ? today : frame.end;
  const at = frame.period === 'week' && !frame.current && (to === 'month' || to === 'year') ? frame.start : end;
  const days = (a, b) => Math.round((statsDate(a) - statsDate(b)) / 864e5);
  const [y, m] = at.split('-').map(Number);
  const [ty, tm] = today.split('-').map(Number);
  let offset;
  if (to === 'day') offset = days(at, today);
  else if (to === 'week') offset = Math.round(days(statsFrame('week', 0, at, firstDay).start, statsFrame('week', 0, today, firstDay).start) / 7);
  else if (to === 'month') offset = (y - ty) * 12 + m - tm;
  else offset = y - ty;
  return { statsPeriod: to, statsOffset: offset, statsRange: null, statsPicked: false };
}
// True while the screen shows older (or later) dates than now: then "Back to today" is offered.
function periodAway(frame) {
  return state.statsPicked ? !frame.current : state.statsOffset !== 0;
}
// "Back to today": the same button of the bar, now. Picked dates go back to this month.
function periodNow() {
  if (state.statsPicked) resetPeriod();
  else state.statsOffset = 0;
}
// Back is always open (v42): an older month can be reached to add what was spent then.
// Forward stops at today, or at a house expense dated ahead, so every saved expense can be
// reached. The personal category never moves this stop.
function periodTarget(dir) {
  const to = periodStep(dir);
  const today = todayISO();
  const frame = statsFrame(to.period, to.offset, today, firstDayOfWeek(), state.statsRange);
  const last = statsShared().reduce((max, e) => (e.date > max ? e.date : max), today);
  return { ...to, label: frame.label, open: dir < 0 || frame.start <= last };
}
// One tap on an arrow. A picked span keeps moving by its own length.
function periodMove(dir) {
  const to = periodTarget(dir);
  if (!to.open) return false;
  state.statsPeriod = to.period;
  state.statsOffset = to.offset;
  return true;
}
// Dates from the calendar. One day is Day on that day. When they are exactly this week so far
// or a month (so far), they are that button of the bar, so the budget stays in view.
function periodFromDates(from, to, today = todayISO(), firstDay = firstDayOfWeek()) {
  const end = to || from;
  if (from === end) {
    const offset = Math.round((statsDate(from) - statsDate(today)) / 864e5);
    return { statsPeriod: 'day', statsOffset: offset, statsRange: null, statsPicked: false };
  }
  if (from === statsFrame('week', 0, today, firstDay).start && end === today) return { statsPeriod: 'week', statsOffset: 0, statsRange: null, statsPicked: false };
  const [y, m] = from.split('-').map(Number);
  const [ty, tm] = today.split('-').map(Number);
  const offset = (y - ty) * 12 + m - tm;
  if (from.slice(8) === '01' && (end === statsFrame('month', offset, today, firstDay).end || (offset === 0 && end === today))) return { statsPeriod: 'month', statsOffset: offset, statsRange: null, statsPicked: false };
  return { statsPeriod: 'range', statsOffset: 0, statsRange: { from, to: end }, statsPicked: true };
}
// The phone stayed open past midnight. What was "now" follows the calendar. An older day,
// week, month or year stays the one that was on screen.
function periodNewDay(before, today = todayISO(), firstDay = firstDayOfWeek()) {
  const [y, m] = before.split('-').map(Number);
  const [ty, tm] = today.split('-').map(Number);
  const days = (a, b) => Math.round((statsDate(a) - statsDate(b)) / 864e5);
  if (state.statsPeriod === 'day' && state.statsOffset !== 0) state.statsOffset -= days(today, before);
  else if (state.statsPeriod === 'week' && state.statsOffset !== 0) state.statsOffset -= Math.round(days(statsFrame('week', 0, today, firstDay).start, statsFrame('week', 0, before, firstDay).start) / 7);
  else if (state.statsPeriod === 'month' && state.statsOffset !== 0) state.statsOffset -= (ty - y) * 12 + tm - m;
  else if (state.statsPeriod === 'year' && state.statsOffset !== 0) state.statsOffset -= ty - y;
}
// Spending per day over the days lived, counted from the first house expense when that is later.
function periodAverage(frame, spent) {
  const today = todayISO();
  const first = statsShared().reduce((min, e) => (e.date < min ? e.date : min), '9999-12-31');
  const start = first > frame.start && first <= frame.end ? first : frame.start;
  const end = frame.end > today ? today : frame.end;
  const days = Math.round((statsDate(end) - statsDate(start)) / 864e5) + 1;
  return days > 0 ? spent / days : null;
}
// A new app file next to an older cached index.html: its pills carry ids, not the shared classes.
const OLD_PERIOD_IDS = { label: ['month-label', 'exp-month-label', 'stats-label'], prev: ['month-prev', 'exp-month-prev', 'stats-prev'], next: ['month-next', 'exp-month-next', 'stats-next'] };
// The pill is the same on the three screens and the bar sits in the sheet, so they are drawn together.
function renderPeriod(frame) {
  const title = periodTitle(frame);
  // a day and its month never part, so a long pill breaks between the two dates ("19 Oct / to 25 Oct")
  const kept = title.replace(/(^|[^\d])(\d{1,2}) (?=[^\d\s])/g, '$1$2\u00a0').replace(/ ([^\d\s]{1,3}) (?=\d)/g, ' $1\u00a0');
  document.querySelectorAll('.period-label').forEach(el => { el.textContent = kept; });
  OLD_PERIOD_IDS.label.forEach(id => { const el = document.getElementById(id); if (el && !el.classList.contains('period-label')) el.textContent = kept; });
  document.querySelectorAll('.stats-label-btn').forEach(el => {
    el.classList.toggle('long', title.length > 14);
    el.setAttribute('aria-label', `${title}. Choose dates`);
  });
  [['.period-prev', -1, 'Previous month', 'Earlier'], ['.period-next', 1, 'Next month', 'Later']].forEach(([cls, dir, monthWord, word]) => {
    const to = periodTarget(dir);
    document.querySelectorAll(cls).forEach(el => {
      el.disabled = !to.open;
      el.setAttribute('aria-label', `${to.period === 'month' ? monthWord : word}, ${to.label}`);
    });
  });
  document.querySelectorAll('.stats-period .toggle-btn').forEach(b => {
    const on = !state.statsPicked && b.dataset.value === state.statsPeriod;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  const away = periodAway(frame);
  document.querySelectorAll('.now-row').forEach(el => el.classList.toggle('hidden', !away));
}

function statsShared() {
  return DATA.expenses.filter(e => isHouseCategory(e.category));
}
function statsBetween(list, from, to) {
  return list.filter(e => e.date >= from && e.date <= to);
}
// Category totals for a list, largest first, without the empty ones.
function statsByCategory(list) {
  return CATEGORIES.filter(c => isHouseCategory(c.id))
    .map(cat => ({ cat, total: totalFor(list.filter(e => e.category === cat.id)) }))
    .filter(x => x.total > 0)
    .sort((a, b) => b.total - a.total);
}
// What was paid in each currency, as paid: these figures are exact, never converted.
function statsByCurrency(list) {
  const sums = {}, worth = {};
  list.forEach(e => { sums[e.currency] = (sums[e.currency] || 0) + e.amount; worth[e.currency] = (worth[e.currency] || 0) + mainValue(e); });
  // the order and the share go by value in the main currency: 800 baht is less than 757 euro
  return Object.keys(sums).sort((a, b) => worth[b] - worth[a]).map(code => ({ code, amount: sums[code], worth: worth[code] }));
}
// "How you paid" (batch D, from Pluty v46 batch 2 and v48): a list like "Biggest expenses". The
// currencies show when the money went out in more than one, card and cash when both were used.
// Currency figures are as paid, exact; card and cash are in the currency on screen.
// Colours (Pluty set B1): none of them is a category colour. The main currency is always teal,
// the others take gold, then orange, then brown, so a currency keeps its colour.
const PAID_MAIN = '#0E9384', PAID_OTHERS = ['#D4A017', '#C2410C', '#92400E'];
const PAID_CARD = '#4F46E5', PAID_CASH = '#15803D';
const PAID_ART = {
  card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3" fill="#FFFFFF"/><rect x="2" y="8.5" width="20" height="2.6" fill="#4F46E5"/></svg>',
  cash: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2" fill="#FFFFFF"/><circle cx="12" cy="12" r="3" fill="#15803D"/></svg>',
};
function statsPaidHTML(scope, frame) {
  const all = scope.reduce((sum, e) => sum + mainValue(e), 0);
  if (all <= 0) return '';
  const share = (v) => { const p = Math.round((v / all) * 100); return v > 0 && p < 1 ? '<1' : String(p); };
  const of = state.statsPicked || !['day', 'week', 'month', 'year'].includes(frame.period) ? 'total' : frame.period;
  const sub = (v) => fill(`{pct}% of the ${of}`, { pct: share(v) });
  const rows = [];
  const money = statsByCurrency(scope);
  // the row says the code (USD, EUR), a screen reader hears the name
  const others = money.map(m => m.code).filter(code => code !== mainCurrency());
  if (money.length > 1) money.forEach(m => {
    const mark = currencyMark(m.code);
    const tone = m.code === mainCurrency() ? PAID_MAIN : PAID_OTHERS[others.indexOf(m.code) % PAID_OTHERS.length];
    // white on gold is too faint in sunlight (Uma): the gold marks get a dark sign
    rows.push({ tone, art: `<b class="paid-sign${mark.length > 1 ? ' long' : ''}${tone === PAID_OTHERS[0] ? ' dark' : ''}">${escapeHTML(mark)}</b>`, code: m.code, name: currencyName(m.code), sub: sub(m.worth), amount: formatMoney(m.amount, m.code) });
  });
  const card = scope.filter(e => e.payment !== 'cash'), cash = scope.filter(e => e.payment === 'cash');
  if (card.length && cash.length) {
    // the card and cash pair starts its own set, so the two sets of shares never read as one
    rows.push({ tone: PAID_CARD, set: rows.length > 0, art: PAID_ART.card, name: 'Card', sub: sub(card.reduce((s, e) => s + mainValue(e), 0)), amount: displayAmount(totalFor(card)) });
    rows.push({ tone: PAID_CASH, art: PAID_ART.cash, name: 'Cash', sub: sub(cash.reduce((s, e) => s + mainValue(e), 0)), amount: displayAmount(totalFor(cash)) });
  }
  if (!rows.length) return '';
  return `<h2 class="stats-h">How you paid</h2><ul class="exp-day stats-paid-list">${rows.map(r =>
    `<li class="exp-row${r.set ? ' paid-set' : ''}"><div class="paid-row"><span class="exp-mark" style="background:${r.tone}" aria-hidden="true">${r.art}</span><span class="exp-main"><b>${r.code ? `<span aria-hidden="true">${escapeHTML(r.code)}</span><span class="sr-only">${escapeHTML(r.name)}</span>` : escapeHTML(r.name)}</b><small><span class="c">${escapeHTML(r.sub)}</span></small></span><span class="exp-amt"><b>${escapeHTML(r.amount)}</b></span></div></li>`).join('')}</ul>`;
}
// The line under the wheel against the period before. Null when there is nothing fair to
// compare with: no earlier period, or tracking began after that period started.
function statsCompare(frame, list, catId) {
  if (!frame.prevStart) return null;
  const first = list.reduce((min, e) => (e.date < min ? e.date : min), '9999-12-31');
  if (first > frame.prevStart) return null;
  const pick = (l) => (catId ? l.filter(e => e.category === catId) : l);
  const now = totalFor(pick(statsBetween(list, frame.start, frame.spanEnd)));
  const before = totalFor(pick(statsBetween(list, frame.prevStart, frame.prevEnd)));
  return { now, before, diff: now - before };
}

// Stats shows one currency, the one of the round button in the top row. The main currency
// is the one the totals are counted in. Any other view is the main total at today's rate,
// an estimate, and says so.
function statsIsEstimate() {
  return state.displayCurrency !== mainCurrency() && !!rateFor(state.displayCurrency);
}
// One expense in the currency on screen. Paid in that currency: the amount as paid, exact.
// Paid in another one: its value in the view currency with the "about" sign, and what was
// really paid as a small second line.
function statsRowAmounts(e, view = state.displayCurrency) {
  if (e.currency === view) return { main: formatMoney(e.amount, e.currency), sub: '' };
  const value = view === mainCurrency() || !rateFor(view) ? mainMoney(mainValue(e)) : formatMoney(mainValue(e) * rateFor(view), view);
  return { main: '\u2248 ' + value, sub: 'paid ' + formatMoney(e.amount, e.currency) };
}

const STATS_UP = 'M12 19V5M6 11l6-6 6 6';
const STATS_DOWN = 'M12 5v14M6 13l6 6 6-6';
function statsArrow(up) {
  return `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="${up ? STATS_UP : STATS_DOWN}"/></svg>`;
}

/* ---- from Pluty v44 and v45 (batch C, 18 December 2026) ---- */

// Casa speaks English only until batch E: the texts keep Pluty's {name} places, filled here.
function fill(text, vars = {}) {
  return String(text).replace(/\{(\w+)\}/g, (all, key) => (Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : all));
}
function capFirst(text) { return text ? text.charAt(0).toUpperCase() + text.slice(1) : text; }

// The facts of a year (v45). Only finished months count, from the first month the app was
// used in that year: a running month or a month before the first expense would be "least"
// for no reason. `scope` is the chosen category or everything. Null under two finished months.
function statsYearFacts(inPeriod, scope) {
  const thisMonth = todayISO().slice(0, 7);
  const used = inPeriod.map(e => e.date.slice(0, 7)).filter(m => m < thisMonth).sort();
  if (!used.length) return null;
  const months = [];
  for (let d = new Date(+used[0].slice(0, 4), +used[0].slice(5, 7) - 1, 1, 12); ; d.setMonth(d.getMonth() + 1)) {
    const key = statsISO(d).slice(0, 7);
    if (key >= thisMonth || key.slice(0, 4) !== used[0].slice(0, 4)) break;
    months.push({ key, name: d.toLocaleDateString('en-GB', { month: 'short' }).replace('.', ''), total: totalFor(scope.filter(e => e.date.slice(0, 7) === key)) });
  }
  if (months.length < 2) return null;
  // the first of two equal months wins, so the answer never changes between two opens.
  // The running month can only grow: it is the highest as soon as it passes the others (Nora)
  const running = used[0].slice(0, 4) === thisMonth.slice(0, 4)
    ? { key: thisMonth, name: new Date(+thisMonth.slice(0, 4), +thisMonth.slice(5, 7) - 1, 1, 12).toLocaleDateString('en-GB', { month: 'short' }).replace('.', ''), total: totalFor(scope.filter(e => e.date.slice(0, 7) === thisMonth)) }
    : null;
  const most = months.concat(running ? [running] : []).reduce((a, b) => (b.total > a.total + 0.005 ? b : a));
  const least = months.reduce((a, b) => (b.total < a.total - 0.005 ? b : a));
  // the average and the lowest count finished months only, and the label names them (Uma)
  return { average: months.reduce((sum, m) => sum + m.total, 0) / months.length, most, least, from: months[0].name, to: months[months.length - 1].name };
}

// compare with: no earlier period, or tracking began after that period started.
// Each category against the period before, the biggest change first.
function statsCategoryChanges(frame, shared, sel) {
  const nowList = statsBetween(shared, frame.start, frame.spanEnd);
  const beforeList = statsBetween(shared, frame.prevStart, frame.prevEnd);
  return CATEGORIES.filter(c => isHouseCategory(c.id) && (!sel || c.id === sel)).map(cat => {
    const a = totalFor(nowList.filter(e => e.category === cat.id));
    const b = totalFor(beforeList.filter(e => e.category === cat.id));
    return { cat, diff: a - b, any: a + b > 0 };
  }).filter(x => x.any).sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff));
}
// One sentence at the top of Stats, Month only (v45): the category that moved most against
// the month before, "Eating out: $108 more than November". Nothing for a change under one
// unit, or with one category chosen (its own line under the wheel says it).
function statsHeadline(frame, shared, sel) {
  if (frame.period !== 'month' || sel || !statsCompare(frame, shared, null)) return '';
  const top = statsCategoryChanges(frame, shared, null)[0];
  if (!top || Math.abs(top.diff) < 1) return '';
  // the same figure as the Compared row of that category, cents dropped where that row drops them (Uma)
  const text = fill(top.diff > 0 ? '{amount} more than {when}' : '{amount} less than {when}', { amount: displayAmount(Math.abs(top.diff), narrowPhone() ? 8 : 11), when: frame.prevText });
  return `<p class="stats-headline"><span class="stats-headline-mark" style="background:${categoryTone(top.cat)}">${categoryArtHTML(top.cat)}</span><span><b>${escapeHTML(top.cat.label)}:</b> ${text}</span></p>`;
}



/* ---- where the month is heading, and the month as one line (v44) ---- */

// The values that tower over the rest. Sorted from the largest, the first place where one value
// is more than five times the next is a gap: what stands above it (three values at most) is
// "cut", and the chart is scaled to the rest, so a laptop never flattens every other day.
// Two values always stay to scale.
function statsCut(values) {
  const order = values.map((v, i) => ({ v, i })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  let k = 0;
  for (let n = 1; n <= 3 && order.length - n >= 2; n++) if (order[n - 1].v > 5 * order[n].v) { k = n; break; }
  return { cap: order.length ? order[k].v : 0, cut: new Set(order.slice(0, k).map(x => x.i)) };
}
// What a month comes to at this pace: `list` is what was spent in `lived` days, `remaining`
// days are still to come. A big expense that stands alone in its category (rent, a laptop:
// over five times the usual expense, and nothing half its size beside it) is counted once.
// Everything else is taken to go on at the same pace.
function statsProjection(list, lived, remaining) {
  const total = totalFor(list);
  if (!list.length || lived < 1) return total;
  const sizes = list.map(mainValue).sort((a, b) => a - b);
  const usual = sizes[Math.floor((sizes.length - 1) / 2)];
  const once = list.filter(e => mainValue(e) > 5 * usual && !list.some(o => o !== e && o.category === e.category && mainValue(o) >= mainValue(e) / 2));
  return total + ((total - totalFor(once)) / lived) * remaining;
}
// The sentence under the wheel for the month that is running. Days are counted like Home
// (monthPace: from the first expense when the app is new), and nothing is said before the
// seventh day: one payment times thirty is not a forecast.
// With a budget it answers the budget; without one it gives the figure, against last month when that is fair.
function statsPaceLine(frame, shared, today = todayISO()) {
  const month = frame.start.slice(0, 7);
  const list = statsBetween(shared, frame.start, today);
  const pace = monthPace(month, totalFor(list));
  if (!pace.isCurrent || pace.daysSoFar < 7 || !list.length) return '';
  const remaining = pace.days - Number(today.slice(8, 10));
  // a forecast is "about": whole units, no cents (Nora, v44)
  const whole = wholeAmount;
  const facts = budgetFacts();
  if (facts) {
    if (facts.over) return ''; // the figures above already say it
    const budgeted = CATEGORIES.filter(c => isHouseCategory(c.id) && budgetFor(c.id, month) > 0);
    const ahead = statsProjection(list.filter(e => budgeted.some(c => c.id === e.category)), pace.daysSoFar, remaining) - facts.budget;
    const scope = budgeted.length === 1 ? escapeHTML(budgeted[0].label) : fill('{n} categories', { n: budgeted.length });
    if (ahead > 0.5) return { main: fill(facts.partial ? 'At this pace you go over budget on {scope} by {amount}' : 'At this pace you go over budget by {amount}', { amount: whole(ahead), scope }), sub: '' };
    return { main: fill(facts.partial ? 'At this pace you stay under budget on {scope}' : 'At this pace you stay under budget', { scope }), sub: '' };
  }
  const about = Math.round(statsProjection(list, pace.daysSoFar, remaining));
  const until = frame.pace.until.replace(/ /g, '\u00a0'); // a day and its month never part
  const first = shared.reduce((min, e) => (e.date < min ? e.date : min), '9999-12-31');
  const before = first <= frame.prevStart ? totalFor(statsBetween(shared, frame.prevStart, statsAddDays(frame.start, -1))) : 0;
  const diff = Math.round(about - before);
  const main = fill('At this pace about {amount} by {day}', { amount: whole(about), day: until });
  // the part after the comma is its own smaller line under the main one (v45, option A)
  if (before > 0 && diff !== 0) return { main, sub: fill(diff > 0 ? '{diff} more than all of {month}' : '{diff} less than all of {month}', { diff: whole(Math.abs(diff)), month: frame.prevTitle }) };
  return { main, sub: '' };
}

// One month day by day as a running total, and the month before behind it. `prevScope` is
// null when the month before cannot be compared fairly. Days that tower over the rest are
// drawn shorter (`drawn`), the figures stay the real ones (`sum`).
function statsLineModel(frame, scope, prevScope) {
  const days = frame.bars.filter(b => !b.future);
  const now = days.map(b => totalFor(statsBetween(scope, b.from, b.to)));
  const prevDays = [];
  if (prevScope) for (let iso = frame.prevStart; iso < frame.start; iso = statsAddDays(iso, 1)) prevDays.push(iso);
  const prev = prevDays.map(iso => totalFor(statsBetween(prevScope, iso, iso)));
  const tall = statsCut(now.concat(prev));
  const run = (values, shift) => {
    const sum = [0], drawn = [0];
    values.forEach((v, i) => { sum.push(sum[i] + v); drawn.push(drawn[i] + (tall.cut.has(i + shift) ? tall.cap * 1.2 : v)); });
    return { sum, drawn };
  };
  const a = run(now, 0), b = run(prev, now.length);
  // with no month before to read against, the line starts on the day before the first expense
  const first = now.findIndex(v => v > 0);
  const cutDays = (values, shift) => values.map((v, i) => i + 1).filter(d => tall.cut.has(d - 1 + shift));
  return {
    n: Math.max(frame.bars.length, prev.length), upto: now.length, from: prev.length || first < 1 ? 0 : first, dates: days.map(d => d.from), prevDates: prevDays,
    now, sum: a.sum, drawn: a.drawn, prev, prevSum: b.sum, prevDrawn: b.drawn,
    cut: cutDays(now, 0), prevCut: cutDays(prev, now.length),
    top: Math.max(a.drawn[a.drawn.length - 1], b.drawn[b.drawn.length - 1], 0.01) * 1.08,
  };
}
const STATS_LINE = { w: 310, h: 132 };
function statsLineHTML(m, frame, pace = '') {
  const { w, h } = STATS_LINE;
  const x = (d) => (d / m.n) * w, y = (v) => h - 2 - (v / m.top) * (h - 12);
  const path = (drawn, from = 0) => drawn.map((v, d) => {
    if (d < from) return '';
    if (d === from) return `M${x(d).toFixed(1)},${y(v).toFixed(1)}`;
    const mid = ((x(d - 1) + x(d)) / 2).toFixed(1);
    return `C${mid},${y(drawn[d - 1]).toFixed(1)} ${mid},${y(v).toFixed(1)} ${x(d).toFixed(1)},${y(v).toFixed(1)}`;
  }).join('');
  // two small strokes across a step that is drawn shorter than it was
  const breaks = (drawn, cut, cls) => cut.map(d => {
    const bx = (x(d - 1) + x(d)) / 2, by = (y(drawn[d - 1]) + y(drawn[d])) / 2;
    return `<path class="${cls}" d="M${(bx - 6).toFixed(1)},${(by + 1).toFixed(1)}l12,-5M${(bx - 6).toFixed(1)},${(by + 6).toFixed(1)}l12,-5"/>`;
  }).join('');
  const short = (iso) => statsDate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).replace(/ /g, '\u00a0'); // "2 nov" never parts
  const cutDates = m.cut.map(d => m.dates[d - 1]).concat(m.prevCut.map(d => m.prevDates[d - 1])).map(short);
  const end = `${x(m.upto).toFixed(1)},${y(m.drawn[m.upto]).toFixed(1)}`;
  return `<div class="stats-line">
    <div class="sl-cap" id="sl-cap"></div>
    <div class="sl-sum" id="sl-sum"></div>
    <div class="sl-day" id="sl-day"></div>
    ${m.prev.length ? '<div class="sl-cmp" id="sl-cmp"></div>' : ''}
    <div class="sl-plot" id="sl-plot" role="slider" tabindex="0" aria-label="${frame.barsTitle}" aria-valuemin="${m.from + 1}" aria-valuemax="${m.upto}">
      <svg viewBox="0 -8 ${w} ${h + 14}" aria-hidden="true">
        <defs><linearGradient id="sl-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5CC8FF" stop-opacity=".34"/><stop offset="1" stop-color="#5CC8FF" stop-opacity="0"/></linearGradient></defs>
        ${[0.25, 0.5, 0.75].map(f => `<line class="sl-grid" x1="0" x2="${w}" y1="${(h * f).toFixed(0)}" y2="${(h * f).toFixed(0)}"/>`).join('')}
        ${m.prev.length ? `<path class="sl-before" d="${path(m.prevDrawn)}"/>${breaks(m.prevDrawn, m.prevCut, 'sl-break before')}` : ''}
        <path d="${path(m.drawn, m.from)}L${x(m.upto).toFixed(1)},${h}L${x(m.from).toFixed(1)},${h}Z" fill="url(#sl-fill)"/>
        <path class="sl-now" d="${path(m.drawn, m.from)}"/>${breaks(m.drawn, m.cut, 'sl-break')}
        <line class="sl-guide" id="sl-guide" x1="0" x2="0" y1="-4" y2="${h}"/>
        <circle class="sl-dot${frame.current ? ' today' : ''}" id="sl-dot" r="5.5" cx="${end.split(',')[0]}" cy="${end.split(',')[1]}"/>
      </svg>
    </div>
    <div class="stats-axis placed">${[1, 8, 15, 22, 29].filter(d => d <= m.n).map(d => `<span style="left:${((d / m.n) * 100).toFixed(2)}%">${d}</span>`).join('')}</div>
    <div class="sl-legend"><span><i></i>${escapeHTML(capFirst(frame.label))}</span>${m.prev.length ? `<span><i class="before"></i>${escapeHTML(capFirst(frame.prevTitle))}</span>` : ''}</div>
    ${cutDates.length ? `<div class="sl-note">${fill('Drawn shorter to fit: {dates}', { dates: escapeHTML(cutDates.join(', ')) })}</div>` : ''}
    ${pace ? `<div class="sl-pace"><b>${pace.main}</b>${pace.sub ? `<span>${pace.sub}</span>` : ''}</div>` : ''}
  </div>`;
}
// A finger (or the arrow keys) moves along the line: the figures above it tell that day, what
// was spent on it and the total up to it. Lifting the finger goes back to the last day.
// Up and down still scroll the page (touch-action in the stylesheet).
function wireStatsLine(m, frame) {
  const plot = document.getElementById('sl-plot');
  if (!plot) return;
  const { w, h } = STATS_LINE;
  const short = (iso) => statsDate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const text = (id, value, html) => { const el = document.getElementById(id); if (el) el[html ? 'innerHTML' : 'textContent'] = value; };
  let at = m.upto;
  const show = (d) => {
    if (!plot.isConnected) return; // a blur while the screen is drawn again
    at = Math.min(m.upto, Math.max(m.from + 1, d));
    const spent = m.now[at - 1];
    const dayText = spent > 0.005 ? fill('{amount} on that day', { amount: displayAmount(spent) }) : fill('Nothing on that day');
    text('sl-cap', fill('Spent by {date}', { date: short(m.dates[at - 1]) }));
    text('sl-sum', displayAmount(m.sum[at]));
    text('sl-day', dayText);
    if (m.prev.length) {
      const p = Math.min(at, m.prev.length), diff = m.sum[at] - m.prevSum[p], date = short(m.prevDates[p - 1]);
      text('sl-cmp', Math.abs(diff) < 0.005 ? fill('The same as by {date}', { date })
        : fill(diff > 0 ? '{amount} more than by {date}' : '{amount} less than by {date}', { amount: `<span class="stats-diff">${statsArrow(diff > 0)} ${displayAmount(Math.abs(diff))}</span>`, date }), true);
    }
    const cx = ((at / m.n) * w).toFixed(1), cy = (h - 2 - (m.drawn[at] / m.top) * (h - 12)).toFixed(1);
    const dot = document.getElementById('sl-dot'), guide = document.getElementById('sl-guide');
    dot.setAttribute('cx', cx); dot.setAttribute('cy', cy);
    guide.setAttribute('x1', cx); guide.setAttribute('x2', cx);
    guide.classList.toggle('on', at !== m.upto);
    dot.classList.toggle('today', frame.current && at === m.upto); // amber means today only (Uma)
    plot.setAttribute('aria-valuenow', String(at));
    plot.setAttribute('aria-valuetext', `${short(m.dates[at - 1])}: ${dayText}, ${displayAmount(m.sum[at])}`);
  };
  const from = (ev) => { const r = plot.getBoundingClientRect(); return Math.round(((ev.clientX - r.left) / r.width) * m.n); };
  let held = false;
  plot.addEventListener('pointerdown', (ev) => { held = true; show(from(ev)); });
  plot.addEventListener('pointermove', (ev) => { if (held || ev.pointerType === 'mouse') show(from(ev)); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => plot.addEventListener(type, () => { held = false; show(m.upto); }));
  plot.addEventListener('keydown', (ev) => {
    const to = { ArrowLeft: at - 1, ArrowDown: at - 1, ArrowRight: at + 1, ArrowUp: at + 1, Home: m.from + 1, End: m.upto }[ev.key];
    if (to === undefined) return;
    ev.preventDefault();
    show(to);
  });
  plot.addEventListener('blur', () => show(m.upto));
  show(m.upto);
}

// A closed wheel: one slice per category in its own colour, largest first from the top,
// flat ends and a small gap, so it never reads as the "spent against budget" ring of Home.
// A slice under 6% keeps its colour but gets no mark, the mark would not fit.

// A closed wheel: one slice per category in its own colour, largest first from the top,
// flat ends and a small gap, so it never reads as the "spent against budget" ring of Home.
// A slice under 6% keeps its colour but gets no mark, the mark would not fit.
function statsWheelHTML(cats, total, frame) {
  const size = 248, stroke = 28, r = size / 2 - stroke / 2 - 4, c = size / 2, len = 2 * Math.PI * r;
  let acc = 0, arcs = '', marks = '';
  cats.forEach(({ cat, total: v }) => {
    const share = v / total;
    const dash = Math.max(2, share * len - 3);
    const dim = state.statsSel && state.statsSel !== cat.id ? ' dim' : '';
    arcs += `<circle class="stats-slice${dim}" data-cat="${cat.id}" cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${categoryTone(cat)}" stroke-width="${stroke}" stroke-dasharray="${dash.toFixed(1)} ${(len - dash).toFixed(1)}" stroke-dashoffset="${(-acc * len).toFixed(1)}" transform="rotate(-90 ${c} ${c})"/>`;
    if (share >= 0.06) {
      const a = (acc + share / 2) * 2 * Math.PI - Math.PI / 2;
      marks += `<button type="button" class="stats-mark${dim}" data-cat="${cat.id}" style="background:${categoryTone(cat)};left:${(c + r * Math.cos(a)).toFixed(1)}px;top:${(c + r * Math.sin(a)).toFixed(1)}px">${categoryArtHTML(cat)}</button>`;
    }
    acc += share;
  });
  if (!cats.length) arcs = `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${COLORS.track}" stroke-width="${stroke}"/>`;

  const picked = cats.find(x => x.cat.id === state.statsSel);
  const amount = (statsIsEstimate() ? '\u2248 ' : '') + displayAmount(picked ? picked.total : total);
  const inner = picked
    ? `<span class="stats-cap">${escapeHTML(picked.cat.label)}</span><span class="dial-amount ${amount.length > 8 ? 'long' : ''}">${splitAmountHTML(amount)}</span><span class="stats-cap">${Math.round((picked.total / total) * 100)}% · tap for all</span>`
    : `<span class="stats-cap">${escapeHTML(frame.cap)}</span><span class="dial-amount ${amount.length > 8 ? 'long' : ''}">${splitAmountHTML(amount)}</span>${periodDates(frame) ? `<span class="stats-cap">${escapeHTML(periodDates(frame))}</span>` : ''}`;
  return `<div class="stats-wheel"><svg viewBox="0 0 ${size} ${size}" aria-hidden="true">${arcs}</svg>${marks}<button type="button" class="stats-centre" id="stats-centre">${inner}</button></div>`;
}

function renderAnalysis() {
  const shared = statsShared();
  const frame = statsCurrentFrame();
  const inPeriod = statsBetween(shared, frame.start, frame.end);
  const cats = statsByCategory(inPeriod);
  if (state.statsSel && !cats.some(x => x.cat.id === state.statsSel)) state.statsSel = null;
  const sel = state.statsSel;
  const total = totalFor(inPeriod);
  const scope = sel ? inPeriod.filter(e => e.category === sel) : inPeriod;
  const selCat = sel ? cats.find(x => x.cat.id === sel).cat : null;

  renderPeriod(frame);

  const box = document.getElementById('analysis-content');
  // the sentence of the biggest change needs something in the month on screen (Pluty v45)
  let html = (inPeriod.length ? statsHeadline(frame, shared, sel) : '') + statsWheelHTML(cats, total, frame);
  // the budget of the month, or of the chosen category, also when nothing was spent in the period
  const facts = budgetFacts(sel);
  // Pluty v49: the Home dot legend in place of centred figures with lines between them
  const dot = (c) => `<i style="background:${c}"></i>`;
  if (facts) html += `<div class="facts legend stats-budget">${facts.unused ? '' : `<div><span>${dot(facts.over ? HOME_COLORS.over : HOME_COLORS.left)}${facts.label}</span><strong class="${facts.over ? 'over' : ''}">${displayAmount(Math.abs(facts.left))}</strong></div>`}<div><span>${dot(HOME_COLORS.avg)}${(state.statsPeriod === 'month' ? 'Budget' : 'Monthly budget') + (facts.partial ? ` on ${escapeHTML(budgetScopeName(periodMonth()))}` : '')}</span><strong>${displayAmount(facts.budget)}</strong></div></div>`;
  if (!inPeriod.length) {
    box.innerHTML = html + `<p class="exp-empty">${shared.length ? (state.statsPeriod === 'month' ? `No expenses for the house in ${frame.current ? monthLabel(periodMonth()) + ' yet. Tap + to add one' : monthLabelShort(periodMonth())}.` : 'No expenses for the house in this period.') : 'Your first expense shows up here.'}</p>`;
    wireStatsScreen(cats, total, frame);
    return;
  }

  // the lines under the wheel
  const lines = [];
  const cmp = statsCompare(frame, shared, sel);
  if (cmp) {
    lines.push(Math.abs(cmp.diff) < 0.005
      ? `<div>The same as ${frame.prevText}</div>`
      : `<div><span class="stats-diff">${statsArrow(cmp.diff > 0)} ${displayAmount(Math.abs(cmp.diff))}</span> ${cmp.diff > 0 ? 'more' : 'less'} than ${frame.prevText}</div>`);
  }
  // Pluty v45, option A: under the wheel only the line against the period before. Where the
  // month is heading goes to the foot of the line card. Batch D: "How you paid" follows the people.
  const pace = frame.pace && !sel ? statsPaceLine(frame, shared) : '';
  if (statsIsEstimate()) lines.push('<div class="soft">Converted at today\u2019s rate</div>');
  if (lines.length) html += `<div class="stats-lines">${lines.join('')}</div>`;
  // Year (Pluty v45): the average month, the month with most and the one with least
  const year = frame.period === 'year' ? statsYearFacts(inPeriod, scope) : null;
  if (year) html += `<div class="facts legend stats-year">
      <div><span>${dot(HOME_COLORS.avg)}Monthly average, ${escapeHTML(year.from)} to ${escapeHTML(year.to)}</span><strong>${displayAmount(year.average, 9)}</strong></div>
      <div><span>${dot(HOME_COLORS.avg)}Highest, ${escapeHTML(year.most.name)}</span><strong>${displayAmount(year.most.total, 9)}</strong></div>
      <div><span>${dot(HOME_COLORS.avg)}Lowest, ${escapeHTML(year.least.name)}</span><strong>${displayAmount(year.least.total, 9)}</strong></div>
    </div>`;

  // Pluty v49: the Home tile (2 across, mark on the left, budget line in Month), still a button
  // that picks the category (batch E)
  const tileMonth = state.statsPeriod === 'month';
  const anyTileBudget = tileMonth && cats.some(({ cat }) => budgetFor(cat.id, periodMonth()) > 0);
  html += `<div class="category-grid stats-tiles">${cats.map(({ cat, total: v }) => {
    const budget = tileMonth ? budgetFor(cat.id, periodMonth()) : 0;
    const over = budget > 0 && v > budget;
    const amount = displayAmount(v, 10);
    const overBy = v - budget;
    const badge = over ? (state.displayCurrency === mainCurrency() && Math.abs(overBy - Math.round(overBy)) < 0.005 ? wholeAmount(overBy) : displayAmount(overBy, narrowPhone() ? 7 : 9)) : '';
    return `<button type="button" class="category-card stats-tile${over ? ' over' : ''}${sel === cat.id ? ' active' : ''}" data-cat="${cat.id}" data-over="${over ? escapeHTML(displayAmount(overBy)) : ''}" aria-pressed="${sel === cat.id}">
      <span class="cat-mini" style="background:${categoryTone(cat)}">${categoryArtHTML(cat)}</span>
      <span class="cat-text">
        <span class="cat-amount ${amount.length > 8 ? 'long' : ''}">${amount}</span>
        <span class="cat-name${cat.label.length > 11 ? ' long' : ''}">${escapeHTML(cat.label)}</span>
        ${budget > 0 ? `<span class="cat-bar${over ? ' over' : ''}" aria-hidden="true"><i style="width:${Math.round(Math.min(v / budget, 1) * 100)}%;${over ? '' : `background:${categoryTone(cat)}`}"></i></span>` : (anyTileBudget ? '<span class="cat-bar none" aria-hidden="true"></span>' : '')}
      </span>
      ${over ? `<span class="cat-badge" aria-hidden="true">+${badge}</span>` : ''}
    </button>`;
  }).join('')}</div>`;

  // one small panel per person, only when two people use the app
  if (PEOPLE.length > 1) {
    html += `<div class="stats-who">${PEOPLE.map(p => {
      const sum = totalFor(scope.filter(e => (e.paidBy || PEOPLE[0].id) === p.id));
      const amount = displayAmount(sum);
      // a six digit baht figure gets a smaller size so it stays inside the panel
      // on a 320 phone already from 8 characters ("1810,40 €", Pluty v48)
      return `<div class="stats-person"><span class="stats-avatar"${avatarTone(p)} aria-hidden="true">${escapeHTML(p.label.charAt(0))}</span><span class="stats-person-text"><small>${escapeHTML(p.label)}</small><strong class="${amount.length > (narrowPhone() ? 7 : 10) ? 'long' : ''}">${amount}</strong></span></div>`;
    }).join('')}</div>`;
  }
  // Pluty v48: the categories, then the people, then how the money went out
  html += statsPaidHTML(scope, frame);

  // the report over time, for every period longer than a day. A month is one climbing line
  // against the month before (Pluty v44), a week, a year and picked dates are bars.
  const title = frame.bars ? `<h2 class="stats-h">${frame.barsTitle}${selCat ? `<small>${escapeHTML(selCat.label)} only</small>` : ''}</h2>` : '';
  const line = frame.period === 'month' ? statsLineModel(frame, scope, cmp ? (sel ? shared.filter(e => e.category === sel) : shared) : null) : null;
  if (line && line.upto) {
    html += title + statsLineHTML(line, frame, pace);
  } else if (frame.bars) {
    const values = frame.bars.map(b => (b.future ? 0 : totalFor(statsBetween(scope, b.from, b.to))));
    // one bar that towers over the rest is cut at the top, so the other bars stay readable
    const tall = statsCut(values);
    const max = Math.max(tall.cut.size ? tall.cap * 1.2 : Math.max(...values), 0.01);
    const top = values.indexOf(Math.max(...values));
    const barColour = (b) => (selCat ? categoryTone(selCat) : b.now ? (frame.period === 'year' ? '#FFFFFF' : 'var(--today)') : '');
    html += title;
    html += `<div class="stats-tagrow">${values[top] > 0 ? `<span class="stats-tag" style="left:clamp(72px, ${(((top + 0.5) / values.length) * 100).toFixed(1)}%, calc(100% - 72px))">${escapeHTML(frame.bars[top].tag)} · ${displayAmount(values[top])}</span>` : ''}</div>`;
    html += `<div class="stats-chart${frame.wide ? ' wide' : ''}" id="stats-chart" role="img">${frame.bars.map((b, i) =>
      b.future ? '<i class="later"></i>' : `<i${tall.cut.has(i) ? ' class="cut"' : ''} style="height:${tall.cut.has(i) ? 120 : Math.max(3, (values[i] / max) * 120).toFixed(0)}px;${barColour(b) ? `background:${barColour(b)}` : ''}"></i>`).join('')}</div>`;
    // in a month only five days carry a number, each placed under its own bar
    html += frame.wide
      ? `<div class="stats-axis">${frame.bars.map(b => `<span>${escapeHTML(b.label)}</span>`).join('')}</div>`
      : `<div class="stats-axis placed">${frame.bars.map((b, i) => (b.label ? `<span style="left:${(((i + 0.5) / frame.bars.length) * 100).toFixed(2)}%">${escapeHTML(b.label)}</span>` : '')).join('')}</div>`;

    // Pluty v47: a cut bar says so under the chart, like the month line
    const cutTags = frame.bars.filter((b, i) => tall.cut.has(i)).map(b => b.tag.replace(/ /g, '\u00a0'));
    if (cutTags.length) html += `<div class="sl-note stats-cut-note">${fill('Drawn shorter to fit: {dates}', { dates: escapeHTML(cutTags.join(', ')) })}</div>`;
  }

  html += `<h2 class="stats-h">${selCat ? `Biggest in ${escapeHTML(selCat.label)}` : 'Biggest expenses'}</h2><ul class="exp-day" id="stats-big"></ul>`;

  // each category against the period before
  if (cmp) {
    const rows = statsCategoryChanges(frame, shared, sel);
    html += `<h2 class="stats-h">Compared with ${escapeHTML(frame.prevTitle)}${frame.prevNote ? `<small>${escapeHTML(frame.prevNote)}</small>` : ''}</h2>`;
    html += `<ul class="exp-day stats-cmp">${rows.map(({ cat, diff }) =>
      // arrow, amount and word each sit in their own column, so they line up down the list
      `<li><span class="exp-mark" style="background:${categoryTone(cat)}">${categoryArtHTML(cat)}</span><b>${escapeHTML(cat.label)}</b>${Math.abs(diff) < 0.005
        ? '<span class="stats-same">the same</span>'
        : `<span class="stats-arrow">${statsArrow(diff > 0)}</span><span class="stats-amount">${displayAmount(Math.abs(diff), narrowPhone() ? 8 : 11)}</span><span class="stats-word">${diff > 0 ? 'more' : 'less'}</span>`}</li>`).join('')}</ul>`;
  }

  box.innerHTML = html;
  // set as attributes, never written into the markup: escapeHTML leaves quotes alone
  const chart = document.getElementById('stats-chart');
  if (chart) {
    const values = frame.bars.map(b => (b.future ? 0 : totalFor(statsBetween(scope, b.from, b.to))));
    const top = values.indexOf(Math.max(...values));
    chart.setAttribute('aria-label', `${frame.barsTitle}. Highest: ${frame.bars[top].tag}, ${displayAmount(values[top])}`);
  }
  const big = document.getElementById('stats-big');
  scope.slice().sort((a, b) => mainValue(b) - mainValue(a)).slice(0, 3).forEach(e => {
    const li = expenseDayRowEl(e, !!sel, frame.period !== 'day'); // one day needs no date on each row
    // a ranking is only readable in one currency, so the row leads with the one on screen
    const amounts = statsRowAmounts(e);
    li.querySelector('.exp-amt').innerHTML = `<b>${escapeHTML(amounts.main)}</b>${amounts.sub ? `<small>${escapeHTML(amounts.sub)}</small>` : ''}`;
    big.appendChild(li);
  });
  if (line && line.upto) wireStatsLine(line, frame);
  wireStatsScreen(cats, total, frame);
}

function wireStatsScreen(cats, total, frame) {
  const pick = (id) => { state.statsSel = state.statsSel === id ? null : id; renderAnalysis(); };
  document.querySelectorAll('#analysis-content [data-cat]').forEach(el => {
    const entry = cats.find(x => x.cat.id === el.dataset.cat);
    if (entry && el.tagName === 'BUTTON') el.setAttribute('aria-label', `${entry.cat.label}, ${displayAmount(entry.total)}, ${Math.round((entry.total / total) * 100)}%${el.dataset.over ? `, ${el.dataset.over} over` : ''}`);
    el.addEventListener('click', () => pick(el.dataset.cat));
  });
  const centre = document.getElementById('stats-centre');
  if (!centre) return;
  centre.setAttribute('aria-label', state.statsSel ? 'Show all categories' : `${frame.cap}: ${displayAmount(total)}`);
  centre.addEventListener('click', () => { if (state.statsSel) { state.statsSel = null; renderAnalysis(); } });
}

function wireStats() {
  document.querySelectorAll('.stats-period .toggle-btn').forEach(btn => btn.addEventListener('click', () => {
    Object.assign(state, periodSwitch(btn.dataset.value));
    // one tap: the sheet closes and the screen shows it (v43)
    document.getElementById('modal-cal')?.classList.add('hidden');
    renderCurrentView();
  }));
  document.querySelectorAll('.now-btn').forEach(el => el.addEventListener('click', () => { periodNow(); renderCurrentView(); }));
  const step = (dir) => { if (periodMove(dir)) renderCurrentView(); };
  document.querySelectorAll('.period-prev').forEach(el => el.addEventListener('click', () => step(-1)));
  document.querySelectorAll('.period-next').forEach(el => el.addEventListener('click', () => step(1)));
  // the arrows of an older cached index.html, which have no shared class
  [['prev', -1], ['next', 1]].forEach(([side, dir]) => OLD_PERIOD_IDS[side].forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.classList.contains('period-' + side)) el.addEventListener('click', () => step(dir));
  }));
  wireStatsCalendar();
}

/* ---------- the calendar under the period label ----------
   One tap picks a day, a second tap later on picks the last day of a span. Quick picks
   choose at once. Days still to come cannot be picked, and a dot marks each day with an expense. */
const cal = { from: null, to: null, month: null, touched: false };

function statsShowDates(from, to) {
  state.statsSel = null;
  Object.assign(state, periodFromDates(from, to));
  document.getElementById('modal-cal').classList.add('hidden');
  renderCurrentView();
}

function openStatsCalendar() {
  const frame = statsCurrentFrame();
  const today = todayISO();
  cal.from = frame.start > today ? today : frame.start;
  cal.to = frame.period === 'day' ? null : (frame.end > today ? today : frame.end);
  cal.month = (cal.to || cal.from).slice(0, 7);
  cal.touched = false;
  renderStatsCalendar();
  document.getElementById('modal-cal').classList.remove('hidden');
  // on a short phone the bar pushes the calendar down: the picked days, or today, open in view
  const mark = document.querySelector('#cal-grid .cal-day.end, #cal-grid .cal-day.today');
  if (mark && mark.scrollIntoView) mark.scrollIntoView({ block: 'nearest' });
}

function renderStatsCalendar() {
  const today = todayISO();
  const [y, m] = cal.month.split('-').map(Number);
  const first = new Date(y, m - 1, 1, 12);
  const days = new Date(y, m, 0, 12).getDate();
  const startDay = firstDayOfWeek() % 7;
  const spent = new Set(statsShared().map(e => e.date));

  document.getElementById('cal-month-label').textContent = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  document.getElementById('cal-prev').disabled = false; // older months are always open (v42)
  document.getElementById('cal-next').disabled = cal.month >= today.slice(0, 7);

  // 4 October 2026 is a Sunday: the seven names start from it
  let html = Array.from({ length: 7 }, (_, i) => `<span class="cal-wd" aria-hidden="true">${new Date(2026, 9, 4 + ((startDay + i) % 7), 12).toLocaleDateString('en-GB', { weekday: 'narrow' })}</span>`).join('');
  html += '<span></span>'.repeat((first.getDay() - startDay + 7) % 7);
  for (let d = 1; d <= days; d++) {
    const iso = isoFromParts(y, m, d);
    const end = cal.to || cal.from;
    const cls = ['cal-day',
      iso === cal.from ? 'start' : '', iso === end ? 'end' : '',
      cal.to && iso > cal.from && iso < cal.to ? 'in' : '',
      iso === today ? 'today' : '', spent.has(iso) ? 'dot' : ''].filter(Boolean).join(' ');
    const picked = iso === cal.from || iso === end;
    html += `<button type="button" class="${cls}" data-iso="${iso}" aria-pressed="${picked}" aria-label="${escapeHTML(dayLabel(iso))}"${iso > today ? ' disabled' : ''}><span>${d}</span></button>`;
  }
  const grid = document.getElementById('cal-grid');
  grid.innerHTML = html;
  grid.querySelectorAll('.cal-day').forEach(b => b.addEventListener('click', () => {
    const iso = b.dataset.iso;
    cal.touched = true;
    if (!cal.from || cal.to) { cal.from = iso; cal.to = null; }
    else if (iso < cal.from) cal.from = iso;
    else if (iso > cal.from) cal.to = iso;
    renderStatsCalendar();
  }));

  const length = cal.to ? Math.round((statsDate(cal.to) - statsDate(cal.from)) / 864e5) + 1 : 1;
  const short = (iso) => statsDate(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: cal.from.slice(0, 4) !== today.slice(0, 4) ? 'numeric' : undefined });
  document.getElementById('cal-count').textContent = length === 1 ? '1 day' : `${length} days`;
  document.getElementById('cal-span').textContent = cal.to ? `${short(cal.from)} to ${short(cal.to)}` : dayLabel(cal.from);
}

function wireStatsCalendar() {
  // a new stats.js next to an older cached index.html has no calendar to wire, and must not stop the start
  if (!document.getElementById('modal-cal')) return;
  document.querySelectorAll('.stats-label-btn').forEach(el => el.addEventListener('click', openStatsCalendar));
  document.getElementById('cal-close').addEventListener('click', () => document.getElementById('modal-cal').classList.add('hidden'));
  document.getElementById('cal-prev').addEventListener('click', () => { cal.month = shiftMonth(cal.month, -1); renderStatsCalendar(); });
  document.getElementById('cal-next').addEventListener('click', () => { cal.month = shiftMonth(cal.month, 1); renderStatsCalendar(); });
  document.getElementById('cal-show').addEventListener('click', () => {
    // nothing was tapped: the screen stays as it was
    if (cal.touched) statsShowDates(cal.from, cal.to);
    else document.getElementById('modal-cal').classList.add('hidden');
  });
  document.querySelectorAll('#cal-quick button').forEach(b => b.addEventListener('click', () => {
    const today = todayISO();
    const back = Number(b.dataset.back);
    if (b.dataset.kind === 'day') statsShowDates(statsAddDays(today, -back), null);
    else statsShowDates(statsAddDays(today, -back), today);
  }));
}
