// Add by voice. From Pluty voice.js (24 and 25 November 2026), ported to Casa on 18 December 2026
// in place of the quick line "Type or say it" and its parser.
//
// The microphone in the Add sheet header hands the words to the phone's own speech service
// (the Web Speech API: Apple's on an iPhone, Google's on Android). It is free, needs no key
// and no server of ours. It listens in the dictation language this phone already had with the
// quick line (DATA.voiceLang: Italian on Debora's phone, English on Victor's, unless changed),
// until the language switch arrives in batch E. The words of all three languages are understood.
// What comes back is text, like "Coffee 4,50 yesterday". parseSpoken() below turns that
// text into the fields of the sheet. Nothing is saved by voice: the person sees the filled
// sheet and taps Save, exactly as when typing. Where the phone has no speech service the
// microphone is simply not shown.
//
// The phone's speech service may send the sound to Apple or Google. The app keeps only the text.

/* ---------- words ---------- */

// Words that point to a built in or suggested category, in the three languages, written
// without accents (the text is folded before it is compared). Own categories are found by
// their own name. "Other" has no words: it is chosen by hand.
const VOICE_CATEGORY_WORDS = {
  bills: ['bill', 'bills', 'electricity', 'power bill', 'water bill', 'internet', 'wifi', 'phone bill', 'insurance', 'subscription', 'netflix', 'spotify',
    'bolletta', 'bollette', 'luce', 'elettricita', 'assicurazione', 'abbonamento', 'telefono',
    'recibo', 'recibos', 'luz', 'seguro', 'suscripcion', 'celular'],
  transportation: ['taxi', 'taxis', 'uber', 'grab', 'bolt', 'bus', 'train', 'metro', 'subway', 'flight', 'plane', 'parking', 'toll', 'fuel', 'petrol', 'gasoline', 'scooter', 'ferry', 'tuk tuk',
    'treno', 'autobus', 'aereo', 'volo', 'parcheggio', 'pedaggio', 'benzina', 'traghetto', 'motorino',
    'camion', 'tren', 'vuelo', 'avion', 'estacionamiento', 'caseta', 'gasolina', 'combi', 'pasaje'],
  grocery: ['groceries', 'grocery', 'supermarket', 'market', 'seven eleven', '7 eleven',
    'spesa', 'supermercato', 'alimentari', 'mercato',
    'super', 'supermercado', 'mandado', 'despensa', 'mercado', 'abarrotes', 'tianguis'],
  dining: ['restaurant', 'dinner', 'lunch', 'breakfast', 'brunch', 'coffee', 'cafe', 'bar', 'drinks', 'beer', 'beers', 'wine', 'pizza', 'sushi', 'takeaway', 'burger', 'ice cream',
    'ristorante', 'cena', 'pranzo', 'colazione', 'caffe', 'cappuccino', 'aperitivo', 'birra', 'birre', 'vino', 'gelato', 'trattoria', 'osteria',
    'restaurante', 'comida', 'almuerzo', 'desayuno', 'cerveza', 'cervezas', 'chela', 'chelas', 'tacos', 'helado', 'antojitos'],
  rent: ['rent', 'affitto', 'renta', 'alquiler'],
  stay: ['hotel', 'hostel', 'airbnb', 'accommodation', 'guesthouse', 'albergo', 'ostello', 'alloggio', 'hospedaje', 'hostal'],
  health: ['pharmacy', 'doctor', 'dentist', 'medicine', 'hospital', 'farmacia', 'medico', 'dentista', 'medicina', 'medicine', 'ospedale', 'consulta'],
};
// Food bought to cook (25 Nov). Groceries only when no other word decided: "Chicken dinner"
// is eating out, "Chicken 120" is groceries. "latte" is left out: milk in Italian, a coffee in English.
const VOICE_FOOD_ITEMS = ['rice', 'bread', 'milk', 'eggs', 'meat', 'chicken', 'fish', 'vegetables', 'fruit', 'cheese', 'pasta', 'water bottles', 'toilet paper',
  'frutta', 'verdura', 'verdure', 'riso', 'pane', 'uova', 'carne', 'pollo', 'pesce', 'formaggio', 'carta igienica',
  'fruta', 'verduras', 'arroz', 'pan', 'leche', 'huevos', 'pescado', 'queso', 'tortillas', 'papel higienico'];

// Spoken names of currencies, each with the currencies it can mean. The first one the
// person has switched on wins ("pesos" is the Mexican peso for someone who has it on).
// The words people type when searching (CURRENCY_WORDS in app.js) are added below.
const VOICE_CURRENCY_WORDS = {
  euro: ['EUR'], euros: ['EUR'],
  dollar: ['USD', 'AUD', 'CAD', 'NZD', 'SGD', 'HKD', 'TWD'], dollars: ['USD', 'AUD', 'CAD', 'NZD', 'SGD', 'HKD', 'TWD'], bucks: ['USD', 'AUD', 'CAD', 'NZD'],
  dollaro: ['USD'], dollari: ['USD'], dolar: ['USD'], dolares: ['USD'],
  peso: ['MXN', 'PHP', 'COP', 'ARS', 'CLP', 'UYU', 'DOP'], pesos: ['MXN', 'PHP', 'COP', 'ARS', 'CLP', 'UYU', 'DOP'],
  baht: ['THB'], bahts: ['THB'],
  pound: ['GBP'], pounds: ['GBP'], sterlina: ['GBP'], sterline: ['GBP'], libra: ['GBP'], libras: ['GBP'],
  // "won", "sol", "real", "colon" and "corona" are left out: they are everyday words too
  yen: ['JPY'], yuan: ['CNY'], renminbi: ['CNY'],
  franc: ['CHF'], francs: ['CHF'], franco: ['CHF'], franchi: ['CHF'], francos: ['CHF'],
  dong: ['VND'], rupiah: ['IDR'], ringgit: ['MYR'], kip: ['LAK'], riel: ['KHR'],
  rupee: ['INR', 'LKR', 'NPR', 'PKR'], rupees: ['INR', 'LKR', 'NPR', 'PKR'], rupia: ['INR'], rupie: ['INR'], rupias: ['INR'],
  reais: ['BRL'], reales: ['BRL'], soles: ['PEN'],
  lira: ['TRY'], lire: ['TRY'], dirham: ['AED', 'MAD'], dirhams: ['AED', 'MAD'],
  krona: ['SEK'], kronor: ['SEK'], krone: ['NOK', 'DKK'], kroner: ['NOK', 'DKK'],
  zloty: ['PLN'], forint: ['HUF'], quetzal: ['GTQ'], quetzales: ['GTQ'], colones: ['CRC'],
};
// Signs that are written before or after a number. A sign several currencies share ($) goes
// to the first switched on currency that writes it, else to the one named here.
// Only symbols: letter signs like Rp or RM would be found inside ordinary words.
const VOICE_SIGNS = { '€': 'EUR', '$': 'USD', '£': 'GBP', '¥': 'JPY', '฿': 'THB', '₫': 'VND', '₹': 'INR', '₱': 'PHP', '₩': 'KRW', '₺': 'TRY', 'R$': 'BRL' };

const VOICE_MONTHS = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6, luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12,
  enero: 1, febrero: 2, abril: 4, mayo: 5, junio: 6, julio: 7, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
};
// marzo and agosto are Italian and Spanish alike, so they appear once

// What people say around an expense that is not the expense: "I spent", "ho pagato", "por".
// Taken off the start and the end of what is left, never from the middle.
const VOICE_LEAD = /^(?:(?:i|we)\s+(?:just\s+)?(?:spent|paid|bought|had)|spent|paid|bought|(?:ho|abbiamo)\s+(?:speso|pagato|comprato|preso)|speso|pagato|(?:gaste|gastamos|pague|pagamos|compre|compramos)|gasto\s+de|gasto)\s+/;
const VOICE_EDGE_WORDS = new Set(['for', 'on', 'at', 'in', 'of', 'the', 'a', 'an', 'and', 'with', 'by', 'per', 'di', 'da', 'il', 'lo', 'la', 'le', 'un', 'una', 'uno', 'e', 'con', 'in', 'al', 'por', 'para', 'de', 'del', 'el', 'en', 'y', 'los', 'las', 'unos', 'unas']);

/* ---------- the parser ---------- */

// The text with accents taken off and in small letters, one character for one character,
// so a place found in the folded text is the same place in the text as spoken.
function voiceFold(text) {
  return text.split('').map(ch => {
    const f = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    return f.length === 1 ? f : ch;
  }).join('');
}
function voiceEscape(t) {
  return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
// The currencies a word or a sign can mean, every list starting with what is switched on.
function voiceCurrencyTable() {
  const words = {};
  const add = (word, code) => { (words[word] = words[word] || []).includes(code) || words[word].push(code); };
  Object.entries(VOICE_CURRENCY_WORDS).forEach(([w, codes]) => codes.forEach(c => add(w, c)));
  // the search words already hold the codes people say (eur, usd, thb). Other codes are not
  // added: "pen" or "try" are everyday words before they are currencies.
  Object.entries(typeof CURRENCY_WORDS === 'object' ? CURRENCY_WORDS : {}).forEach(([code, list]) => list.forEach(w => add(voiceFold(w), code)));
  return words;
}
function voicePickCurrency(codes) {
  const on = activeCurrencies();
  return { code: codes.find(c => on.includes(c)) || null, named: codes[0] };
}
function voiceSignCurrency(sign) {
  const on = activeCurrencies();
  const writes = (code) => {
    try {
      const part = new Intl.NumberFormat('en', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find(p => p.type === 'currency');
      return part && part.value === sign;
    } catch (e) { return false; }
  };
  const own = on.find(writes);
  return { code: own || (on.includes(VOICE_SIGNS[sign]) ? VOICE_SIGNS[sign] : null), named: VOICE_SIGNS[sign] };
}
// "1.200" and "1,200" are twelve hundred, "4,50" and "4.50" four and a half: a separator
// followed by exactly three digits groups thousands, one or two digits are the cents.
function voiceNumber(raw) {
  const s = raw.replace(/[  ]/g, '.');
  const m = s.match(/^(\d{1,3}(?:[.,]\d{3})+|\d+)(?:[.,](\d{1,2}))?$/);
  if (!m) return NaN;
  const whole = m[1].replace(/[.,]/g, '');
  return parseFloat(whole + (m[2] ? '.' + m[2] : ''));
}

// Spoken text to the fields of an expense. Everything is optional: a field is null when
// nothing was said for it, and the sheet keeps what it had.
//   amount   number or null
//   currency a switched on currency, or null to keep the one chosen
//   named    the currency said, when it is not switched on (the sheet warns)
//   category a category id or null
//   date     YYYY-MM-DD or null (null means the date the sheet shows, normally today)
//   payment  'card', 'cash' or null
//   note     what is left, with a capital, or ''
function parseSpoken(text) {
  let orig = String(text || '').normalize('NFC');
  let fold = voiceFold(orig);
  // takes a match out of both texts, so it is not read twice and never lands in the note
  const cut = (start, end) => {
    const blank = ' '.repeat(end - start);
    orig = orig.slice(0, start) + blank + orig.slice(end);
    fold = fold.slice(0, start) + blank + fold.slice(end);
  };
  const take = (re) => {
    const m = fold.match(re);
    if (m) cut(m.index, m.index + m[0].length);
    return m;
  };
  const out = { amount: null, currency: null, named: null, category: null, date: null, payment: null, paidBy: null, note: '' };

  /* who paid: a person's name (25 Nov). "Rice 30 Ben cash", "paid by Ben", "pagato da Ben",
     "Ben ha pagato" count. A name after "for", "with", "per", "con", "para"... is who it was
     for or with, never the payer ("Gift for Ana", "Cena con Ben"), and "Mum's" is not Mum (Rita) */
  const people = (typeof PEOPLE !== 'undefined' ? PEOPLE : []).filter(p => !p.orphan && p.label && voiceFold(p.label).trim().length >= 2);
  if (people.length > 1) {
    const cueBefore = /(?:paid\s+by|pagato\s+da|ha\s+pagato|pagato|pagado\s+por|pago)\s+$/;
    const cueAfter = /^\s+(?:paid|ha\s+pagato|pago)\b/;
    const notPayer = /\b(?:for|with|to|from|per|con|para|di|da|a|de|al|del|alla|sin|senza|without)\s+$/;
    const sorted = people.slice().sort((a, b) => b.label.length - a.label.length);
    search: for (const person of sorted) {
      const name = voiceEscape(voiceFold(person.label).trim());
      for (const m of fold.matchAll(new RegExp(`\\b${name}\\b`, 'g'))) {
        const before = fold.slice(0, m.index);
        const after = fold.slice(m.index + m[0].length);
        if (/^['’]s\b/.test(after)) continue;
        const cb = before.match(cueBefore);
        const ca = after.match(cueAfter);
        if (!cb && !ca && notPayer.test(before)) continue;
        cut(cb ? m.index - cb[0].length : m.index, m.index + m[0].length + (ca ? ca[0].length : 0));
        out.paidBy = person.id;
        break search;
      }
    }
  }

  /* the day */
  const today = askToday();
  const dayBack = (n) => askISO(askShift(today, -n));
  if (take(/\b(?:the\s+)?day\s+before\s+yesterday\b|\bl?['’]?\s?altro\s?ieri\b|\bantier\b|\bantes\s+de\s?ayer\b|\banteayer\b/)) out.date = dayBack(2);
  else if (take(/\byesterday\b|\bieri\b|\bayer\b/)) out.date = dayBack(1);
  else if (take(/\b(?:right\s+)?now\b|\btoday\b|\boggi\b|\badesso\b|\bhoy\b|\bahorita\b|\bahora\b/)) out.date = dayBack(0);
  if (!out.date) {
    const months = Object.keys(VOICE_MONTHS).join('|');
    let day = null, month = null, m;
    if ((m = take(new RegExp(`\\b(?:on\\s+|il\\s+|el\\s+)?(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+|de\\s+)?(${months})\\b`)))) { day = +m[1]; month = VOICE_MONTHS[m[2]]; }
    else if ((m = take(new RegExp(`\\b(?:on\\s+)?(${months})\\s+(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\b`)))) { day = +m[2]; month = VOICE_MONTHS[m[1]]; }
    if (day && month) {
      let year = today.getFullYear();
      const last = new Date(year, month, 0).getDate();
      if (day <= last) {
        // a day still to come this year was last year: nobody adds an expense in advance
        if (new Date(year, month - 1, day, 12) > today) year -= 1;
        if (day <= new Date(year, month, 0).getDate()) out.date = isoFromParts(year, month, day);
      }
    }
  }

  /* how it was paid */
  if (take(/\b(?:(?:in|en|with|by|con)\s+)?(?:cash|contanti|efectivo)\b/)) out.payment = 'cash';
  else if (take(/\b(?:(?:by|with|con|in)\s+)?(?:(?:credit|debit)\s+)?(?:card|carta|tarjeta|bancomat)\b/)) out.payment = 'card';

  /* the amount and its currency */
  const table = voiceCurrencyTable();
  const words = Object.keys(table).sort((a, b) => b.length - a.length).map(voiceEscape).join('|');
  const signs = Object.keys(VOICE_SIGNS).sort((a, b) => b.length - a.length).map(s => voiceEscape(s.toLowerCase())).join('|');
  const num = '(\\d{1,3}(?:[.,\\u00a0\\u202f]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';
  const big = '(?:\\s*(k|thousand|mila|mille|mil|million|millions|milione|milioni|millon|millones)\\b)?';
  // cents after the currency need the word ("10 euros and 50 cents"), or exactly two digits
  // that end the sentence ("3 euro e 50"): "10 euros and 2 beers" stays 10 (Rita, 24 Nov)
  const cents = '(?:\\s*(?:and|e|y|con)\\s+(?:(\\d{1,2})\\s*(?:cents?|centesimi|centavos|centimos)\\b|(\\d{2})\\s*(?=[.!?]?\\s*$)))?';
  const unitAfter = `(?:\\s*(?:(${signs})|\\b(${words})\\b))`;
  const signBefore = `(?:(${signs})\\s*)`;
  // with a currency: "€4,50", "4,50 €", "120 pesos", "3 euro e 50", "50 mila dong"
  const withUnit = new RegExp(`${signBefore}${num}${big}|${num}${big}${unitAfter}${cents}`);
  const scale = (word) => !word ? 1 : /^(k|thousand|mila|mille|mil)$/.test(word) ? 1000 : 1e6;
  const said = (codes) => { if (!codes) return; const pick = codes.sign ? voiceSignCurrency(codes.sign) : voicePickCurrency(codes); out.currency = pick.code; if (!pick.code) out.named = pick.named; };
  let m = take(withUnit);
  if (m) {
    if (m[1] !== undefined) {
      out.amount = voiceNumber(m[2]) * scale(m[3]);
      said({ sign: Object.keys(VOICE_SIGNS).find(s => s.toLowerCase() === m[1]) });
    } else {
      out.amount = voiceNumber(m[4]) * scale(m[5]);
      if (m[6]) said({ sign: Object.keys(VOICE_SIGNS).find(s => s.toLowerCase() === m[6]) });
      else said(table[m[7]]);
      // "3 euro e 50": the cents come after the currency
      const c = m[8] || m[9];
      if (c && Number.isInteger(out.amount)) out.amount += parseInt(c, 10) / 100;
    }
  } else if ((m = take(new RegExp(`\\b(\\d{1,2})\\s*(?:cents?|centesimi|centavos|centimos)\\b`)))) {
    out.amount = parseInt(m[1], 10) / 100;
  } else {
    // numbers with no currency: one with cents is the price, else the biggest
    // ("2 pizzas 15", "pizza 15 for 2", "3 coffees 4,50")
    const all = [...fold.matchAll(new RegExp(`(?:^|[^\\d.,])${num}${big}(?![\\d])`, 'g'))]
      .map(x => ({ x, value: voiceNumber(x[1]) * scale(x[2]), cents: /[.,]\d{1,2}$/.test(x[1]) }))
      .filter(c => c.value > 0);
    const best = all.find(c => c.cents) || all.sort((a, b) => b.value - a.value)[0];
    if (best) {
      out.amount = best.value;
      cut(best.x.index + best.x[0].indexOf(best.x[1]), best.x.index + best.x[0].length);
    }
  }
  if (out.amount !== null && !(out.amount > 0 && isFinite(out.amount))) out.amount = null;
  if (out.amount !== null) out.amount = Math.round(out.amount * 100) / 100;
  // a currency named with no number ("in dollars") still counts
  if (!out.currency && !out.named) {
    const named = fold.match(new RegExp(`\\b(${words})\\b`));
    if (named) { said(table[named[1]]); cut(named.index, named.index + named[0].length); }
  }

  /* what is left is the note */
  let note = orig.replace(/\s+/g, ' ').trim();
  const lead = voiceFold(note).match(VOICE_LEAD);
  if (lead) note = note.slice(lead[0].length);
  const parts = note.split(' ').filter(Boolean);
  while (parts.length && VOICE_EDGE_WORDS.has(voiceFold(parts[0]).replace(/[.,!?¿¡]/g, ''))) parts.shift();
  while (parts.length && VOICE_EDGE_WORDS.has(voiceFold(parts[parts.length - 1]).replace(/[.,!?¿¡]/g, ''))) parts.pop();
  note = parts.join(' ').replace(/[\s.,;:!?¿¡]+$/, '').replace(/^[\s.,;:!?¿¡]+/, '');
  out.note = note ? note.charAt(0).toLocaleUpperCase() + note.slice(1) : '';

  /* the category, from the note: an own name first, then the known words */
  const said2 = voiceFold(out.note);
  // a word counts in the plural too: "coffees", "taxis", "cafes"
  const has = (w) => new RegExp(`\\b${voiceEscape(voiceFold(w))}(?:s|es)?\\b`).test(said2);
  const open = CATEGORIES.filter(c => !c.orphan);
  const own = open.find(c => c.custom && !VOICE_CATEGORY_WORDS[c.id] && c.id !== 'extra' && c.label && has(c.label));
  // Casa: each category's own keywords (the words the quick line knew) count with the lists above
  const known = open.find(c => (VOICE_CATEGORY_WORDS[c.id] || []).concat(c.keywords || []).some(has) || (VOICE_CATEGORY_WORDS[c.id] && has(c.label)));
  // the person's own habit beats the word list: "Rice" saved last time in Groceries goes there again
  const habit = voiceHabitCategory(out.note, open);
  const food = VOICE_FOOD_ITEMS.some(has) ? open.find(c => c.id === 'grocery') : null;
  out.category = (own || habit || known || food || {}).id || null;
  return out;
}
// The category of the latest saved expense with the same note, among the categories on now.
function voiceHabitCategory(note, open) {
  const key = voiceFold(note || '').trim();
  if (!key || typeof DATA === 'undefined' || !Array.isArray(DATA.expenses)) return null;
  let best = null;
  for (const e of DATA.expenses) {
    if (!e || typeof e.note !== 'string' || voiceFold(e.note).trim() !== key) continue;
    if (!open.some(c => c.id === e.category)) continue;
    if (!best || String(e.date) > String(best.date)) best = e;
  }
  return best ? open.find(c => c.id === best.category) : null;
}

/* ---------- the microphone ---------- */

let voiceRec = null;
let voiceListening = false;
let voiceHeard = '';
let voiceFinished = true;
let voiceTimer = null;
// the category the voice chose last, so a second try may change it but a tap is kept
let voiceCategory = null;
// the sheet before the mic was tapped, and the short silence after which listening stops
let voiceBase = null;
let voiceSilence = null;
const VOICE_SILENCE_MS = 1500;

// The dictation language of this phone, kept from the quick line: Italian on Debora's phone,
// English on Victor's, unless the old IT and EN pill changed it.
function voiceLang() {
  return (typeof DATA !== 'undefined' && DATA.voiceLang) || (typeof DATA !== 'undefined' && DATA.identity === 'victor' ? 'en-US' : 'it-IT');
}
function voiceEngine() {
  return typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition || null) : null;
}
function setupVoice() {
  const btn = document.getElementById('btn-voice');
  if (!btn || !btn.addEventListener) return;
  if (!voiceEngine()) { btn.classList.add('hidden'); return; }
  btn.classList.remove('hidden');
  btn.addEventListener('click', () => (voiceListening ? stopVoice() : startVoice()));
}
function voiceLine(text, listening) {
  const el = document.getElementById('voice-line');
  el.classList.toggle('hidden', !text);
  el.classList.toggle('on', !!listening);
  // once used, the line keeps its room until the sheet closes, so the header stays put
  el.classList.toggle('keep', !!text);
  el.textContent = text || '';
}
function setVoiceListening(on) {
  voiceListening = on;
  const btn = document.getElementById('btn-voice');
  btn.classList.toggle('listening', on);
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
}
function startVoice() {
  const Engine = voiceEngine();
  if (!Engine) return;
  dropKeyboard();
  // a new listener for every try: an old one on an iPhone may not start a second time
  const rec = new Engine();
  rec.lang = voiceLang();
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  voiceRec = rec;
  voiceHeard = '';
  voiceFinished = false;
  // the sheet as it was before the mic, so each new hearing fills from the same start
  voiceBase = voiceSnapshot();
  rec.onresult = (ev) => {
    // a hearing after listening ended never touches the sheet again: the person may have
    // corrected a field by then (Rita, 25 Nov)
    if (rec !== voiceRec || voiceFinished) return;
    let text = '';
    for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
    voiceHeard = text.trim();
    // the sheet fills while the person speaks, like the family app (owner, 25 Nov): an
    // iPhone keeps listening and does not say it is done, so waiting for the end felt broken
    if (voiceHeard) applyVoice(voiceHeard, true);
    if (ev.results[ev.results.length - 1].isFinal) { finishVoice(); return; }
    // and it stops by itself after a short silence
    clearTimeout(voiceSilence);
    voiceSilence = setTimeout(stopVoice, VOICE_SILENCE_MS);
  };
  rec.onerror = (ev) => { if (rec === voiceRec) voiceFailed(ev.error); };
  rec.onend = () => { if (rec === voiceRec) finishVoice(); };
  try { rec.start(); } catch (e) { voiceFailed('start'); return; }
  setVoiceListening(true);
  voiceLine(voiceLang() === 'it-IT' ? 'Ti ascolto. Di’ cosa hai pagato, per esempio “Caffè 4,50 ieri”.' : 'Listening. Say what you paid, for example “Coffee 4.50 yesterday”.', true);
  // a phone that never says it stopped still ends after 15 seconds
  clearTimeout(voiceTimer);
  voiceTimer = setTimeout(stopVoice, 15000);
}
// A tap while listening: the phone sends what it heard, then ends. A phone that stays
// silent is ended here after two seconds.
function stopVoice() {
  if (!voiceRec || voiceFinished) return;
  const rec = voiceRec;
  try { rec.stop(); } catch (e) { /* already stopped */ }
  clearTimeout(voiceTimer);
  clearTimeout(voiceSilence);
  voiceTimer = setTimeout(() => { if (rec === voiceRec) finishVoice(); }, 2000);
}
function finishVoice() {
  if (voiceFinished) return;
  voiceFinished = true;
  clearTimeout(voiceTimer);
  clearTimeout(voiceSilence);
  setVoiceListening(false);
  try { voiceRec.abort(); } catch (e) { /* already ended */ }
  if (voiceHeard) applyVoice(voiceHeard);
  else voiceLine('');
  voiceBase = null;
}
// The sheet closes or saves while listening: everything stops and nothing is filled.
function cancelVoice() {
  voiceFinished = true;
  clearTimeout(voiceTimer);
  clearTimeout(voiceSilence);
  voiceBase = null;
  if (voiceRec) { try { voiceRec.abort(); } catch (e) { /* already ended */ } }
  voiceRec = null;
  voiceHeard = '';
  voiceCategory = null;
  setVoiceListening(false);
  voiceLine('');
}
function voiceFailed(error) {
  // an error after the end (Android sends "aborted" after our own abort) changes nothing,
  // so the sheet is never filled twice over an edit made in between (Rita, 24 Nov)
  if (voiceFinished) return;
  const heard = voiceHeard;
  voiceFinished = true;
  clearTimeout(voiceTimer);
  clearTimeout(voiceSilence);
  setVoiceListening(false);
  try { voiceRec.abort(); } catch (e) { /* already ended */ }
  // aborted is our own stop; whatever was heard before still counts
  if (error === 'aborted') { if (heard) applyVoice(heard); else voiceLine(''); return; }
  voiceLine('');
  const say = {
    'not-allowed': 'Allow the microphone for this app in your phone settings.',
    'no-speech': 'No voice heard. Tap the microphone and try again.',
    'audio-capture': 'No microphone found. Type the expense instead.',
    network: 'Voice needs internet. Type the expense instead.',
  }[error] || 'Voice did not work. Type the expense instead.';
  showToast(say, 4000);
}
// The fields of the sheet as they are now, and back again.
function voiceSnapshot() {
  return {
    amount: document.getElementById('quick-amount').value,
    note: document.getElementById('quick-note').value,
    date: document.getElementById('quick-date').value,
    currency: getActiveToggle('quick-currency'),
    payment: getActiveToggle('quick-payment'),
    paidBy: getActiveToggle('quick-paidby'),
    category: getSelectedChip('quick-category-chips'),
  };
}
function voiceRestore(s) {
  document.getElementById('quick-amount').value = s.amount;
  document.getElementById('quick-note').value = s.note;
  document.getElementById('quick-date').value = s.date;
  renderDateNote();
  if (s.currency) setActiveToggle('quick-currency', s.currency);
  if (s.payment) setActiveToggle('quick-payment', s.payment);
  if (s.paidBy) setActiveToggle('quick-paidby', s.paidBy);
}
// Fills the sheet with what was understood. Only what was said is changed. `live` is a
// hearing while the person still speaks: the sheet starts again from how it was before the
// mic, so a word the phone corrects never leaves a wrong field behind, and no message shows.
function applyVoice(text, live = false) {
  const p = parseSpoken(text);
  voiceLine(`“${text}”`, live);
  if (voiceBase) voiceRestore(voiceBase);
  // "4.50" stays 4.50 in the field, never 4.5 (Nora and Uma)
  if (p.amount !== null) document.getElementById('quick-amount').value = Number.isInteger(p.amount) ? String(p.amount) : p.amount.toFixed(2);
  if (p.currency) setActiveToggle('quick-currency', p.currency);
  updateConversion('quick');
  if (p.note) document.getElementById('quick-note').value = p.note;
  if (p.date) { document.getElementById('quick-date').value = p.date; renderDateNote(); }
  if (p.payment) setActiveToggle('quick-payment', p.payment);
  if (p.paidBy) setActiveToggle('quick-paidby', p.paidBy);
  // a category tapped by the person is kept; one the voice chose may change with the words
  const chosen = getSelectedChip('quick-category-chips');
  const base = voiceBase ? voiceBase.category : null;
  if (!chosen || chosen === voiceCategory) {
    const want = p.category || base;
    if (want !== chosen) renderCategoryChips('quick-category-chips', want);
    voiceCategory = p.category;
  }
  if (live) return;
  if (p.named) showToast(`${p.named} is not one of your currencies. Check the amount and the currency.`, 4000);
  else if (p.amount === null) showToast('No amount heard. Type it in.');
}
