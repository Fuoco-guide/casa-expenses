const STORAGE_KEY = 'casa-expenses-v1';

// Ring colours on the dark azure background. Over budget is a soft red, always with the words
// (Debora chose Pluty's red for Casa on 27 October 2026, after a colour blind comparison in Pluty).
const COLORS = {
  track: 'rgba(255,255,255,0.14)',
  spent: '#5CC8FF',
  over: '#FF6B5E',
};
const OVER_BADGE = '<span class="over-badge">Over budget</span>';
// Where the budgets saved before budgets belonged to a month are kept: before every real month.
const BUDGET_START = '0000-00';

const DEFAULT_THB_PER_EUR = 38;
// Every expense is frozen, when it is saved, in the main currency of that day. That
// currency is kept on the expense as its "base". The main currency starts as EUR and can
// be changed in Settings: nothing stored is rewritten then, an older value is shown in
// the new main currency through one fixed rate kept in the settings (see mainValue).
// Up to three other currencies can be switched on next to the main one.
const FIRST_MAIN_CURRENCY = 'EUR';
function mainCurrency() {
  const code = DATA.settings && DATA.settings.main;
  return typeof code === 'string' && /^[A-Z]{3}$/.test(code) ? code : FIRST_MAIN_CURRENCY;
}
const MAX_TRAVEL_CURRENCIES = 3;
const MAX_CATEGORIES = 9;
const MAX_PEOPLE = 4;
// Daily rates for every currency in use today, free and open, from ExchangeRate-API
// (open.er-api.com, switched from Frankfurter on 27 October 2026, as in Pluty). Its terms
// ask for the line "Rates By Exchange Rate API" near the rates, which Settings and Convert show.
const RATE_BASE = 'https://open.er-api.com/v6/latest';
// The currencies that service offers, so a currency that no longer exists is never shown.
const AUTO_RATE_CODES = ['AED', 'AFN', 'ALL', 'AMD', 'ANG', 'AOA', 'ARS', 'AUD', 'AWG', 'AZN', 'BAM', 'BBD', 'BDT', 'BGN', 'BHD', 'BIF', 'BMD', 'BND', 'BOB', 'BRL', 'BSD', 'BTN', 'BWP', 'BYN', 'BZD', 'CAD', 'CDF', 'CHF', 'CLF', 'CLP', 'CNH', 'CNY', 'COP', 'CRC', 'CUP', 'CVE', 'CZK', 'DJF', 'DKK', 'DOP', 'DZD', 'EGP', 'ERN', 'ETB', 'EUR', 'FJD', 'FKP', 'FOK', 'GBP', 'GEL', 'GGP', 'GHS', 'GIP', 'GMD', 'GNF', 'GTQ', 'GYD', 'HKD', 'HNL', 'HRK', 'HTG', 'HUF', 'IDR', 'ILS', 'IMP', 'INR', 'IQD', 'IRR', 'ISK', 'JEP', 'JMD', 'JOD', 'JPY', 'KES', 'KGS', 'KHR', 'KID', 'KMF', 'KRW', 'KWD', 'KYD', 'KZT', 'LAK', 'LBP', 'LKR', 'LRD', 'LSL', 'LYD', 'MAD', 'MDL', 'MGA', 'MKD', 'MMK', 'MNT', 'MOP', 'MRU', 'MUR', 'MVR', 'MWK', 'MXN', 'MYR', 'MZN', 'NAD', 'NGN', 'NIO', 'NOK', 'NPR', 'NZD', 'OMR', 'PAB', 'PEN', 'PGK', 'PHP', 'PKR', 'PLN', 'PYG', 'QAR', 'RON', 'RSD', 'RUB', 'RWF', 'SAR', 'SBD', 'SCR', 'SDG', 'SEK', 'SGD', 'SHP', 'SLE', 'SLL', 'SOS', 'SRD', 'SSP', 'STN', 'SYP', 'SZL', 'THB', 'TJS', 'TMT', 'TND', 'TOP', 'TRY', 'TTD', 'TVD', 'TWD', 'TZS', 'UAH', 'UGX', 'USD', 'UYU', 'UZS', 'VES', 'VND', 'VUV', 'WST', 'XAF', 'XCD', 'XCG', 'XDR', 'XOF', 'XPF', 'YER', 'ZAR', 'ZMW', 'ZWG', 'ZWL'];
// The words and the sign people type or say for a currency. A currency not listed here is
// recognised by its three letter code.
const CURRENCY_WORDS = {
  EUR: ['euros', 'euro', 'eur'], THB: ['baht', 'bath', 'thb'], USD: ['dollars', 'dollar', 'usd'], GBP: ['pounds', 'pound', 'gbp'],
  JPY: ['yen', 'jpy'], CHF: ['francs', 'franc', 'chf'], VND: ['dong', 'vnd'], IDR: ['rupiah', 'idr'], INR: ['rupees', 'rupee', 'inr'],
  MXN: ['pesos', 'peso', 'mxn'], AUD: ['aud'], CAD: ['cad'],
};

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDR3dWG8SpGTKoNx2BhE6JFCOyLzSv5n88',
  authDomain: 'casa-expenses.firebaseapp.com',
  projectId: 'casa-expenses',
  storageBucket: 'casa-expenses.firebasestorage.app',
  messagingSenderId: '502413795264',
  appId: '1:502413795264:web:3875ac10aa0140f7a2f225',
};
const FIREBASE_READY = !FIREBASE_CONFIG.apiKey.startsWith('PASTE_');

const DEFAULT_PEOPLE = [
  { id: 'debora', label: 'Debora' },
  { id: 'victor', label: 'Victor' },
];
// The people who can be chosen under "Paid by". Names can be changed and people added in
// Settings. applySettings() in settings.js rebuilds this list.
let PEOPLE = DEFAULT_PEOPLE.map(p => ({ ...p }));

// The categories the app starts with. Settings can rename, recolour, remove and add shared
// ones. The personal category is fixed. applySettings() builds ALL_CATEGORIES from these.
const DEFAULT_CATEGORIES = [
  { id: 'bills', label: 'Bills', icon: 'M3 11l9-7 9 7M5 10v9h14v-9M9 19v-5h6v5',
    keywords: ['rent','affitto','bill','bills','bolletta','bollette','insurance','assicurazione','electricity','elettricita','gas','water','acqua','wifi','internet','utility','utilities','mortgage'] },
  { id: 'transportation', label: 'Transportation', icon: 'M4 16l1.2-4.8A2 2 0 017.1 9.7h9.8a2 2 0 011.9 1.5L20 16M3 16h18v3a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H6v1a1 1 0 01-1 1H4a1 1 0 01-1-1v-3z',
    keywords: ['gasoline','benzina','fuel','train','treno','grab','uber','taxi','bus','flight','volo','metro','parking','parcheggio','toll'] },
  { id: 'grocery', label: 'Grocery', icon: 'M4 9h16l-1.6 9.4a2 2 0 01-2 1.6H7.6a2 2 0 01-2-1.6L4 9zM8 9V7a4 4 0 018 0v2',
    keywords: ['grocery','groceries','spesa','supermercato','supermarket','cleaning','detergente','food','cibo','market'] },
  { id: 'dining', label: 'Dining Out / Leisure', icon: 'M5 4h11v6a5.5 5.5 0 01-11 0V4zM16 7h2a2 2 0 010 4h-2M3 21h14',
    keywords: ['dinner','cena','wine','vino','aperitivo','gelato','cinema','museum','museo','restaurant','ristorante','coffee','caffe','bar','pranzo','lunch'] },
  { id: 'debora', label: 'Debora', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
    keywords: ['clothes','vestiti','shopping','personal','scarpe','shoes'] },
  { id: 'extra', label: 'Other', icon: 'M3 9h18v4H3zM5 9V7a2 2 0 012-2h2M19 9V7a2 2 0 00-2-2h-2M12 5v16M5 13v6a1 1 0 001 1h12a1 1 0 001-1v-6',
    keywords: ['gift','regalo','extra','other','present'] },
];

// The picture of each category: Font Awesome Free 6 solid icons (v45, chosen for Pluty on 3 December 2026,
// ported to Casa in batch C), kept here so they work offline. `tone` is the one colour a category
// owns. `solid` is drawn in white on a round mark of that colour, the same on Home, in the
// lists, in Stats and in the Add sheet. Each icon has its own box (`box`), never one size.
// The comment below is the credit the icon licence asks for: it must stay in the code.
/*! Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2024 Fonticons, Inc. */
const CATEGORY_ART = {
  bills: { tone: '#3B6BFF',
    solid: '<path d="M575.8 255.5c0 18-15 32.1-32 32.1l-32 0 .7 160.2c0 2.7-.2 5.4-.5 8.1l0 16.2c0 22.1-17.9 40-40 40l-16 0c-1.1 0-2.2 0-3.3-.1c-1.4 .1-2.8 .1-4.2 .1L416 512l-24 0c-22.1 0-40-17.9-40-40l0-24 0-64c0-17.7-14.3-32-32-32l-64 0c-17.7 0-32 14.3-32 32l0 64 0 24c0 22.1-17.9 40-40 40l-24 0-31.9 0c-1.5 0-3-.1-4.5-.2c-1.2 .1-2.4 .2-3.6 .2l-16 0c-22.1 0-40-17.9-40-40l0-112c0-.9 0-1.9 .1-2.8l0-69.7-32 0c-18 0-32-14-32-32.1c0-9 3-17 10-24L266.4 8c7-7 15-8 22-8s15 2 21 7L564.8 231.5c8 7 12 15 11 24z"/>', box: '0 0 576 512' },
  transportation: { tone: '#12A37F',
    solid: '<path d="M280 32c-13.3 0-24 10.7-24 24s10.7 24 24 24l57.7 0 16.4 30.3L256 192l-45.3-45.3c-12-12-28.3-18.7-45.3-18.7L64 128c-17.7 0-32 14.3-32 32l0 32 96 0c88.4 0 160 71.6 160 160c0 11-1.1 21.7-3.2 32l70.4 0c-2.1-10.3-3.2-21-3.2-32c0-52.2 25-98.6 63.7-127.8l15.4 28.6C402.4 276.3 384 312 384 352c0 70.7 57.3 128 128 128s128-57.3 128-128s-57.3-128-128-128c-13.5 0-26.5 2.1-38.7 6L418.2 128l61.8 0c17.7 0 32-14.3 32-32l0-32c0-17.7-14.3-32-32-32l-20.4 0c-7.5 0-14.7 2.6-20.5 7.4L391.7 78.9l-14-26c-7-12.9-20.5-21-35.2-21L280 32zM462.7 311.2l28.2 52.2c6.3 11.7 20.9 16 32.5 9.7s16-20.9 9.7-32.5l-28.2-52.2c2.3-.3 4.7-.4 7.1-.4c35.3 0 64 28.7 64 64s-28.7 64-64 64s-64-28.7-64-64c0-15.5 5.5-29.7 14.7-40.8zM187.3 376c-9.5 23.5-32.5 40-59.3 40c-35.3 0-64-28.7-64-64s28.7-64 64-64c26.9 0 49.9 16.5 59.3 40l66.4 0C242.5 268.8 190.5 224 128 224C57.3 224 0 281.3 0 352s57.3 128 128 128c62.5 0 114.5-44.8 125.8-104l-66.4 0zM128 384a32 32 0 1 0 0-64 32 32 0 1 0 0 64z"/>', box: '0 0 640 512' },
  grocery: { tone: '#E08A1A',
    solid: '<path d="M0 24C0 10.7 10.7 0 24 0L69.5 0c22 0 41.5 12.8 50.6 32l411 0c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3l-288.5 0 5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5L488 336c13.3 0 24 10.7 24 24s-10.7 24-24 24l-288.3 0c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5L24 48C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/>', box: '0 0 576 512' },
  dining: { tone: '#E0527F',
    solid: '<path d="M416 0C400 0 288 32 288 176l0 112c0 35.3 28.7 64 64 64l32 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-128 0-112 0-208c0-17.7-14.3-32-32-32zM64 16C64 7.8 57.9 1 49.7 .1S34.2 4.6 32.4 12.5L2.1 148.8C.7 155.1 0 161.5 0 167.9c0 45.9 35.1 83.6 80 87.7L80 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-224.4c44.9-4.1 80-41.8 80-87.7c0-6.4-.7-12.8-2.1-19.1L191.6 12.5c-1.8-8-9.3-13.3-17.4-12.4S160 7.8 160 16l0 134.2c0 5.4-4.4 9.8-9.8 9.8c-5.1 0-9.3-3.9-9.8-9L127.9 14.6C127.2 6.3 120.3 0 112 0s-15.2 6.3-15.9 14.6L83.7 151c-.5 5.1-4.7 9-9.8 9c-5.4 0-9.8-4.4-9.8-9.8L64 16zm48.3 152l-.3 0-.3 0 .3-.7 .3 .7z"/>', box: '0 0 448 512' },
  debora: { tone: '#8B6BF0',
    solid: '<path d="M144 144l0 48 160 0 0-48c0-44.2-35.8-80-80-80s-80 35.8-80 80zM80 192l0-48C80 64.5 144.5 0 224 0s144 64.5 144 144l0 48 16 0c35.3 0 64 28.7 64 64l0 192c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 256c0-35.3 28.7-64 64-64l16 0z"/>', box: '0 0 448 512' },
  extra: { tone: '#16A0CC',
    solid: '<path d="M190.5 68.8L225.3 128l-1.3 0-72 0c-22.1 0-40-17.9-40-40s17.9-40 40-40l2.2 0c14.9 0 28.8 7.9 36.3 20.8zM64 88c0 14.4 3.5 28 9.6 40L32 128c-17.7 0-32 14.3-32 32l0 64c0 17.7 14.3 32 32 32l448 0c17.7 0 32-14.3 32-32l0-64c0-17.7-14.3-32-32-32l-41.6 0c6.1-12 9.6-25.6 9.6-40c0-48.6-39.4-88-88-88l-2.2 0c-31.9 0-61.5 16.9-77.7 44.4L256 85.5l-24.1-41C215.7 16.9 186.1 0 154.2 0L152 0C103.4 0 64 39.4 64 88zm336 0c0 22.1-17.9 40-40 40l-72 0-1.3 0 34.8-59.2C329.1 55.9 342.9 48 357.8 48l2.2 0c22.1 0 40 17.9 40 40zM32 288l0 176c0 26.5 21.5 48 48 48l144 0 0-224L32 288zM288 512l144 0c26.5 0 48-21.5 48-48l0-176-192 0 0 224z"/>', box: '0 0 512 512' },
};

const PAY_ICONS = {
  card: 'M3 7h18v10H3zM3 11h18M6 15h4',
  cash: 'M3 8h18v8H3zM12 10a2 2 0 100 4 2 2 0 000-4z',
};

// Every category has a kind (batch B, 18 December 2026):
//   house  shared between the phones and counted in every house figure
//   apart  shared between the phones, never counted in a house figure (Victor's own spending)
//   mine   on this phone only and never sent, like the personal category. An id that starts
//          with "own_" is one, and the personal category "debora" is one
// Shared means synced: an Apart category travels to Firestore like a house one.
const OWN_PREFIX = 'own_';
function isSharedCategory(catId) {
  return catId !== 'debora' && !(typeof catId === 'string' && catId.startsWith(OWN_PREFIX));
}
// The ids of the Apart categories, rebuilt by applySettings() from DATA.apart.
let APART_IDS = new Set();
function isApartCategory(catId) {
  return isSharedCategory(catId) && APART_IDS.has(catId);
}
// Counted in the house total, the house budget, Who paid, Stats and the Expenses list.
function isHouseCategory(catId) {
  return isSharedCategory(catId) && !APART_IDS.has(catId);
}
function categoryKind(catId) {
  return !isSharedCategory(catId) ? 'mine' : APART_IDS.has(catId) ? 'apart' : 'house';
}
// The personal category belongs to one phone. Every other person's phone leaves it out.
// A category made as Only mine exists only on the phone that made it, so it needs no filter.
function categoriesForIdentity(identity) {
  return identity && identity !== 'debora' ? ALL_CATEGORIES.filter(c => c.id !== 'debora') : ALL_CATEGORIES;
}

let ALL_CATEGORIES = DEFAULT_CATEGORIES.slice();
let DATA = loadData();
let CATEGORIES = categoriesForIdentity(DATA.identity);
// the round currency button starts on the main currency at every open, never on euro by chance
const state = { view: 'dashboard', category: null, profileFrom: 'dashboard', editingId: null, displayCurrency: mainCurrency(), todayOpen: false, expPay: 'all', expWho: 'all', expFiltersOpen: false, statsPeriod: 'month', statsOffset: 0, statsRange: null, statsPicked: false, statsSel: null };
applySettings();

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { expenses: [], budgetMonths: {}, personalBudgetMonths: {}, exchangeRate: null, lastCurrency: 'EUR', identity: null, loans: [], voiceLang: null, moments: [], dismissedRuns: [] };
    const parsed = JSON.parse(raw);
    const expenses = (parsed.expenses || []).map(e => ({
      ...e,
      currency: e.currency || 'EUR',
      amountEUR: e.amountEUR != null ? e.amountEUR : e.amount,
      paidBy: e.paidBy || parsed.identity || 'debora',
    }));
    return {
      expenses,
      // the house budgets and the personal one are kept apart: only the first list is shared
      budgetMonths: shapeBudgetMonths(parsed.budgetMonths, parsed.budgets, parsed.budgetBase, isSharedCategory),
      personalBudgetMonths: shapeBudgetMonths(parsed.personalBudgetMonths, parsed.budgets, parsed.personalBudgetBase, (id) => !isSharedCategory(id)),
      exchangeRate: parsed.exchangeRate || null,
      lastCurrency: parsed.lastCurrency || 'EUR',
      identity: parsed.identity || null,
      loans: parsed.loans || [],
      voiceLang: parsed.voiceLang || null,
      moments: parsed.moments || [],
      dismissedRuns: parsed.dismissedRuns || [],
      lastBackupAt: parsed.lastBackupAt || null,
      settingsSentAt: parsed.settingsSentAt || null,
      settings: parsed.settings || null,
      // which shared categories are Apart, and when that was last changed (batch B)
      apart: parsed.apart || null,
      apartSentAt: parsed.apartSentAt || null,
      // the categories made as Only mine on this phone. They are never sent anywhere
      ownCategories: Array.isArray(parsed.ownCategories) ? parsed.ownCategories : [],
      rates: parsed.rates || null,
      ratesBase: parsed.ratesBase || null,
      allRates: shapeAllRates(parsed.allRates),
      // budgets saved with no connection, still to be sent to the shared house data
      budgetsUnsent: parsed.budgetsUnsent === true,
    };
  } catch (e) {
    return { expenses: [], budgetMonths: {}, personalBudgetMonths: {}, exchangeRate: null, lastCurrency: 'EUR', identity: null, loans: [], voiceLang: null, moments: [], dismissedRuns: [] };
  }
}
// Budgets belong to a month (v39, 2 December 2026, from Pluty v41). One entry per month that
// was saved: { base, amounts, only }. Whatever is read, from this phone or from the shared
// house data, is cut down to that shape. Figures saved by an older version were one set for
// every month: they become the set every month starts from, so no figure on screen changes.
// `keep` says which categories belong in this list: the house ones or the personal one.
function shapeBudgetMonths(raw, oldAmounts, oldBase, keep) {
  const code = (v) => (typeof v === 'string' && /^[A-Z]{3}$/.test(v) ? v : FIRST_MAIN_CURRENCY);
  const amountsOf = (src) => {
    const amounts = {};
    if (src && typeof src === 'object') {
      Object.keys(src).forEach(id => {
        const value = Number(src[id]);
        if (id.charAt(0) !== '_' && keep(id) && value > 0 && isFinite(value)) amounts[id] = value;
      });
    }
    return amounts;
  };
  const months = {};
  if (raw && typeof raw === 'object') {
    Object.keys(raw).forEach(key => {
      const entry = raw[key];
      if (!/^\d{4}-\d{2}$/.test(key) || !entry || typeof entry !== 'object') return;
      months[key] = { base: code(entry.base), amounts: amountsOf(entry.amounts) };
      if (entry.only === true && key !== BUDGET_START) months[key].only = true;
    });
  } else {
    const old = amountsOf(oldAmounts);
    if (Object.keys(old).length) months[BUDGET_START] = { base: code(oldBase), amounts: old };
  }
  return months;
}
// The whole table of the last rate download, kept on this phone for Convert so it works with
// no signal: how many units of each currency one unit of `base` buys, and when it was fetched.
// It is never sent to the shared house data.
function shapeAllRates(t) {
  const code = (v) => (typeof v === 'string' && /^[A-Z]{3}$/.test(v) ? v : null);
  if (!t || typeof t !== 'object' || !code(t.base) || typeof t.at !== 'string' || !t.rates || typeof t.rates !== 'object') return null;
  const rates = {};
  Object.keys(t.rates).forEach(c => { const r = Number(t.rates[c]); if (code(c) && r > 0 && isFinite(r)) rates[c] = r; });
  return Object.keys(rates).length ? { base: t.base, at: t.at, rates } : null;
}
function saveData() {
  // the budgets of this month are also written the way versions before v39 read them, so a
  // phone that is ever put back on an older version still finds its budgets
  const old = plainBudgets();
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...DATA, budgets: { ...old.amounts, ...old.personal }, budgetBase: old.base, personalBudgetBase: old.personalBase }));
}

function currentMonthKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}
// The month as shown in the home top bar: the name alone in the year we are in,
// a short name with the year otherwise, so the bar keeps room for 44 point buttons.
function monthLabelShort(key) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  if (y === new Date().getFullYear()) return d.toLocaleDateString('en-GB', { month: 'long' });
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}
function shiftMonth(key, delta) {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function formatDateShort(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
// An amount in the main currency, the one every total, budget and report is counted in.
function mainMoney(n) {
  return formatMoney(n, mainCurrency());
}
// One number style for both currencies: comma decimals and the sign after the figure,
// so "420,00 ฿" sits under or beside "11,15 €" and the two are easy to compare.
function baht(n) {
  try {
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'THB', currencyDisplay: 'narrowSymbol' }).format(n || 0);
  } catch (e) {
    // a browser too old for the narrow sign: same figure, sign added by hand
    return new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0) + '\u00a0฿';
  }
}
function formatMoney(amount, currency) {
  const code = currency || mainCurrency();
  if (code === 'THB') return baht(amount);
  try {
    // two currencies in use that share a sign, such as two kinds of dollar, show their code
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: code, currencyDisplay: signClash(code) ? 'code' : 'narrowSymbol' }).format(amount || 0);
  } catch (e) {
    return new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount || 0) + '\u00a0' + code;
  }
}
// "€", "฿", "$": the short sign of a currency, or its code when it has none.
const SIGN_OF = {};
function currencySign(code) {
  if (SIGN_OF[code]) return SIGN_OF[code];
  let sign = code;
  try {
    const part = new Intl.NumberFormat('it-IT', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find(p => p.type === 'currency');
    if (part) sign = part.value;
  } catch (e) {}
  SIGN_OF[code] = sign;
  return sign;
}
function signClash(code) {
  // one currency owns each sign: the main currency owns its own, otherwise the best known
  // one does ("$" the US dollar, "¥" the yen). Every other currency shows its code, so a
  // Mexican peso is never read as dollars (from Pluty, 27 October 2026).
  const sign = currencySign(code);
  const main = mainCurrency();
  const owner = currencySign(main) === sign ? main : SIGN_OWNER[sign];
  if (owner) return owner !== code;
  return signIsShared(code, sign);
}
const SIGN_OWNER = { '$': 'USD', '£': 'GBP', '¥': 'JPY', '€': 'EUR' };
const SHARED_SIGN = {};
function signIsShared(code, sign) {
  if (!(code in SHARED_SIGN)) SHARED_SIGN[code] = AUTO_RATE_CODES.some(c => c !== code && currencySign(c) === sign);
  return SHARED_SIGN[code];
}
// The sign where it names one currency only, the code otherwise.
function currencyMark(code) {
  return signClash(code) ? code : currencySign(code);
}
// The other currencies switched on in Settings, and the full list with the main one first.
function travelCurrencies() {
  const list = DATA.settings && Array.isArray(DATA.settings.currencies) ? DATA.settings.currencies : ['THB'];
  return list.filter(c => c !== mainCurrency()).slice(0, MAX_TRAVEL_CURRENCIES);
}
function activeCurrencies() {
  return [mainCurrency(), ...travelCurrencies()];
}
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// A value held in the main currency, shown in the currency of the round button.
// `room` (from Pluty v45): the most characters the place has. A figure longer than that drops
// its cents first, so a tile on a narrow phone never cuts the currency sign.
function displayAmount(value, room = 0) {
  const code = state.displayCurrency;
  const rate = rateFor(code);
  // a currency whose rate has not arrived yet shows the main value, never a zero
  if (code === mainCurrency() || !rate) return room ? fitMoney(value || 0, mainCurrency(), room) : mainMoney(value);
  return room ? fitMoney((value || 0) * rate, code, room) : formatMoney((value || 0) * rate, code);
}
// The same amount with no cents, for a figure that is "about": a forecast. Built by the
// formatter, never by cutting the text.
function wholeAmount(value) {
  const code = state.displayCurrency;
  const rate = rateFor(code);
  const [amount, shown] = code === mainCurrency() || !rate ? [value || 0, mainCurrency()] : [(value || 0) * rate, code];
  return formatMoney(Math.round(amount), shown).replace(/,00(?=\D*$)/, '');
}
function updateCurrencyPills() {
  const code = state.displayCurrency;
  const sign = currencyMark(code);
  const alone = activeCurrencies().length < 2;
  document.querySelectorAll('.currency-pill').forEach(pill => {
    // the round buttons on Home and Expenses show the sign with a small swap mark, so it reads
    // as a button that switches something (ported from Pluty, 27 Oct 2026)
    if (pill.classList.contains('round')) pill.innerHTML = `${escapeHTML(sign)}<span class="swap-mark" aria-hidden="true">⇄</span>`;
    else pill.textContent = sign === code ? sign : `${sign} ${code}`;
    pill.classList.toggle('active-thb', code !== mainCurrency());
    // with the home currency only there is nothing to switch to. The space is kept.
    pill.style.visibility = alone ? 'hidden' : '';
  });
}
// One tap moves to the next currency that is switched on, and round again to the home one.
function toggleDisplayCurrency() {
  const list = activeCurrencies();
  state.displayCurrency = list[(list.indexOf(state.displayCurrency) + 1) % list.length] || mainCurrency();
  updateCurrencyPills();
  renderCurrentView();
  showToast(`Amounts in ${currencyName(state.displayCurrency)}`);
}

// How many units of a currency one unit of the main currency buys. A rate from the service
// comes first, then a rate typed by hand. Null means no rate is known yet, and nothing may
// be saved in that currency until there is one.
function rateFor(code) {
  const main = mainCurrency();
  if (code === main) return 1;
  const live = liveRates()[code];
  if (live && live.rate > 0) return live.rate;
  const typed = DATA.settings && DATA.settings.manualRates && DATA.settings.manualRates[code];
  if (typed > 0) return typed;
  if (code === 'THB' && main === FIRST_MAIN_CURRENCY) return (DATA.exchangeRate && DATA.exchangeRate.rate) || DEFAULT_THB_PER_EUR;
  return null;
}
// The fetched rates count only while they were fetched for the main currency in use.
function liveRates() {
  return DATA.rates && (DATA.ratesBase || FIRST_MAIN_CURRENCY) === mainCurrency() ? DATA.rates : {};
}
// When the rate of a currency was last fetched, or null for a typed or estimated one.
function rateStamp(code) {
  const live = liveRates()[code];
  if (live && live.updatedAt) return live.updatedAt;
  return code === 'THB' && mainCurrency() === FIRST_MAIN_CURRENCY && DATA.exchangeRate ? DATA.exchangeRate.updatedAt : null;
}
// The rate service knows the currencies in AUTO_RATE_CODES.
function rateIsFetchable(code) {
  return AUTO_RATE_CODES.includes(code);
}

// The fixed rate that shows a value frozen in an earlier main currency in the one in use.
// It is written once, on the day the main currency changes, and travels with the settings,
// so both phones show the same figures and an old expense never moves with the daily rate.
function bridgeRate(from, to) {
  if (from === to) return 1;
  const bridges = (DATA.settings && DATA.settings.bridges) || {};
  if (bridges[`${from}>${to}`] > 0) return bridges[`${from}>${to}`];
  // settings that lost the main currency on the way (two changes that crossed, or a phone
  // on an older version) still hold the rate in the other direction
  return bridges[`${to}>${from}`] > 0 ? 1 / bridges[`${to}>${from}`] : null;
}
// What is stored when an expense or a loan is saved. "amountMain" is its value frozen in
// the main currency of today, "base" names that currency, and "frozenFor" names the amount
// it was frozen for. "amountEUR" is the same value in euro: it is all a phone on a version
// before 13 October 2026 reads, and all an expense saved before that day carries.
function frozenKey(amount, currency) {
  return `${amount}|${currency}`;
}
function frozenFields(amount, currency) {
  const main = mainCurrency();
  const value = toMain(amount, currency);
  let inEuro = value;
  if (currency === 'EUR') inEuro = amount;
  else if (main !== 'EUR') inEuro = value * (rateFor('EUR') || bridgeRate(main, 'EUR') || 1);
  return { amountEUR: inEuro, amountMain: value, base: main, frozenFor: frozenKey(amount, currency) };
}
// What an expense or a loan is worth in the main currency. Frozen in that currency already:
// the stored value. Paid in it: the amount as paid, exact. Otherwise the stored value
// through the fixed rate. The stored value itself is never rewritten.
function mainValue(e) {
  const main = mainCurrency();
  // An older version that edits an expense rewrites amountEUR in euro and knows nothing of
  // the other fields. When the amount it was frozen for no longer matches, that euro value
  // is the fresh one, and the fields it left behind are not read.
  const own = !!e.base && e.amountMain != null && e.frozenFor === frozenKey(e.amount, e.currency);
  const base = own ? e.base : FIRST_MAIN_CURRENCY;
  const frozen = own ? e.amountMain : e.amountEUR;
  if (base === main) return frozen;
  if (e.currency === main) return e.amount;
  const bridge = bridgeRate(base, main);
  return bridge ? frozen * bridge : frozen;
}
// A rate as it is shown: two decimals like every amount, and for a rate below one enough
// figures to mean something ("0,0488", never "0,05" or "0,00").
function rateWords(rate) {
  return new Intl.NumberFormat('it-IT', rate >= 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumSignificantDigits: 3 }).format(rate);
}
// A figure that has to fit a place: whole units first, then a short form ("THB 1.2M").
function fitMoney(amount, currency, room) {
  const full = formatMoney(amount, currency);
  if (!room || full.length <= room) return full;
  const whole = formatMoney(Math.round(amount || 0), currency).replace(/,00(?=\D*$)/, '');
  if (whole.length <= room) return whole;
  const size = Math.abs(amount || 0);
  const [unit, letter] = size >= 1e9 ? [1e9, 'B'] : size >= 1e6 ? [1e6, 'M'] : [1e3, 'K'];
  const short = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 }).format((amount || 0) / unit) + letter;
  return `${short}\u00a0${currencyMark(currency)}`;
}
function rateText(rate, code) {
  return rate >= 1 ? formatMoney(rate, code) : `${rateWords(rate)}\u00a0${currencyMark(code)}`;
}
function currentRate() {
  return rateFor('THB');
}
function toMain(amount, currency) {
  if (!currency || currency === mainCurrency()) return amount;
  const rate = rateFor(currency);
  return rate ? amount / rate : amount;
}
// The currency of the line next to the amount: the first two currencies show each other, the
// third and fourth show the main one (from Pluty v40, 2 December 2026). Null with one currency.
function conversionTarget(currency) {
  const main = mainCurrency();
  return currency === main ? travelCurrencies()[0] || null : main;
}
// The line next to the amount in the Add and Edit sheets: what the amount is in the other
// currency, while it is typed. Shown only with a known rate. It never changes what is saved.
// An edit in another currency that leaves amount and currency alone shows the value frozen on
// the day it was paid, because that is the value the save keeps. A main currency amount is
// shown in the second currency at today's rate, because no other value was saved for it.
function updateConversion(prefix) {
  const el = document.getElementById(prefix + '-conv');
  if (!el) return;
  const amount = parseFloat(document.getElementById(prefix + '-amount').value);
  const currency = getActiveToggle(prefix + '-currency');
  const main = mainCurrency();
  const target = currency ? conversionTarget(currency) : null;
  let value = null;
  if (amount > 0 && target) {
    const stored = prefix === 'edit' ? DATA.expenses.find(x => x.id === state.editingId) : null;
    if (currency === main) value = rateFor(target) ? amount * rateFor(target) : null;
    else if (stored && stored.amount === amount && stored.currency === currency) value = mainValue(stored);
    else if (rateFor(currency)) value = toMain(amount, currency);
  }
  // a long figure drops its cents rather than being cut off
  const full = value == null ? '' : formatMoney(value, target);
  el.textContent = value == null ? '' : '\u2248 ' + (full.length > 14 ? formatMoney(Math.round(value), target).replace(/,00(?=\D*$)/, '') : full);
  // the amount keeps room for the line only while there is one to show
  el.parentElement.classList.toggle('has-conv', value != null);
}
// A typo such as an extra row of zeros: asked once before it is saved. Currencies with very
// small units, where a lunch costs six figures, get a higher line.
const NO_CENTS = ['IDR', 'VND', 'JPY', 'KRW', 'HUF', 'ISK', 'CLP', 'COP', 'PYG', 'UGX', 'LAK', 'KHR', 'MMK'];
const SMALL_UNIT = NO_CENTS.concat(['LBP', 'UZS', 'IRR', 'MNT', 'TZS', 'GNF', 'IQD', 'SLL', 'SLE', 'SYP', 'SOS', 'CDF', 'MGA', 'BIF', 'RWF', 'STN', 'LKR', 'NGN', 'KZT', 'AMD']);
function looksTooBig(amount, currency) {
  return amount >= (SMALL_UNIT.includes(currency) ? 100000000 : 100000);
}
// Saving in a currency with no rate would freeze a wrong value, so it is refused with a hint.
function rateMissing(currency) {
  if (rateFor(currency)) return false;
  showToast(`Add a rate for ${currency} in Settings first`);
  return true;
}
async function refreshExchangeRate() {
  const main = mainCurrency();
  const codes = rateIsFetchable(main) ? travelCurrencies().filter(rateIsFetchable) : [];
  try {
    // one download brings every currency, so it is made even with no other currency: Convert uses the whole table
    if (!rateIsFetchable(main)) throw new Error('nothing to fetch');
    const res = await fetch(`${RATE_BASE}/${main}`);
    if (!res.ok) throw new Error('bad response');
    const data = await res.json();
    if (!data.rates) throw new Error('no rate in response');
    // the main currency was changed while the answer was on its way: these rates are for the old one
    if (mainCurrency() !== main) throw new Error('main currency changed');
    const now = new Date().toISOString();
    const table = shapeAllRates({ base: main, at: now, rates: data.rates });
    if (table) DATA.allRates = table;
    const rates = { ...liveRates() };
    let got = 0;
    codes.forEach(code => {
      if (data.rates[code] > 0) { rates[code] = { rate: data.rates[code], updatedAt: now }; got += 1; }
    });
    if (got) {
      DATA.rates = rates;
      DATA.ratesBase = main;
      // kept in step for the baht fallback and for backups made by an older version
      if (rates.THB && main === FIRST_MAIN_CURRENCY) DATA.exchangeRate = { ...rates.THB };
    }
    if (!got && !table) throw new Error('no rate in response');
    saveData();
  } catch (e) {
    if (!DATA.exchangeRate) DATA.exchangeRate = { rate: DEFAULT_THB_PER_EUR, updatedAt: null };
  }
  renderExchangeRateDisplay();
}
// "updated 3 min ago", "manual rate" or "estimated, not yet updated" for one currency.
function rateAgeText(code) {
  const stamp = rateStamp(code);
  if (stamp) return timeAgo(stamp);
  return AUTO_RATE_CODES.includes(code) ? 'estimated, not yet updated' : 'manual rate';
}
function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'updated just now';
  if (mins < 60) return `updated ${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `updated ${hours}h ago`;
  return `updated ${Math.round(hours / 24)}d ago`;
}
function renderExchangeRateDisplay() {
  const el = document.getElementById('exchange-rate-display');
  if (!el) return;
  const codes = travelCurrencies();
  el.classList.toggle('hidden', codes.length === 0);
  if (!codes.length) { el.innerHTML = ''; return; }
  el.innerHTML = `
    <div>${codes.map(code => `<div class="rate-text">1 ${currencyMark(mainCurrency())} = ${rateFor(code) ? rateText(rateFor(code), code) : code + ' has no rate yet'}<span class="rate-updated">${rateAgeText(code)}</span></div>`).join('')}</div>
    <button type="button" class="icon-btn" id="btn-refresh-rate" aria-label="Refresh exchange rate">
      <svg viewBox="0 0 24 24" class="icon"><path d="M4 4v5h5M20 20v-5h-5M4.6 9a8 8 0 0114-4.4M19.4 15a8 8 0 01-14 4.4"/></svg>
    </button>
  `;
  document.getElementById('btn-refresh-rate').addEventListener('click', async () => {
    showToast('Checking latest rate…');
    await refreshExchangeRate();
    showToast('Exchange rate updated');
  });
}

function expensesForMonth(monthKey) {
  return DATA.expenses.filter(e => e.date.slice(0, 7) === monthKey);
}
// The expenses of a month ("2026-11") or of a period from stats.js (its start to its end).
function expensesIn(span) {
  return typeof span === 'string' ? expensesForMonth(span) : statsBetween(DATA.expenses, span.start, span.end);
}
function expensesForCategoryMonth(catId, monthKey) {
  return expensesForMonth(monthKey).filter(e => e.category === catId);
}
function totalFor(list) {
  return list.reduce((sum, e) => sum + mainValue(e), 0);
}
// Budgets belong to a month. DATA.budgetMonths holds the house budgets, one entry per month
// that was saved: { base, amounts, only }. "base" is the main currency of the day the figures
// were typed. A month with no entry of its own uses the last earlier month that has one. An
// entry marked "only" is a one off (a bigger December): the months after it skip it and keep
// following the month before. BUDGET_START holds the budgets saved before v39, which every
// month starts from. DATA.personalBudgetMonths is the same list for the personal category.
// It stays on this phone, because that category never leaves it.
function budgetSourceIn(months, month) {
  const keys = Object.keys(months).filter(k => k < month && !months[k].only).sort();
  return keys.length ? keys[keys.length - 1] : null;
}
function budgetEntryIn(months, month) {
  if (months[month]) return months[month];
  const from = budgetSourceIn(months, month);
  return from ? months[from] : null;
}
function budgetMonthsOf(catId) {
  return isSharedCategory(catId) ? DATA.budgetMonths : DATA.personalBudgetMonths;
}
// The earlier month whose house budgets a month without its own follows. Null when there is none.
function budgetSource(month) {
  return budgetSourceIn(DATA.budgetMonths, month);
}
function budgetFor(catId, month = currentMonthKey()) {
  const entry = budgetEntryIn(budgetMonthsOf(catId), month);
  const stored = (entry && entry.amounts[catId]) || 0;
  const bridge = stored ? bridgeRate(entry.base, mainCurrency()) : 0;
  return stored && bridge ? stored * bridge : stored;
}
// Every currency a budget is stored in, for the change of main currency.
function budgetBases() {
  return [DATA.budgetMonths, DATA.personalBudgetMonths].flatMap(months => Object.keys(months).map(k => months[k].base));
}
// The budgets of this month as one plain set, the way versions before v39 kept them.
function plainBudgets() {
  const month = currentMonthKey();
  const house = budgetEntryIn(DATA.budgetMonths || {}, month);
  const own = budgetEntryIn(DATA.personalBudgetMonths || {}, month);
  return { amounts: house ? { ...house.amounts } : {}, base: house ? house.base : null, personal: own ? { ...own.amounts } : {}, personalBase: own ? own.base : null };
}
// Writes the figures of one month into one list, typed in the currency `base`.
// "on": they start in this month. Later months follow, except a one off.
// "only": this month alone. The month after keeps the budgets it had.
function setBudgetMonth(months, month, amounts, mode, base = mainCurrency()) {
  if (mode === 'only') {
    // the first later month that follows this one: one off months in between have their own figures
    let heir = shiftMonth(month, 1);
    while (months[heir] && months[heir].only) heir = shiftMonth(heir, 1);
    const after = months[heir] ? null : budgetEntryIn(months, heir);
    const started = months[month] && !months[month].only;
    months[month] = { base, amounts, only: true };
    // this month was where the budgets started: the month that followed it takes them over as they were
    if (started && after) months[heir] = { base: after.base, amounts: { ...after.amounts } };
  } else {
    Object.keys(months).forEach(k => { if (k > month && !months[k].only) delete months[k]; });
    months[month] = { base, amounts };
  }
}
// Saves the budgets typed for one month, in the main currency of today. The house figures go
// to the shared house data, the personal one stays on this phone.
function saveBudgets(month, amounts, mode) {
  const pick = (keep) => {
    const clean = {};
    Object.keys(amounts).forEach(id => { const v = Number(amounts[id]); if (keep(id) && v > 0 && isFinite(v)) clean[id] = v; });
    return clean;
  };
  setBudgetMonth(DATA.budgetMonths, month, pick(isSharedCategory), mode);
  if (CATEGORIES.some(c => !isSharedCategory(c.id))) setBudgetMonth(DATA.personalBudgetMonths, month, pick((id) => !isSharedCategory(id)), mode);
  // with no connection to the shared house data the figures wait on this phone, and go out
  // when the shared document next arrives, instead of being replaced by it
  if (FIREBASE_READY && !firestoreFns) DATA.budgetsUnsent = true;
  saveData();
  if (FIREBASE_READY) saveSharedBudgets(sharedBudgetDoc());
}
// What goes into the shared budgets document. The house budgets by month travel as one text
// field ("_months"), like the settings, so no new Firestore rule is needed. Next to it the
// budgets of this month stay as plain figures with "_budgetBase", the way a phone on a version
// before v39 reads them. "_flat" repeats those plain figures: when the two differ, a phone on
// an older version has changed the budgets. The personal category is never in this document.
function sharedBudgetDoc() {
  const now = budgetEntryIn(DATA.budgetMonths, currentMonthKey());
  const flat = {};
  ALL_CATEGORIES.filter(c => isSharedCategory(c.id)).forEach(c => { flat[c.id] = (now && now.amounts[c.id]) || 0; });
  const base = now ? now.base : mainCurrency();
  return { ...flat, _budgetBase: base, _months: JSON.stringify(DATA.budgetMonths), _flat: JSON.stringify({ base, amounts: flat }) };
}
// True when two sets of plain budgets say the same: the same figures above zero, in the same currency.
function sameBudgets(a, b) {
  const ids = Object.keys({ ...a.amounts, ...b.amounts });
  if (!ids.every(id => (a.amounts[id] || 0) === (b.amounts[id] || 0))) return false;
  return !ids.length || a.base === b.base;
}
let plainBudgetsSentFor = null;
// The shared budgets document arrived. Returns true when this phone has to write it back.
function receiveSharedBudgets(flat, flatBase, monthsJson, mirrorJson) {
  const parse = (json) => { try { return typeof json === 'string' ? JSON.parse(json) : null; } catch (e) { return null; } };
  // Only the house categories of today are compared. The plain figure of a category that was
  // removed stays in the shared document for ever (it is written with merge), and must never
  // read as a change made by a phone on an older version.
  const known = (id) => isSharedCategory(id) && ALL_CATEGORIES.some(c => c.id === id);
  const plainOf = (amounts, base) => shapeBudgetMonths(null, amounts, base, known)[BUDGET_START] || { base: FIRST_MAIN_CURRENCY, amounts: {} };
  if (DATA.budgetsUnsent) {
    // budgets saved here with no connection: they are the newest, so they are sent now
    delete DATA.budgetsUnsent;
    saveData();
    return true;
  }
  const months = parse(monthsJson);
  if (!months || typeof months !== 'object') {
    // no phone has saved budgets by month yet: the one set is where every month starts
    DATA.budgetMonths = shapeBudgetMonths(null, flat, flatBase, isSharedCategory);
    saveData();
    return false;
  }
  DATA.budgetMonths = shapeBudgetMonths(months, null, null, isSharedCategory);
  const month = currentMonthKey();
  const plain = plainOf(flat, flatBase);
  const mirror = parse(mirrorJson);
  const seen = mirror && typeof mirror === 'object' ? plainOf(mirror.amounts, mirror.base) : null;
  let send = false;
  if (!seen || !sameBudgets(plain, seen)) {
    // a phone on an older version changed the budgets: it wrote the plain figures only. Its
    // change is taken as "from this month on", so no finished month changes its result.
    setBudgetMonth(DATA.budgetMonths, month, plain.amounts, 'on', plain.base);
    send = true;
  } else {
    // a new month began and the plain figures still show the month before: they are written
    // again for the older version, once per month and per start of the app
    const entry = budgetEntryIn(DATA.budgetMonths, month);
    const now = entry ? plainOf(entry.amounts, entry.base) : { base: plain.base, amounts: {} };
    if (!sameBudgets(now, plain) && plainBudgetsSentFor !== month) send = true;
  }
  if (send) plainBudgetsSentFor = month;
  saveData();
  return send;
}
function overallBudget(month = currentMonthKey()) {
  // house budget only: a personal, Only mine or Apart category never counts in the overall wheel
  return CATEGORIES.filter(c => isHouseCategory(c.id)).reduce((sum, c) => sum + budgetFor(c.id, month), 0);
}
// What counts against the overall budget: only the spending in categories that have a
// budget. A category without one has no limit to break (Pluty's rule A, 27 October 2026).
function budgetedSpent(monthKey) {
  const withBudget = CATEGORIES.filter(c => isHouseCategory(c.id) && budgetFor(c.id, monthKey) > 0).map(c => c.id);
  return totalFor(expensesForMonth(monthKey).filter(e => withBudget.includes(e.category)));
}
// The budget figures of the month on screen, for the house or for one category. Null when
// there is no budget, or when the dates are a year or picked ones. Home, Stats and a category
// all read them here, so they can never disagree.
function budgetFacts(catId = null) {
  const month = periodMonth();
  const budget = month ? (catId ? budgetFor(catId, month) : overallBudget(month)) : 0;
  if (!(budget > 0)) return null;
  const used = catId ? totalFor(expensesForCategoryMonth(catId, month)) : budgetedSpent(month);
  // a budget on only some categories names the budget, so the figure never reads as a sum of the total
  const partial = !catId && Math.abs(used - totalFor(expensesForMonth(month).filter(e => isHouseCategory(e.category)))) > 0.005;
  const over = used > budget;
  // a finished month nobody used has no result to show: only its budget (v43)
  const unused = month < currentMonthKey() && !(catId ? expensesForCategoryMonth(catId, month) : expensesForMonth(month).filter(e => isHouseCategory(e.category))).length;
  let label;
  if (unused) label = 'Budget';
  // a day or a week of this month shows the month's result
  else if (state.statsPeriod !== 'month' && month >= currentMonthKey()) label = over ? (partial ? 'Over budget this month' : 'Over this month') : (partial ? 'Budget left this month' : 'Left this month');
  // a day or a week of a finished month names that month, so the figure never reads as a budget for that day or week (v43)
  else if (state.statsPeriod !== 'month') label = `${over ? (partial ? 'Over budget' : 'Over') : 'Under budget'} in ${monthLabelShort(month)}`;
  else if (over) label = partial ? 'Over budget' : 'Over';
  else if (month < currentMonthKey()) label = 'Under budget';
  else label = partial ? 'Budget left' : 'Left';
  return { budget, used, left: budget - used, over, partial, label, unused };
}
// What a budget on only some categories covers: the one name, or "3 categories". Not escaped.
function budgetScopeName(month) {
  const budgeted = CATEGORIES.filter(c => isHouseCategory(c.id) && budgetFor(c.id, month || currentMonthKey()) > 0);
  return budgeted.length === 1 ? budgeted[0].label : `${budgeted.length} categories`;
}
// House spending only: a personal, Only mine or Apart category never counts in a house total.
function sharedExpensesOn(iso) {
  return DATA.expenses.filter(e => e.date === iso && isHouseCategory(e.category));
}
// Which day opens the week on this phone: 1 is Monday, 7 is Sunday. Read from the
// phone's language and region where the browser offers it, Monday otherwise.
function firstDayOfWeek() {
  try {
    const loc = new Intl.Locale((typeof navigator !== 'undefined' && navigator.language) || 'en-GB');
    const info = typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
    if (info && info.firstDay >= 1 && info.firstDay <= 7) return info.firstDay;
  } catch (e) { /* older browsers: fall through */ }
  return 1;
}
// The week we are in on the local calendar, from its first day to its last. Days
// still to come are marked and hold no total. Pinned to midday so a clock change
// can never move a date.
function currentWeek(firstDay = firstDayOfWeek()) {
  const now = new Date();
  const todayIso = todayISO();
  const back = (now.getDay() - (firstDay % 7) + 7) % 7; // days since the week began
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back + i, 12);
    const iso = isoFromParts(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const isFuture = iso > todayIso;
    days.push({ iso, letter: d.toLocaleDateString('en-GB', { weekday: 'narrow' }), isToday: iso === todayIso, isFuture, total: isFuture ? 0 : totalFor(sharedExpensesOn(iso)) });
  }
  return days;
}
// The average spent per day in a month: the total divided by the days lived so far.
// Today counts as a day. A past month uses all its days, a month still to come has none.
function monthPace(monthKey, spent) {
  const [y, m] = monthKey.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
  const current = currentMonthKey();
  const isCurrent = monthKey === current;
  // In the month the first house expense was saved, the count begins on that day, so a first
  // expense on the 15th is not spread over 15 days (from Pluty, 27 Oct 2026). The personal
  // category never shapes a shared figure, and a day still to come is not a first day.
  const today = todayISO();
  const first = DATA.expenses.filter(e => isHouseCategory(e.category) && e.date <= today)
    .reduce((min, e) => (!min || e.date < min ? e.date : min), '');
  const startDay = first && first.slice(0, 7) === monthKey ? Number(first.slice(8, 10)) : 1;
  const daysSoFar = isCurrent ? Math.max(1, new Date().getDate() - startDay + 1) : (monthKey < current ? days - startDay + 1 : 0);
  return { isCurrent, days, daysSoFar, averagePerDay: daysSoFar > 0 ? spent / daysSoFar : null };
}
// The house expenses of one month or period, newest day first, each day with its total.
// `pay` is 'all', 'card' or 'cash'. `who` is 'all' or a person's id.
// Shared categories only, like every house total: the personal category stays out.
function expensesByDay(span, pay = 'all', who = 'all') {
  const list = expensesIn(span)
    .filter(e => isHouseCategory(e.category))
    .filter(e => pay === 'all' || e.payment === pay)
    .filter(e => who === 'all' || (e.paidBy || 'debora') === who);
  const days = [];
  // newest first inside a day too (Pluty v45): the list holds them in the order they were
  // saved, so it is turned round before the stable sort by date. Shared expenses arrive from
  // Firestore in id order, so they are ordered by the time in their id or their saved time.
  sortNewestFirst(list).forEach(e => {
    let day = days[days.length - 1];
    if (!day || day.date !== e.date) { day = { date: e.date, items: [], total: 0 }; days.push(day); }
    day.items.push(e);
    day.total += mainValue(e);
  });
  return days;
}
// Newest day first, and inside a day the one saved last on top. A shared expense has a
// Firestore id with no time in it, so `savedAt` (written since batch C) says when it was saved;
// an older one keeps the order it arrived in.
function sortNewestFirst(list) {
  const when = (e) => (typeof e.savedAt === 'number' ? e.savedAt : /^e\d{13}/.test(e.id || '') ? Number(e.id.slice(1, 14)) : 0);
  return list.map((e, i) => ({ e, i })).sort((a, b) => b.e.date.localeCompare(a.e.date) || when(b.e) - when(a.e) || b.i - a.i).map(x => x.e);
}
// "Today", "Yesterday", or "Thursday 8 October", on the local calendar.
function dayLabel(iso) {
  if (iso === todayISO()) return 'Today';
  const now = new Date();
  const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12);
  if (iso === isoFromParts(y.getFullYear(), y.getMonth() + 1, y.getDate())) return 'Yesterday';
  const [yy, mm, dd] = iso.split('-').map(Number);
  return new Date(yy, mm - 1, dd, 12).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}
function allMonthsWithData() {
  return Array.from(new Set(DATA.expenses.map(e => e.date.slice(0, 7)))).sort();
}

// The note is optional since batch C (Pluty v45). A phone on v41 or older shows `note` as the
// title of the row, so while one may still exist an empty note is saved as the category name
// (decided 18 Dec 2026). This version reads such a note as "no note": the row then shows the
// category once, never twice. A longer note goes in its own field, `details`, which an older
// phone never reads and keeps when it edits (updateDoc keeps unknown fields).
const NOTE_FALLS_BACK_TO_CATEGORY = true;
function savedNote(note, categoryId) {
  if (note || !NOTE_FALLS_BACK_TO_CATEGORY) return note;
  const cat = ALL_CATEGORIES.find(c => c.id === categoryId);
  return cat ? cat.label : '';
}
// What the person wrote, or '' when the note is only the category name. `noteAuto` keeps the
// name that was written for them, so a category renamed later still reads as "no note" (Rita).
function ownNote(e) {
  const note = typeof e.note === 'string' ? e.note.trim() : '';
  if (typeof e.noteAuto === 'string' && note === e.noteAuto.trim()) return '';
  const cat = ALL_CATEGORIES.find(c => c.id === e.category);
  return cat && note.toLowerCase() === cat.label.trim().toLowerCase() ? '' : note;
}
// The title of a row: the note, or the category's name read at show time, so a renamed
// category renames those rows too.
function expenseTitle(e) {
  const note = ownNote(e);
  if (note) return note;
  const cat = ALL_CATEGORIES.find(c => c.id === e.category);
  return cat ? cat.label : (e.note || '');
}
function expenseDetails(e) {
  return typeof e.details === 'string' ? e.details.trim() : '';
}
// A phone 350 wide or less (Pluty v45): tight figures drop their cents there, so they stay inside.
function narrowPhone() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 350px)').matches;
}
// A name with one word longer than ten letters gets the smaller size in a tile (Pluty v45).
function hasLongWord(label) {
  return String(label).split(/\s+/).some(w => w.length > 10);
}

function addExpense({ note, details, amount, currency, date, category, payment, paidBy }) {
  const record = { note: savedNote(note, category), ...(note ? {} : { noteAuto: savedNote(note, category) }), savedAt: Date.now(), amount, currency, ...frozenFields(amount, currency), date, category, payment, paidBy };
  if (details) record.details = details;
  DATA.lastCurrency = currency;
  if (FIREBASE_READY && isSharedCategory(category)) {
    addSharedExpense(record);
    saveData();
    return;
  }
  record.id = 'e' + Date.now() + Math.random().toString(36).slice(2, 7);
  DATA.expenses.push(record);
  saveData();
}
function updateExpense(id, fields) {
  const e = DATA.expenses.find(x => x.id === id);
  if (!e) return;
  const updated = { ...e, ...fields };
  Object.assign(updated, frozenFields(updated.amount, updated.currency));
  const wasShared = isSharedCategory(e.category), nowShared = isSharedCategory(updated.category);
  // a move between the shared data and this phone needs the shared data loaded, or one of
  // the two copies would be lost or left behind
  if (FIREBASE_READY && wasShared !== nowShared && !firestoreFns) {
    showToast('Needs a connection to move it to that category');
    return;
  }
  // Moved from a shared category to one on this phone only (batch B): the shared copy is
  // deleted, so it leaves the other phone too, and the expense lives here under a new id
  if (FIREBASE_READY && wasShared && !nowShared) {
    deleteSharedExpense(id);
    DATA.expenses = DATA.expenses.filter(x => x.id !== id);
    const { id: _old, ...rest } = updated;
    DATA.expenses.push({ ...rest, id: 'e' + Date.now() + Math.random().toString(36).slice(2, 7) });
    saveData();
    return;
  }
  // Moved from this phone into a shared category: it is added to the shared data, the
  // copy on this phone goes, and the shared one comes back through the listener
  if (FIREBASE_READY && !wasShared && nowShared) {
    const { id: _old, ...rest } = updated;
    DATA.expenses = DATA.expenses.filter(x => x.id !== id);
    saveData();
    // refused by the shared data (not a lost connection: those writes wait): it comes back here
    addSharedExpense(rest, () => { if (!DATA.expenses.some(x => x.id === id)) { DATA.expenses.push(e); saveData(); renderCurrentView(); } });
    return;
  }
  if (FIREBASE_READY && nowShared) {
    updateSharedExpense(id, updated);
    return;
  }
  Object.assign(e, updated);
  saveData();
}
// Returns what Undo needs to put the expense back, or false (Pluty v45, batch C).
// A shared expense is deleted in the shared data and comes back there with the same id.
function deleteExpense(id) {
  const index = DATA.expenses.findIndex(x => x.id === id);
  if (index < 0) return false;
  const record = { ...DATA.expenses[index] };
  if (FIREBASE_READY && isSharedCategory(record.category)) {
    if (!firestoreFns) { showToast('You need a connection to delete it'); return false; }
    deleteSharedExpense(id);
    return { record, index, data: DATA, shared: true };
  }
  DATA.expenses = DATA.expenses.filter(x => x.id !== id);
  saveData();
  // `data` names the data it was deleted from: once that is replaced, Undo does nothing (Rita)
  return { record, index, data: DATA, shared: false };
}
// Undo of a delete: the same record, same id, same frozen value. Never a copy.
function restoreExpense({ record, index, data, shared }) {
  if (data && data !== DATA) return false;
  if (DATA.expenses.some(x => x.id === record.id)) return true;
  if (shared) {
    if (!firestoreFns) { showToast('Could not bring it back, check your connection'); return false; }
    const { id, ...rest } = record;
    firestoreFns.setDoc(firestoreFns.doc(firestoreDb, 'expenses', id), rest)
      .catch(() => showToast('Could not bring it back, check your connection'));
    return true;
  }
  DATA.expenses = DATA.expenses.slice(0, index).concat([record], DATA.expenses.slice(index));
  saveData();
  return true;
}

const FIREBASE_SDK_BASE = 'https://www.gstatic.com/firebasejs/10.12.2';
let firestoreDb = null;
let firestoreFns = null;
let sharedSyncStarted = false;

async function startSharedSync() {
  if (!FIREBASE_READY || sharedSyncStarted) return;
  sharedSyncStarted = true;
  try {
    const { initializeApp } = await import(`${FIREBASE_SDK_BASE}/firebase-app.js`);
    const firestoreModule = await import(`${FIREBASE_SDK_BASE}/firebase-firestore.js`);
    const { getAuth, signInAnonymously } = await import(`${FIREBASE_SDK_BASE}/firebase-auth.js`);
    const { getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, setDoc, onSnapshot, enableIndexedDbPersistence } = firestoreModule;

    const firebaseApp = initializeApp(FIREBASE_CONFIG);
    firestoreDb = getFirestore(firebaseApp);
    firestoreFns = { collection, doc, addDoc, updateDoc, deleteDoc, setDoc };
    try { await enableIndexedDbPersistence(firestoreDb); } catch (e) {}

    await signInAnonymously(getAuth(firebaseApp));

    onSnapshot(collection(firestoreDb, 'expenses'), (snapshot) => {
      const shared = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      DATA.expenses = [...DATA.expenses.filter(e => !isSharedCategory(e.category)), ...shared];
      // an expense may name a category or a payer this phone no longer lists: applySettings
      // gives each of them a place, so no total ever counts something no screen shows
      applySettings();
      renderChoiceToggles();
      renderCurrentView();
    });
    onSnapshot(doc(firestoreDb, 'meta', 'budgets'), (snap) => {
      // the same document also carries the shared settings (categories, people, currencies)
      // as one text field, so no new Firestore rule is needed
      const { _settings, _apart, _budgetBase, _months, _flat, ...budgets } = snap.exists() ? snap.data() : {};
      // the currency the shared budgets were typed in arrives with them, in the same write
      // the settings first: the budgets are read against the categories of today
      if (typeof _settings === 'string') receiveSharedSettings(_settings);
      // which categories are Apart travels in its own field, so a phone on v40 or older that
      // saves the settings can never wipe it (it writes _settings only, with merge)
      receiveSharedApart(_apart, typeof _settings === 'string');
      const writeBack = receiveSharedBudgets(budgets, _budgetBase, _months, _flat);
      if (writeBack) saveSharedBudgets(sharedBudgetDoc());
      renderCurrentView();
    });
    onSnapshot(collection(firestoreDb, 'loans'), (snapshot) => {
      DATA.loans = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      if (state.view === 'loans') renderLoans();
    });
  } catch (e) {
    showToast('Could not connect to the shared house data');
  }
}
function addSharedExpense(record, onFail) {
  if (!firestoreFns) return;
  firestoreFns.addDoc(firestoreFns.collection(firestoreDb, 'expenses'), record)
    .catch(() => { showToast('Could not save, check your connection'); if (onFail) onFail(); });
}
function updateSharedExpense(id, fields) {
  if (!firestoreFns) return;
  const { id: _drop, ...rest } = fields;
  firestoreFns.updateDoc(firestoreFns.doc(firestoreDb, 'expenses', id), rest)
    .catch(() => showToast('Could not save changes'));
}
function deleteSharedExpense(id) {
  if (!firestoreFns) return;
  firestoreFns.deleteDoc(firestoreFns.doc(firestoreDb, 'expenses', id))
    .catch(() => showToast('Could not delete'));
}
function saveSharedBudgets(values) {
  if (!firestoreFns) return;
  firestoreFns.setDoc(firestoreFns.doc(firestoreDb, 'meta', 'budgets'), values, { merge: true })
    .catch(() => showToast('Could not save budgets'));
}
function addLoan({ from, to, amount, currency, note, date }) {
  const record = { from, to, amount, currency, ...frozenFields(amount, currency), note, date, settled: false, settledDate: null };
  if (FIREBASE_READY && firestoreFns) {
    firestoreFns.addDoc(firestoreFns.collection(firestoreDb, 'loans'), record)
      .catch(() => showToast('Could not save loan'));
  } else {
    record.id = 'l' + Date.now() + Math.random().toString(36).slice(2, 6);
    DATA.loans.push(record);
    saveData();
    renderLoans();
  }
}
function settleLoan(id) {
  if (FIREBASE_READY && firestoreFns) {
    firestoreFns.updateDoc(firestoreFns.doc(firestoreDb, 'loans', id), { settled: true, settledDate: todayISO() })
      .then(() => showToast('All square! ✓'))
      .catch(() => showToast('Could not update'));
  } else {
    const loan = DATA.loans.find(l => l.id === id);
    if (loan) { loan.settled = true; loan.settledDate = todayISO(); }
    saveData();
    showToast('All square! ✓');
    renderLoans();
  }
}
function renderLoans() {
  const container = document.getElementById('loans-content');
  if (!container) return;
  const all = DATA.loans || [];
  const active = all.filter(l => !l.settled).sort((a, b) => b.date.localeCompare(a.date));
  const settled = all.filter(l => l.settled).sort((a, b) => (b.settledDate || '').localeCompare(a.settledDate || ''));

  const loanCardHTML = (l) => {
    const fromName = DATA.identity === l.from ? 'You' : PEOPLE.find(p => p.id === l.from)?.label || l.from;
    const toName = DATA.identity === l.to ? 'you' : PEOPLE.find(p => p.id === l.to)?.label || l.to;
    const summary = l.settled
      ? `${fromName} paid · settled ${l.settledDate ? formatDateShort(l.settledDate) : ''}`
      : `${fromName} paid · ${toName} owe${DATA.identity === l.to ? '' : 's'}`;
    return `<div class="loan-card ${l.settled ? 'settled' : ''}">
      <div class="loan-note">${escapeHTML(l.note)}</div>
      <div class="loan-date">${formatDateShort(l.date)}</div>
      <div class="loan-summary">${summary}</div>
      <div class="loan-amount">${displayAmount(mainValue(l))}</div>
      ${!l.settled ? `<button class="btn-settle" data-loan-id="${l.id}">Settled ✓</button>` : ''}
    </div>`;
  };

  const activeHTML = active.length
    ? active.map(loanCardHTML).join('')
    : '<div class="empty-state">No open loans between you right now.</div>';

  const settledHTML = settled.length ? `
    <div class="loans-section-title" style="margin-top:20px;">
      <button class="settled-toggle" id="btn-toggle-settled">Done (${settled.length}) ▾</button>
    </div>
    <div class="settled-list hidden" id="settled-list">${settled.map(loanCardHTML).join('')}</div>
  ` : '';

  container.innerHTML = activeHTML + settledHTML;

  container.querySelectorAll('.btn-settle').forEach(btn => {
    btn.addEventListener('click', () => settleLoan(btn.dataset.loanId));
  });
  const toggleBtn = container.querySelector('#btn-toggle-settled');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const list = document.getElementById('settled-list');
      list.classList.toggle('hidden');
      toggleBtn.textContent = list.classList.contains('hidden') ? `Done (${settled.length}) ▾` : `Done (${settled.length}) ▴`;
    });
  }
}

function ringSVG(size, stroke, spent, budget, palette = COLORS) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const pct = budget > 0 ? Math.min(spent / budget, 1) : (spent > 0 ? 1 : 0);
  const overFraction = budget > 0 ? Math.max(0, (spent - budget) / budget) : 0;
  const isOver = budget > 0 && spent > budget;
  const spentLen = circumference * pct;
  const spentColor = isOver ? palette.over : palette.spent;
  const cx = size / 2, cy = size / 2;

  let overflowRing = '';
  if (isOver) {
    const r2 = r + stroke * 0.85;
    const c2 = 2 * Math.PI * r2;
    const overLen = c2 * Math.min(overFraction, 1);
    overflowRing = `<circle cx="${cx}" cy="${cy}" r="${r2}" stroke="${palette.over}" stroke-width="${(stroke * 0.4).toFixed(1)}" fill="none" stroke-linecap="round" stroke-dasharray="${overLen.toFixed(1)} ${c2.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" opacity="0.5"/>`;
  }

  const spentArc = spentLen > 0
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${spentColor}" stroke-width="${stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${spentLen.toFixed(1)} ${circumference.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`
    : '';

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${cx}" cy="${cy}" r="${r}" stroke="${palette.track}" stroke-width="${stroke}" fill="none"/>
    ${spentArc}
    ${overflowRing}
  </svg>`;
}
function ringHTML(size, stroke, spent, budget, centerHTML, palette = COLORS) {
  return `<div class="ring" style="width:${size}px;height:${size}px;">
    ${ringSVG(size, stroke, spent, budget, palette)}
    <div class="ring-center" style="width:${size}px;height:${size}px;">${centerHTML}</div>
  </div>`;
}
function ringCenterHTML(spent, budget, size) {
  const isOver = budget > 0 && spent > budget;
  const amountSize = Math.round(size * 0.145);
  const subSize = Math.round(size * 0.065);
  let sub;
  if (isOver) sub = `${displayAmount(spent - budget)} over budget`;
  else if (budget > 0) sub = `spent of ${displayAmount(budget)}`;
  else sub = 'spent this month';
  return `
    <div class="ring-amount" style="font-size:${amountSize}px;">${displayAmount(spent)}</div>
    <div class="ring-sub" style="font-size:${subSize}px;">${sub}</div>
  `;
}

// One look everywhere (from Pluty v44 and v45): a solid white icon on the category's colour.
// A category made in Settings, or a built in one given another icon there, carries its own.
function categoryArtHTML(cat) {
  const art = CATEGORY_ART[cat.id];
  if (!cat.lineIcon && art) return `<svg viewBox="${art.box}" class="cat-art" fill="currentColor" aria-hidden="true">${art.solid}</svg>`;
  // the key names the drawing; a category that only carries the drawing is matched by it
  const key = cat.iconKey && CUSTOM_ICONS[cat.iconKey] ? cat.iconKey : Object.keys(CUSTOM_ICONS).find(k => CUSTOM_ICONS[k] === cat.icon);
  return customIconSVG(key || 'star');
}
// A category made or recoloured in Settings carries its own tone. The built in ones use their picture's.
function categoryTone(cat) { return cat.tone || (CATEGORY_ART[cat.id] || {}).tone || COLORS.spent; }

// "343,27 €" as markup with the whole part large and the cents and sign smaller.
function splitAmountHTML(text) {
  const i = text.lastIndexOf(',');
  if (i < 0) return escapeHTML(text);
  return `${escapeHTML(text.slice(0, i))}<small>${escapeHTML(text.slice(i))}</small>`;
}

function isoFromParts(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

const VIEWS = ['dashboard', 'expenses', 'category', 'analysis', 'loans', 'tools', 'profile', 'convert'];
// which tab stays lit for a screen that is not itself a tab
const TAB_OF = { category: 'dashboard' };
// The Profile opens from the letter on every tab (Pluty v42, 18 December 2026). Its back arrow
// returns to that tab, and the tab stays lit on the Profile, Settings and Between us.
const TABS = ['dashboard', 'expenses', 'analysis', 'convert'];
const FROM_PROFILE = ['profile', 'tools', 'loans'];
function showView(name) {
  if (name === 'profile' && TABS.includes(state.view)) state.profileFrom = state.view;
  state.view = name;
  // a view missing from an older cached index.html is skipped, so a tab tap never throws
  VIEWS.forEach(v => document.getElementById('view-' + v)?.classList.toggle('hidden', v !== name));
  document.getElementById('app').dataset.view = name;
  const tab = FROM_PROFILE.includes(name) ? (state.profileFrom || 'dashboard') : (TAB_OF[name] || name);
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.view === tab));
  document.getElementById('exp-sticky').classList.add('hidden');
  document.querySelector('.exp-tools').classList.remove('stuck');
  window.scrollTo(0, 0);
  updateCurrencyPills();
  renderLetter();
}
// The letter that opens the Profile, top left on Home, Expenses, Stats and Convert.
// A coloured letter gets the dark ink and a soft white ring, so the button never melts into the sky blue behind it.
// An older cached index.html has only the one on Home, with ids instead of the classes.
function renderLetter() {
  const who = PEOPLE.find(p => p.id === DATA.identity);
  const tone = (who && who.tone) || '';
  document.querySelectorAll('.letter-btn, #btn-settings').forEach(btn => {
    const initial = btn.querySelector('.profile-initial, #profile-initial');
    if (initial) initial.textContent = who ? who.label.charAt(0) : '';
    btn.style.background = tone;
    btn.style.color = tone ? AVATAR_INK : '';
    btn.style.boxShadow = tone ? '0 0 0 2px rgba(255, 255, 255, 0.7)' : '';
  });
}
function renderCurrentView() {
  if (state.view === 'dashboard') renderDashboard();
  else if (state.view === 'expenses') renderExpenses();
  else if (state.view === 'category') renderCategoryView();
  else if (state.view === 'analysis') renderAnalysis();
  else if (state.view === 'loans') renderLoans();
  else if (state.view === 'tools') renderSettings();
  else if (state.view === 'convert') renderConvert();
  else if (state.view === 'profile') renderProfile();
}
function openCategory(catId) {
  state.category = catId;
  showView('category');
  renderCategoryView();
}

// The big ring on Home: the month's house spending against the house budget.
function dialSVG(spent, budget) {
  const size = 220, stroke = 14, r = (size - stroke) / 2, c = 2 * Math.PI * r, m = size / 2;
  const pct = budget > 0 ? Math.min(spent / budget, 1) : 0;
  const tone = budget > 0 && spent > budget ? COLORS.over : '#FFFFFF';
  const arc = pct > 0
    ? `<circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${tone}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(c * pct).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${m} ${m})"/>`
    : '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="rgba(7,22,43,0.35)" stroke-width="${stroke}"/>
    ${arc}
  </svg>`;
}
// The line inside a ring: "spent in November", "spent this week" with its dates under it.
function periodSub(frame) {
  if (frame.period === 'month') return `spent in ${monthLabelShort(frame.start.slice(0, 7))}`;
  const low = (text) => text.charAt(0).toLowerCase() + text.slice(1);
  const dates = low(periodDates(frame));
  return escapeHTML(low(frame.cap)) + (dates ? `<small class="dial-note">${escapeHTML(dates)}</small>` : '');
}

function renderDashboard() {
  const frame = statsCurrentFrame();
  const inMonth = state.statsPeriod === 'month';
  renderPeriod(frame);
  renderLetter();
  const totalSpent = totalFor(expensesIn(frame).filter(e => isHouseCategory(e.category)));
  // with a budget on only some categories, its label names the budget, so it never reads as
  // a sum of the big number
  const facts = budgetFacts();
  // the ring is measured against the budget only in Month: budgets are monthly
  const totalBudget = inMonth && facts ? facts.budget : 0;
  const average = inMonth ? monthPace(periodMonth(), totalSpent).averagePerDay : frame.period === 'day' ? null : periodAverage(frame, totalSpent);
  const averageLabel = frame.period === 'week' && frame.current ? 'Daily average this week' : 'Daily average';
  // the big number is everything spent; the ring, Left and Over count only the categories with a budget
  const counted = totalBudget > 0 ? facts.used : totalSpent;
  const partial = totalBudget > 0 && facts.partial;
  const isOver = totalBudget > 0 && facts.over;
  const pctText = totalBudget > 0 ? Math.round(counted / totalBudget * 100) + '%' : '';
  const heroAmount = displayAmount(totalSpent);
  const leftAmount = facts ? displayAmount(Math.abs(facts.left)) : '';
  const budgeted = CATEGORIES.filter(c => isHouseCategory(c.id) && budgetFor(c.id, periodMonth() || currentMonthKey()) > 0);
  const budgetScope = budgeted.length === 1 ? escapeHTML(budgeted[0].label) : `${budgeted.length} categories`;
  let sub = periodSub(frame);
  // with a budget on only some categories, the line says how much of the budget is used and on what
  if (totalBudget > 0 && partial) sub = `${sub}<small class="dial-note">${displayAmount(counted)} of ${displayAmount(totalBudget)} budget on ${budgetScope}</small>`;
  // over budget: the badge says it and the facts give the amount, so the line only names the budget
  else if (isOver) sub = `of ${displayAmount(totalBudget)}`;
  else if (totalBudget > 0) sub = `${pctText} of ${displayAmount(totalBudget)}`;

  const hero = document.getElementById('overall-wheel');
  // the dial is one button, so its spoken label has to carry the numbers it shows,
  // with a partial budget the percent belongs to the budget line, not to the total
  const spoken = [`${inMonth ? `Spent in ${monthLabel(periodMonth())}` : [frame.cap, periodDates(frame)].filter(Boolean).join(', ')}: ${heroAmount}${pctText && !partial ? `, ${pctText} of the budget` : ''}`];
  if (totalBudget > 0 && partial) spoken.push(`${displayAmount(counted)} of ${displayAmount(totalBudget)} budget on ${budgeted.length === 1 ? budgeted[0].label : `${budgeted.length} categories`}`);
  if (facts) spoken.push(`${facts.label}: ${leftAmount}`);
  if (average !== null && totalSpent > 0) spoken.push(`${averageLabel}: ${displayAmount(average)}`);
  hero.setAttribute('aria-label', spoken.join('. ') + '. Opens the spending breakdown.');
  hero.innerHTML = `
    ${dialSVG(counted, totalBudget)}
    <div class="dial-in">
      <div class="dial-amount ${heroAmount.length > 8 ? 'long' : ''}">${splitAmountHTML(heroAmount)}</div>
      <div class="dial-sub">${sub}</div>
      ${isOver ? OVER_BADGE : ''}
    </div>
  `;
  const factsBox = document.getElementById('home-facts');
  factsBox.innerHTML = `
    ${facts ? `<div><span>${facts.label}</span><strong>${leftAmount}</strong></div>` : ''}
    ${average !== null && totalSpent > 0 ? `<div><span>${averageLabel}</span><strong>${displayAmount(average)}</strong></div>` : ''}
  `;
  // no budget and nothing spent: no empty band under the dial
  factsBox.classList.toggle('hidden', !factsBox.querySelector('div'));

  // today only means something in a period that is still running. In Day the ring already says it
  const todayCard = document.getElementById('today-card');
  const showToday = frame.current && !state.statsPicked && frame.period !== 'day';
  todayCard.classList.toggle('hidden', !showToday);
  if (showToday) renderTodayCard(todayCard);

  const grid = document.getElementById('category-grid');
  grid.innerHTML = '';
  // Under the house boxes, the categories that never count in the house total, each kind in
  // its own section: Apart, then the ones only on this phone (batch B, Debora's picks m-h1 and C)
  const tiles = CATEGORIES.filter(c => isHouseCategory(c.id));
  const section = (title, list) => {
    if (!list.length) return;
    const head = document.createElement('div');
    head.className = 'apart-head';
    head.innerHTML = `<h2>${title}</h2><small>Not in the house total</small>`;
    tiles.push(head, ...list);
  };
  section('Apart', CATEGORIES.filter(c => isApartCategory(c.id)));
  section('Only on my phone', CATEGORIES.filter(c => !isSharedCategory(c.id)));
  // a tile with no budget keeps the room of the budget line when another one has a budget (v44)
  const anyBudget = inMonth && CATEGORIES.some(c => budgetFor(c.id, periodMonth()) > 0);
  tiles.forEach(cat => {
    if (cat.nodeType === 1) { grid.appendChild(cat); return; }
    const spent = totalFor(expensesIn(frame).filter(e => e.category === cat.id));
    const budget = inMonth ? budgetFor(cat.id, periodMonth()) : 0;
    const over = budget > 0 && spent > budget;
    // 7 on a narrow phone (Pluty v45): "420,00 €" lost its sign at 320, so it shows "420 €"
    // on a narrow phone the tile puts its mark above the text, so the figure keeps its cents (Uma)
    const amount = displayAmount(spent, 10);
    const longName = cat.label.length > 11;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'category-card';
    // the category's colour as a full round mark with its white icon, and the budget as a thin
    // line under the name, red with the words when it is passed (Pluty v44)
    card.innerHTML = `
      <span class="cat-mini" style="background:${categoryTone(cat)}">${categoryArtHTML(cat)}</span>
      <span class="cat-text">
        <span class="cat-amount ${amount.length > 8 ? 'long' : ''} ${spent > 0 ? '' : 'zero'}">${amount}</span>
        ${over ? `<span class="cat-over">${displayAmount(spent - budget, 10)} over</span>` : ''}
        <span class="cat-name${longName ? ' long' : ''}">${escapeHTML(cat.label)}</span>
        ${budget > 0 ? `<span class="cat-bar${over ? ' over' : ''}" aria-hidden="true"><i style="width:${Math.round(Math.min(spent / budget, 1) * 100)}%;${over ? '' : `background:${categoryTone(cat)}`}"></i></span>` : (anyBudget ? '<span class="cat-bar none" aria-hidden="true"></span>' : '')}
      </span>
    `;
    // the budget line is hidden from screen readers, so the spoken label carries it (Uma)
    card.setAttribute('aria-label', [cat.label, amount, over ? `${displayAmount(spent - budget)} over budget` : budget > 0 ? `${Math.round((spent / budget) * 100)}% of ${displayAmount(budget)} budget` : ''].filter(Boolean).join(', '));
    card.addEventListener('click', () => openCategory(cat.id));
    grid.appendChild(card);
  });
}

/* ---------- the Expenses tab ---------- */

// One entry in a day: a round mark in the category colour, what it was, who paid and
// how, the amount as paid and its euro value.
// On a category screen the category name is left out of the row: the title says it.
// In a list that is not grouped by day (the biggest expenses in Stats) the row carries its date.
function expenseDayRowEl(e, hideCategory = false, withDate = false) {
  const li = document.createElement('li');
  li.className = 'exp-row';
  const cat = ALL_CATEGORIES.find(c => c.id === e.category);
  const person = PEOPLE.find(p => p.id === (e.paidBy || 'debora'));
  // with no note the title is the category already, so the line under it does not repeat it
  const catLabel = [withDate ? formatDateShort(e.date) : '', cat && !hideCategory && ownNote(e) ? cat.label : ''].filter(Boolean).join(' · ');
  const details = expenseDetails(e);
  const paid = [person ? person.label : '', e.payment === 'cash' ? 'cash' : ''].filter(Boolean).join(', ');
  const detail = [catLabel, paid].filter(Boolean).join(' · ');
  const eurNote = e.currency !== mainCurrency() ? `<small>&asymp; ${mainMoney(mainValue(e))}</small>` : '';
  li.innerHTML = `
    <button type="button">
      <span class="exp-mark" style="background:${cat ? categoryTone(cat) : COLORS.track}">${cat ? categoryArtHTML(cat) : ''}</span>
      <span class="exp-main"><b>${escapeHTML(expenseTitle(e))}</b><small><span class="c">${escapeHTML(catLabel)}</span><span class="w">${escapeHTML(catLabel && paid ? ' · ' : '')}${escapeHTML(paid)}</span></small>${details ? `<span class="exp-details">${escapeHTML(details)}</span>` : ''}</span>
      <span class="exp-amt"><b>${formatMoney(e.amount, e.currency)}</b>${eurNote}</span>
    </button>
  `;
  const btn = li.querySelector('button');
  // set as an attribute value, never written into the markup: escapeHTML leaves quotes alone
  const spoken = ['Edit ' + expenseTitle(e), detail, details ? 'note: ' + details : '', formatMoney(e.amount, e.currency)];
  if (e.currency !== mainCurrency()) spoken.push('about ' + mainMoney(mainValue(e)));
  btn.setAttribute('aria-label', spoken.filter(Boolean).join(', '));
  btn.addEventListener('click', () => openEditModal(e.id));
  return li;
}

function renderExpenseFilters() {
  const box = document.getElementById('exp-filters');
  const chip = (group, value, label) =>
    `<button type="button" class="exp-chip" data-group="${group}" data-value="${value}" aria-pressed="${state[group] === value}">${escapeHTML(label)}</button>`;
  box.innerHTML = `
    <div class="exp-chip-row"><span>Paid with</span>${chip('expPay', 'all', 'All')}${chip('expPay', 'card', 'Card')}${chip('expPay', 'cash', 'Cash')}</div>
    <div class="exp-chip-row"><span>Paid by</span>${chip('expWho', 'all', 'Everyone')}${PEOPLE.map(p => chip('expWho', p.id, p.label)).join('')}</div>
  `;
  box.querySelectorAll('.exp-chip').forEach(b => b.addEventListener('click', () => {
    state[b.dataset.group] = b.dataset.value;
    renderExpenses();
  }));
  box.classList.toggle('hidden', !state.expFiltersOpen);
  const filtering = state.expPay !== 'all' || state.expWho !== 'all';
  const btn = document.getElementById('btn-filter');
  btn.classList.toggle('on', filtering);
  btn.setAttribute('aria-expanded', String(state.expFiltersOpen));
  btn.setAttribute('aria-label', filtering ? 'Filters, some are on' : 'Filters');
}

function renderExpenses() {
  const frame = statsCurrentFrame();
  const inMonth = state.statsPeriod === 'month';
  const month = inMonth ? monthLabelShort(periodMonth()) : '';
  const cap = inMonth ? `Spent in ${month}` : frame.cap;
  const dates = periodDates(frame);
  renderPeriod(frame);
  const all = expensesByDay(frame);
  const total = all.reduce((sum, d) => sum + d.total, 0);
  const count = all.reduce((n, d) => n + d.items.length, 0);
  const amount = displayAmount(total);
  document.getElementById('exp-hero').innerHTML = `
    <div class="exp-cap">${escapeHTML(cap)}${dates ? `<small class="exp-dates">${escapeHTML(dates)}</small>` : ''}</div>
    <div class="exp-amount ${amount.length > 9 ? 'long' : ''}">${splitAmountHTML(amount)}</div>
    <span class="exp-pill">${count === 1 ? '1 expense' : `${count} expenses`}</span>
  `;
  renderExpenseFilters();

  const holder = document.getElementById('expenses-days');
  holder.innerHTML = '';
  const filtering = state.expPay !== 'all' || state.expWho !== 'all';
  const days = filtering ? expensesByDay(frame, state.expPay, state.expWho) : all;
  // the small bar that appears after scrolling always matches the list under it:
  // the month (or the filters) until the first day reaches it, then the day under it
  const sticky = document.getElementById('exp-sticky');
  sticky.dataset.amount = amount;
  sticky.dataset.cap = cap;
  if (filtering) {
    const fTotal = days.reduce((sum, d) => sum + d.total, 0);
    const fCount = days.reduce((n, d) => n + d.items.length, 0);
    sticky.dataset.amount = displayAmount(fTotal);
    sticky.dataset.cap = `${fCount === 1 ? '1 expense' : `${fCount} expenses`} with these filters`;
    const sumEl = document.createElement('div');
    sumEl.className = 'exp-sum';
    sumEl.innerHTML = `<span>${fCount === 1 ? '1 expense' : `${fCount} expenses`} with these filters</span><strong>${displayAmount(fTotal)}</strong>`;
    holder.appendChild(sumEl);
  }
  if (days.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'exp-empty';
    // "yet" only fits a period that is still running
    empty.textContent = filtering ? 'No expense matches these filters.' : !inMonth ? 'No expenses for the house in this period. Tap + to add one.' : frame.current ? `No expenses for the house in ${month} yet. Tap + to add one.` : `No expenses for the house in ${month}. Tap + to add one.`;
    holder.appendChild(empty);
  }
  days.forEach(day => {
    const head = document.createElement('div');
    head.className = 'exp-day-head';
    head.innerHTML = `<h2>${dayLabel(day.date)}</h2><span>${displayAmount(day.total)}</span>`;
    head.dataset.amount = displayAmount(day.total);
    head.dataset.label = dayLabel(day.date);
    holder.appendChild(head);
    const ul = document.createElement('ul');
    ul.className = 'exp-day';
    day.items.forEach(e => ul.appendChild(expenseDayRowEl(e)));
    holder.appendChild(ul);
  });

  stickyFollowsDay();
  if (typeof isSearching === 'function' && isSearching()) renderSearch();
}

// While the list scrolls, the small bar shows the day that has reached it, with that day's total.
// The heading of that day hides while it slides under the bar, so the day never shows twice.
function stickyFollowsDay() {
  const sticky = document.getElementById('exp-sticky');
  const heads = document.querySelectorAll('#expenses-days .exp-day-head');
  heads.forEach(h => h.classList.remove('under'));
  let head = null;
  if (!sticky.classList.contains('hidden')) {
    // the stuck search row covers the list below the bar, so a day counts once it passes that row
    const tools = document.querySelector('.exp-tools');
    const cover = tools && tools.classList.contains('stuck') ? tools : sticky;
    const line = cover.getBoundingClientRect().bottom + 1;
    heads.forEach(h => { if (h.offsetParent && h.getBoundingClientRect().top <= line) head = h; });
  }
  if (head) head.classList.add('under');
  document.getElementById('exp-sticky-amount').textContent = head ? head.dataset.amount : sticky.dataset.amount;
  document.getElementById('exp-sticky-cap').textContent = head ? head.dataset.label : sticky.dataset.cap;
}

function wireExpenses() {
  document.getElementById('btn-filter').addEventListener('click', () => { state.expFiltersOpen = !state.expFiltersOpen; renderExpenseFilters(); });
  document.getElementById('exp-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  // once the big number has scrolled away, a small bar keeps the total and a way back up
  window.addEventListener('scroll', () => {
    if (state.view !== 'expenses') return;
    const hero = document.getElementById('exp-hero');
    const gone = hero.getBoundingClientRect().bottom < 0;
    document.getElementById('exp-sticky').classList.toggle('hidden', !gone);
    document.querySelector('.exp-tools').classList.toggle('stuck', gone);
    stickyFollowsDay();
  }, { passive: true });
}

// A day with spending is always clearly taller than an empty day, so a cheap day
// and a day with nothing never look the same next to one large bill.
function barHeight(day, max) {
  if (day.isFuture || day.total <= 0) return 3;
  return Math.max(9, Math.round(day.total / max * 32));
}
// Today's house spending and this week as bars. The entries stay folded away until
// the line under the total is tapped, so a busy day never pushes the categories down.
function renderTodayCard(card) {
  const list = sharedExpensesOn(todayISO());
  const total = totalFor(list);
  const week = currentWeek();
  const max = Math.max(...week.map(d => d.total), 1);
  const open = state.todayOpen && list.length > 0;
  const countLabel = `${open ? 'Hide' : 'See'} ${list.length === 1 ? '1 expense' : `the ${list.length} expenses`}`;
  card.innerHTML = `
    <div class="today-head">
      <div>
        <h2 class="today-title"><i></i>Today</h2>
        <div class="today-amount">${displayAmount(total)}</div>
      </div>
      <div class="week-bars" role="img" aria-label="House spending this week, day by day">
        ${week.map(d => `<div class="${d.isToday ? 'now' : d.isFuture ? 'off' : ''}"><i style="height:${barHeight(d, max)}px"></i><span>${d.letter}</span></div>`).join('')}
      </div>
    </div>
    ${list.length === 0
      ? '<p class="today-empty">Nothing spent for the house today.</p>'
      : `<button type="button" class="today-toggle" aria-expanded="${open}">
          <span>${countLabel}</span>
          <svg viewBox="0 0 24 24" class="icon"><path d="${open ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'}"/></svg>
        </button>`}
    <ul class="today-list${open ? '' : ' hidden'}"></ul>
  `;
  const toggle = card.querySelector('.today-toggle');
  if (toggle) toggle.addEventListener('click', () => { state.todayOpen = !state.todayOpen; renderTodayCard(card); });
  if (open) {
    const listEl = card.querySelector('.today-list');
    sortNewestFirst(list).forEach(e => listEl.appendChild(todayRowEl(e)));
  }
}
function todayRowEl(e) {
  const li = document.createElement('li');
  li.className = 'today-row';
  const cat = ALL_CATEGORIES.find(c => c.id === e.category);
  const eurNote = e.currency !== mainCurrency() ? `<small>&asymp; ${mainMoney(mainValue(e))}</small>` : '';
  // a real button, so it is announced and focusable, not only tappable
  li.innerHTML = `
    <button type="button">
      <span class="today-note">${escapeHTML(expenseTitle(e))}<small>${cat && ownNote(e) ? cat.label : ''}</small></span>
      <strong>${formatMoney(e.amount, e.currency)}${eurNote}</strong>
      <svg viewBox="0 0 24 24" class="icon today-chevron" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </button>
  `;
  const btn = li.querySelector('button');
  // The spoken label is set as an attribute value, never written into the markup:
  // escapeHTML does not escape quotes, so a note with a quote would break out of it.
  const spoken = ['Edit ' + expenseTitle(e), cat && ownNote(e) ? cat.label : '', formatMoney(e.amount, e.currency)];
  if (e.currency !== mainCurrency()) spoken.push('about ' + mainMoney(mainValue(e)));
  btn.setAttribute('aria-label', spoken.filter(Boolean).join(', '));
  btn.addEventListener('click', () => openEditModal(e.id));
  return li;
}

// One category, in the shape of the Expenses tab: the ring in the category's own colour,
// three quiet figures, then one box per day. Adding goes through the plus button, which
// opens the Add sheet with this category already chosen.
function renderCategoryView() {
  const cat = CATEGORIES.find(c => c.id === state.category);
  document.getElementById('category-title').textContent = cat.label;
  const frame = statsCurrentFrame();
  const inMonth = state.statsPeriod === 'month';
  const list = sortNewestFirst(expensesIn(frame).filter(e => e.category === cat.id));
  const spent = totalFor(list);
  // the personal category has its own budget and never the house one
  const facts = budgetFacts(cat.id);
  const budget = inMonth && facts ? facts.budget : 0;
  const isOver = budget > 0 && spent > budget;
  const amount = displayAmount(spent);
  const month = inMonth ? monthLabelShort(periodMonth()) : '';

  let sub = periodSub(frame);
  if (isOver) sub = `of ${displayAmount(budget)}`;
  else if (budget > 0) sub = `${Math.round((spent / budget) * 100)}% of ${displayAmount(budget)}`;
  const wheel = document.getElementById('category-wheel');
  wheel.innerHTML = `<div class="ring cat-ring" style="width:188px;height:188px;">
    ${ringSVG(188, 13, inMonth ? spent : 0, budget, { ...COLORS, spent: categoryTone(cat) })}
    <div class="dial-in">
      <div class="dial-amount ${amount.length > 8 ? 'long' : ''}">${splitAmountHTML(amount)}</div>
      <div class="dial-sub">${sub}</div>
      ${isOver ? OVER_BADGE : ''}
    </div>
  </div>`;
  wheel.setAttribute('role', 'img');
  wheel.setAttribute('aria-label', `${cat.label}, ${amount}, ${isOver ? 'over budget, ' : ''}${sub.replace('<small class="dial-note">', ', ').replace('</small>', '')}`);

  const cardTotal = totalFor(list.filter(e => e.payment === 'card'));
  const cashTotal = totalFor(list.filter(e => e.payment === 'cash'));
  document.getElementById('category-facts').innerHTML = `
    ${facts ? `<div><span>${facts.label}</span><strong>${displayAmount(Math.abs(facts.left))}</strong></div>` : ''}
    <div><span>Card</span><strong>${displayAmount(cardTotal)}</strong></div>
    <div><span>Cash</span><strong>${displayAmount(cashTotal)}</strong></div>
  `;

  const holder = document.getElementById('category-days');
  holder.innerHTML = '';
  if (list.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'exp-empty';
    // "yet" only fits a month that is still running
    empty.textContent = !inMonth ? `Nothing in ${cat.label} in this period.` : frame.current ? `Nothing in ${cat.label} in ${month} yet.` : `Nothing in ${cat.label} in ${month}.`;
    holder.appendChild(empty);
    return;
  }
  let ul = null, lastDate = null;
  list.forEach(e => {
    if (e.date !== lastDate) {
      lastDate = e.date;
      const dayTotal = totalFor(list.filter(x => x.date === e.date));
      const head = document.createElement('div');
      head.className = 'exp-day-head';
      head.innerHTML = `<h2>${dayLabel(e.date)}</h2><span>${displayAmount(dayTotal)}</span>`;
      holder.appendChild(head);
      ul = document.createElement('ul');
      ul.className = 'exp-day';
      holder.appendChild(ul);
    }
    ul.appendChild(expenseDayRowEl(e, true));
  });
}

function expenseRowEl(e) {
  const li = document.createElement('li');
  li.className = 'expense-row';
  const payIcon = e.payment === 'cash' ? PAY_ICONS.cash : PAY_ICONS.card;
  const eurNote = e.currency !== mainCurrency() ? `<div class="ex-eur-note">&asymp; ${mainMoney(mainValue(e))}</div>` : '';
  li.innerHTML = `
    <div class="ex-pay"><svg viewBox="0 0 24 24" class="icon"><path d="${payIcon}"/></svg></div>
    <div class="ex-main">
      <div class="ex-note">${escapeHTML(expenseTitle(e))}</div>
      <div class="ex-date">${formatDateShort(e.date)}</div>
    </div>
    <div class="ex-amount-wrap">
      <div class="ex-amount">${formatMoney(e.amount, e.currency)}</div>
      ${eurNote}
    </div>
  `;
  li.addEventListener('click', () => openEditModal(e.id));
  return li;
}

// The Stats tab (renderAnalysis) lives in stats.js.

function buildWhoPaidCard(span) {
  const sharedIds = new Set(CATEGORIES.filter(c => isHouseCategory(c.id)).map(c => c.id));
  const list = expensesIn(span).filter(e => sharedIds.has(e.category));
  const totals = {};
  PEOPLE.forEach(p => { totals[p.id] = 0; });
  list.forEach(e => { totals[e.paidBy] = (totals[e.paidBy] || 0) + mainValue(e); });
  const total = PEOPLE.reduce((sum, p) => sum + totals[p.id], 0);

  const segments = total > 0
    ? PEOPLE.map((p, i) => `<div class="who-paid-segment ${'abcd'.charAt(i) || 'd'}" style="width:${((totals[p.id] / total) * 100).toFixed(1)}%;"></div>`).join('')
    : '<div class="who-paid-segment empty"></div>';

  const stats = PEOPLE.map((p, i) => `
    <div class="who-paid-stat"><span class="who-paid-dot ${'abcd'.charAt(i) || 'd'}"></span>${escapeHTML(p.label)}: <strong>${mainMoney(totals[p.id])}</strong></div>
  `).join('');

  return `
    <div class="who-paid-card">
      <h3>Who paid for the house</h3>
      <div class="who-paid-bar">${segments}</div>
      <div class="who-paid-stats">${stats}</div>
    </div>
  `;
}

function buildSpendSummaryHTML(span) {
  const rows = CATEGORIES.filter(c => isHouseCategory(c.id)).map(cat => {
    const list = expensesIn(span).filter(e => e.category === cat.id);
    const spent = totalFor(list);
    const byPerson = {};
    PEOPLE.forEach(p => { byPerson[p.id] = 0; });
    list.forEach(e => { byPerson[e.paidBy] = (byPerson[e.paidBy] || 0) + mainValue(e); });
    const split = PEOPLE.map(p => `${escapeHTML(p.label)} ${displayAmount(byPerson[p.id])}`).join(' &middot; ');
    return `
      <div class="summary-row">
        <div class="summary-row-top">
          <span class="summary-row-label"><span class="set-mark" style="background:${categoryTone(cat)}">${categoryArtHTML(cat)}</span>${escapeHTML(cat.label)}</span>
          <span class="summary-row-amount">${displayAmount(spent)}</span>
        </div>
        <div class="summary-row-split">${split}</div>
      </div>
    `;
  }).join('');

  return `${buildWhoPaidCard(span)}<div class="summary-list">${rows}</div>`;
}

function openSpendSummary() {
  document.getElementById('spend-summary-title').textContent = state.statsPeriod === 'month' ? `Spent in ${monthLabel(periodMonth())}` : statsCurrentFrame().cap;
  document.getElementById('spend-summary-content').innerHTML = buildSpendSummaryHTML(statsCurrentFrame());
  document.getElementById('modal-spend-summary').classList.remove('hidden');
}

// A tap on a tile or a toggle means the typing is done: the keyboard goes down so the
// rest of the sheet and the save button are in view again.
function dropKeyboard() {
  const el = document.activeElement;
  if (el && el.tagName === 'INPUT' && el.type !== 'date') el.blur();
}
function wireToggleGroup(id) {
  document.querySelectorAll(`#${id} .toggle-btn`).forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll(`#${id} .toggle-btn`).forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      dropKeyboard();
      if (id === 'quick-currency') updateConversion('quick');
      if (id === 'edit-currency') updateConversion('edit');
    });
  });
}
function setActiveToggle(id, value) {
  const buttons = Array.from(document.querySelectorAll(`#${id} .toggle-btn`));
  buttons.forEach(b => b.classList.toggle('active', b.dataset.value === value));
  // a value that is no longer offered (a currency switched off) falls back to the first choice
  if (buttons.length && !buttons.some(b => b.classList.contains('active'))) buttons[0].classList.add('active');
}
// Builds the buttons of a toggle from a list, so currencies and people follow Settings.
// `extra` adds one more choice for this time only: the currency of an old expense that is
// no longer switched on must still be shown when that expense is edited.
function fillToggle(id, items, extra) {
  const el = document.getElementById(id);
  if (!el) return;
  const keep = getActiveToggle(id);
  const list = extra && !items.some(i => i.value === extra) ? items.concat([{ value: extra, label: extra }]) : items;
  el.innerHTML = '';
  list.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toggle-btn';
    btn.dataset.value = item.value;
    btn.textContent = item.label;
    el.appendChild(btn);
  });
  wireToggleGroup(id);
  setActiveToggle(id, keep);
}
// The people offered under "Paid by". A stand in for a removed payer is offered only on
// the expense that still names them, so an edit keeps the payer it had.
function peopleChoices(keepId) {
  return PEOPLE.filter(p => !p.orphan || p.id === keepId).map(p => ({ value: p.id, label: p.label }));
}
function currencyChoices() {
  return activeCurrencies().map(code => ({ value: code, label: code }));
}
function renderChoiceToggles() {
  // The Edit sheet may be open on an old expense whose currency was switched off, or whose
  // payer was removed. This runs whenever data arrives from the other phone, so that sheet
  // must keep the choice it shows, or a save would quietly change the expense.
  const editing = !document.getElementById('modal-edit').classList.contains('hidden');
  const keepCurrency = editing ? getActiveToggle('edit-currency') : null;
  const keepPayer = editing ? getActiveToggle('edit-paidby') : null;
  ['quick-currency', 'loan-currency'].forEach(id => fillToggle(id, currencyChoices()));
  fillToggle('edit-currency', currencyChoices(), keepCurrency);
  fillToggle('quick-paidby', peopleChoices());
  fillToggle('edit-paidby', peopleChoices(keepPayer), keepPayer);
  // one currency only: the amount box has nothing to choose, so the toggle steps aside
  document.querySelectorAll('.amt-cur').forEach(el => el.classList.toggle('hidden', activeCurrencies().length < 2));
  // the line under the amount keeps its room only where another currency can be chosen
  document.querySelectorAll('.amt-row').forEach(el => el.classList.toggle('multi', activeCurrencies().length > 1));
  // with four currencies the toggle takes a row of its own, so a long amount stays fully in view
  document.querySelectorAll('.amt-row').forEach(el => el.classList.toggle('stack', activeCurrencies().length > 3));
}
function getActiveToggle(id) {
  const el = document.querySelector(`#${id} .toggle-btn.active`) || document.querySelector(`#${id} .toggle-btn`);
  return el ? el.dataset.value : null;
}

function renderCategoryChips(containerId, selectedId) {
  const wrap = document.getElementById(containerId);
  wrap.innerHTML = '';
  CATEGORIES.forEach(cat => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip tile' + (cat.id === selectedId ? ' active' : '');
    chip.dataset.value = cat.id;
    chip.setAttribute('aria-pressed', cat.id === selectedId ? 'true' : 'false');
    // the same round mark as in the Expenses list, with the name always written under it
    chip.innerHTML = `<span class="tile-mark" style="background:${categoryTone(cat)}">${categoryArtHTML(cat)}</span><b${hasLongWord(cat.label) ? ' class="long"' : ''}>${escapeHTML(cat.label)}</b>`;
    chip.addEventListener('click', () => {
      wrap.querySelectorAll('.chip').forEach(c => { c.classList.remove('active'); c.setAttribute('aria-pressed', 'false'); });
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');
      dropKeyboard();
    });
    wrap.appendChild(chip);
  });
}
function getSelectedChip(containerId) {
  const active = document.querySelector(`#${containerId} .chip.active`);
  return active ? active.dataset.value : null;
}

let toastTimer = null;
// `action` ({ label, run }) adds one button to the message, as Undo after a delete (Pluty v45).
function showToast(msg, ms = 2500, action = null) {
  const el = document.getElementById('toast');
  el.textContent = '';
  const text = document.createElement('span');
  text.textContent = msg;
  el.appendChild(text);
  el.classList.toggle('has-action', !!action);
  if (action) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action';
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      clearTimeout(toastTimer);
      el.classList.add('hidden');
      action.run();
    }, { once: true });
    el.appendChild(btn);
  }
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
}

// The date the Add sheet opens on. Today, except when the screen shows an older day, week or
// month (Pluty v42, v43): then that day, or the last day of that week or month, so an expense
// added for October stays in October. A year, picked dates, Convert and the Profile give today.
function addSheetDate() {
  const shown = ['dashboard', 'expenses', 'analysis', 'category'].includes(state.view);
  if (!shown || state.statsPicked || !['day', 'week', 'month'].includes(state.statsPeriod) || state.statsOffset >= 0) return todayISO();
  const end = statsCurrentFrame().end;
  return end > todayISO() ? todayISO() : end;
}
// The Add sheet says so when the date is not today (v43): the date lights up, one line names
// the day and so does the Save button. Someone who went back to October sees it before saving.
// An older cached index.html has no line and no id on the button: then only the date lights up.
function renderDateNote() {
  const input = document.getElementById('quick-date');
  const iso = input.value;
  const today = todayISO();
  const other = !!iso && iso !== today;
  const date = other ? statsDate(iso).toLocaleDateString('en-GB', iso.slice(0, 4) !== today.slice(0, 4) ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' }) : '';
  input.classList.toggle('not-today', other);
  const note = document.getElementById('quick-date-note');
  if (note) {
    note.classList.toggle('hidden', !other);
    note.textContent = other ? `Not today. This expense goes on ${date}.` : '';
  }
  const save = document.getElementById('quick-save');
  if (save) save.textContent = other ? `Save on ${date}` : 'Save expense';
}
// The note sits behind the arrow inside "What was it?" (her pick B, 18 Dec 2026): closed by
// default so the sheet stays short, open in Edit when the expense has one.
function setNoteOpen(prefix, open) {
  const btn = document.getElementById(`${prefix}-note-toggle`);
  const box = document.getElementById(`${prefix}-details`);
  if (!btn || !box) return; // an older cached page has no note field
  box.classList.toggle('hidden', !open);
  btn.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Hide the note' : box.value.trim() ? 'Show the note' : 'Add a note');
}
function noteValue(prefix) {
  const box = document.getElementById(`${prefix}-details`);
  return box ? box.value.trim() : '';
}
function openQuickAdd() {
  if (typeof cancelVoice === 'function') cancelVoice();
  document.getElementById('form-quick-add').reset();
  setNoteOpen('quick', false);
  document.getElementById('quick-date').value = addSheetDate();
  renderDateNote();
  renderCategoryChips('quick-category-chips', null);
  setActiveToggle('quick-payment', 'card');
  setActiveToggle('quick-currency', DATA.lastCurrency || mainCurrency());
  setActiveToggle('quick-paidby', DATA.identity);
  updateConversion('quick');
  document.getElementById('modal-add').classList.remove('hidden');
}
function closeQuickAdd() {
  if (typeof cancelVoice === 'function') cancelVoice();
  document.getElementById('modal-add').classList.add('hidden');
  addClosedAt = sinceOpen();
}
// Save and the + button stand on the same spot: the second tap of a double tap on Save must
// not open a new sheet (Pluty v45). A clock that only moves forward.
let addClosedAt = -Infinity;
const ADD_REOPEN_GAP = 700;
function sinceOpen() { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); }

function openLoanModal() {
  const fromWrap = document.getElementById('loan-from-chips');
  fromWrap.innerHTML = '';
  PEOPLE.forEach(p => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip' + (p.id === DATA.identity ? ' active' : '');
    chip.dataset.value = p.id;
    chip.textContent = p.label;
    chip.addEventListener('click', () => {
      fromWrap.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
    });
    fromWrap.appendChild(chip);
  });
  document.getElementById('loan-note').value = '';
  document.getElementById('loan-amount').value = '';
  document.getElementById('loan-date').value = todayISO();
  setActiveToggle('loan-currency', DATA.lastCurrency || mainCurrency());
  document.getElementById('modal-add-loan').classList.remove('hidden');
  document.getElementById('loan-note').focus();
}
function closeLoanModal() {
  document.getElementById('modal-add-loan').classList.add('hidden');
}

function openEditModal(id) {
  const e = DATA.expenses.find(x => x.id === id);
  if (!e) return;
  state.editingId = id;
  document.getElementById('edit-note').value = ownNote(e);
  const details = expenseDetails(e);
  const box = document.getElementById('edit-details');
  if (box) box.value = details;
  setNoteOpen('edit', !!details);
  document.getElementById('edit-amount').value = e.amount;
  document.getElementById('edit-date').value = e.date;
  renderCategoryChips('edit-category-chips', e.category);
  setActiveToggle('edit-payment', e.payment);
  fillToggle('edit-currency', currencyChoices(), e.currency);
  setActiveToggle('edit-currency', e.currency);
  fillToggle('edit-paidby', peopleChoices(e.paidBy));
  setActiveToggle('edit-paidby', e.paidBy || DATA.identity);
  updateConversion('edit');
  document.getElementById('modal-edit').classList.remove('hidden');
}
function closeEditModal() {
  document.getElementById('modal-edit').classList.add('hidden');
  state.editingId = null;
}

// The Budgets sheet works on one month at a time. It opens on the month on screen in Home,
// Expenses or Stats, and on this month when the dates are a year or picked ones.
// Figures typed for a month and not saved yet are kept while the sheet is open, so a look at
// another month never loses them.
const budgetSheet = { month: null, mode: 'on', drafts: {}, shown: null };
function openBudgetsModal() {
  renderExchangeRateDisplay();
  // one title, one job, as in Pluty: the rates are shown and updated in Settings, and Save stays
  // in reach. An older cached index.html keeps the sheet it has.
  const title = document.getElementById('budgets-title');
  if (title) {
    title.textContent = 'Monthly budgets';
    document.querySelector('#modal-budgets .modal-subheading').classList.add('hidden');
    document.getElementById('exchange-rate-display').classList.add('hidden');
  }
  budgetSheet.drafts = {};
  showBudgetMonth(periodMonth() || currentMonthKey());
  document.getElementById('modal-budgets').classList.remove('hidden');
}
// The month in a sentence: its name alone in the year we are in, with the year otherwise.
function budgetMonthName(key) {
  const [y, m] = key.split('-').map(Number);
  return y === new Date().getFullYear() ? new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long' }) : monthLabel(key);
}
// The arrows of the sheet go back to the first month with an expense or a budget, and a year ahead.
function budgetMonthSpan() {
  const now = currentMonthKey();
  const first = DATA.expenses.reduce((min, e) => (e.date.slice(0, 7) < min ? e.date.slice(0, 7) : min), now);
  const saved = Object.keys({ ...DATA.budgetMonths, ...DATA.personalBudgetMonths }).filter(k => k !== BUDGET_START).sort()[0];
  return { first: saved && saved < first ? saved : first, last: shiftMonth(now, 12) };
}
// What the line under the month says: a finished month in red, a month that follows another
// one, or what Save will do.
function budgetNote(month, mode) {
  const name = budgetMonthName(month);
  if (month < currentMonthKey()) return { warn: true, text: `${name} is over. A change here changes its result.` };
  const from = DATA.budgetMonths[month] ? null : budgetSource(month);
  if (from && from !== BUDGET_START) return { warn: false, text: `${name} has no budgets yet, so it uses ${budgetMonthName(from)}’s.` };
  return { warn: false, text: mode === 'only' ? `These budgets are for ${name} only.` : `These budgets start in ${name}.` };
}
function showBudgetMonth(month) {
  const span = budgetMonthSpan();
  budgetSheet.month = month < span.first ? span.first : month > span.last ? span.last : month;
  const own = DATA.budgetMonths[budgetSheet.month] || DATA.personalBudgetMonths[budgetSheet.month];
  const past = budgetSheet.month < currentMonthKey();
  const draft = budgetSheet.drafts[budgetSheet.month];
  // a finished month is changed alone, so the months after it keep their result
  const savedMode = past || (own && own.only) ? 'only' : 'on';
  budgetSheet.mode = past ? 'only' : draft ? draft.mode : savedMode;
  budgetSheet.shown = { mode: savedMode, values: {} };
  const wrap = document.getElementById('budget-fields');
  wrap.innerHTML = '';
  CATEGORIES.forEach(cat => {
    const saved = String(Math.round(budgetFor(cat.id, budgetSheet.month) * 100) / 100 || '');
    const row = document.createElement('div');
    row.className = 'budget-field';
    row.innerHTML = `
      <label for="budget-${cat.id}">${escapeHTML(cat.label)}</label>
      <span class="setup-money"><input type="number" id="budget-${cat.id}" min="0" step="any" inputmode="decimal" value="${escapeHTML(draft ? draft.values[cat.id] || '' : saved)}"><i aria-hidden="true">${mainCurrency()}</i></span>
    `;
    wrap.appendChild(row);
    budgetSheet.shown.values[cat.id] = saved;
  });
  // an older cached index.html has no month pill in this sheet: it then works on this month, like before
  const label = document.getElementById('budget-month-label');
  if (!label) return;
  label.textContent = monthLabelShort(budgetSheet.month);
  [['budget-prev', -1, 'Previous month', budgetSheet.month > span.first], ['budget-next', 1, 'Next month', budgetSheet.month < span.last]].forEach(([id, dir, word, open]) => {
    const btn = document.getElementById(id);
    btn.disabled = !open;
    btn.setAttribute('aria-label', `${word}, ${monthLabel(shiftMonth(budgetSheet.month, dir))}`);
  });
  // a finished month shows the only choice it has
  const short = monthLabelShort(budgetSheet.month);
  const onBtn = document.querySelector('#budget-mode [data-value="on"]');
  onBtn.disabled = past;
  onBtn.textContent = `${short} on`;
  document.querySelector('#budget-mode [data-value="only"]').textContent = `Only ${short}`;
  showBudgetMode();
}
// Keeps what is typed for the month on screen when it differs from what is saved. True when it does.
function keepBudgetDraft() {
  const values = {};
  CATEGORIES.forEach(cat => { const el = document.getElementById(`budget-${cat.id}`); values[cat.id] = el ? String(el.value).trim() : ''; });
  const same = budgetSheet.mode === budgetSheet.shown.mode && CATEGORIES.every(cat => (parseFloat(values[cat.id]) || 0) === (parseFloat(budgetSheet.shown.values[cat.id]) || 0));
  if (same) delete budgetSheet.drafts[budgetSheet.month];
  else budgetSheet.drafts[budgetSheet.month] = { mode: budgetSheet.mode, values };
  return !same;
}
// An arrow of the sheet: the month left behind keeps its typed figures and says it is not saved.
function stepBudgetMonth(dir) {
  const from = budgetSheet.month;
  const unsaved = keepBudgetDraft();
  showBudgetMonth(shiftMonth(from, dir));
  if (unsaved && budgetSheet.month !== from) showToast(`${budgetMonthName(from)} not saved yet`);
}
function showBudgetMode() {
  document.querySelectorAll('#budget-mode .toggle-btn').forEach(b => {
    const on = b.dataset.value === budgetSheet.mode;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  const el = document.getElementById('budget-note');
  if (!el) return;
  const note = budgetNote(budgetSheet.month, budgetSheet.mode);
  el.textContent = note.text;
  el.classList.toggle('warn', note.warn);
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  // A home screen PWA on iOS often resumes from a snapshot instead of reloading, so
  // a deployed change can sit there for days: the new worker installs but the page
  // on screen keeps its old HTML. Reloading once the new worker takes control makes
  // the app pick up its own updates without anyone force quitting anything.
  let reloadingForUpdate = false;
  // From Pluty (14 October 2026), ported 18 December 2026: the first install takes control with
  // nothing to update, and an update never reloads under an open sheet or the identity screen,
  // so an expense half typed is never lost. It waits until the app is opened again.
  const hadController = !!navigator.serviceWorker.controller;
  let reloadLater = false;
  const busy = () => !!document.querySelector('.modal-overlay:not(.hidden)') || !document.getElementById('identity-setup').classList.contains('hidden');
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadingForUpdate || !hadController) return;
    if (busy()) { reloadLater = true; return; }
    reloadingForUpdate = true;
    window.location.reload();
  });
  document.addEventListener('visibilitychange', () => {
    if (reloadLater && document.visibilityState === 'visible' && !busy()) { reloadingForUpdate = true; window.location.reload(); }
  });

  navigator.serviceWorker.register('sw.js')
    .then(reg => { reg.update().catch(() => {}); })
    .catch(() => {});
}

function showIdentitySetup() {
  document.getElementById('identity-setup').classList.remove('hidden');
  document.querySelectorAll('#identity-setup .identity-btn').forEach(btn => {
    btn.addEventListener('click', () => chooseIdentity(btn.dataset.value));
  });
}
function chooseIdentity(value) {
  DATA.identity = value;
  saveData();
  applySettings();
  document.getElementById('identity-setup').classList.add('hidden');
  finishInit();
}

function init() {
  if (!DATA.identity) {
    showIdentitySetup();
    return;
  }
  finishInit();
}

function finishInit() {
  wireToggleGroup('quick-payment');
  wireToggleGroup('edit-payment');
  renderChoiceToggles();
  document.querySelectorAll('.currency-pill').forEach(pill => pill.addEventListener('click', toggleDisplayCurrency));
  updateCurrencyPills();

  document.getElementById('btn-back').addEventListener('click', () => { showView('dashboard'); renderDashboard(); });
  document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => { showView(btn.dataset.view); renderCurrentView(); }));

  document.getElementById('fab-add').addEventListener('click', () => {
    if (sinceOpen() - addClosedAt < ADD_REOPEN_GAP) return;
    if (state.view === 'loans') openLoanModal();
    else openQuickAdd();
    // from inside a category, that category is already chosen
    if (state.view === 'category') renderCategoryChips('quick-category-chips', state.category);
  });
  document.getElementById('btn-cancel-add').addEventListener('click', closeQuickAdd);
  document.getElementById('btn-close-edit').addEventListener('click', closeEditModal);
  document.getElementById('btn-cancel-loan').addEventListener('click', closeLoanModal);
  document.getElementById('form-add-loan').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const from = document.querySelector('#loan-from-chips .chip.active')?.dataset.value;
    const note = document.getElementById('loan-note').value.trim();
    const amount = parseFloat(document.getElementById('loan-amount').value);
    const currency = getActiveToggle('loan-currency');
    if (rateMissing(currency)) return;
    const date = document.getElementById('loan-date').value || todayISO();
    if (!from || !note || isNaN(amount)) { showToast('Fill in who paid, what for, and the amount'); return; }
    if (!(amount > 0)) { showToast('Type an amount above 0'); return; }
    const to = PEOPLE.find(p => p.id !== from)?.id;
    addLoan({ from, to, amount, currency, note, date });
    closeLoanModal();
    showToast(`Loan saved`);
  });
  // the amount in the main currency follows each key typed
  document.getElementById('quick-amount').addEventListener('input', () => updateConversion('quick'));
  document.getElementById('edit-amount').addEventListener('input', () => updateConversion('edit'));
  ['input', 'change'].forEach(type => document.getElementById('quick-date').addEventListener(type, renderDateNote));
  if (typeof setupVoice === 'function') setupVoice();
  ['quick', 'edit'].forEach(prefix => {
    const btn = document.getElementById(`${prefix}-note-toggle`);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      setNoteOpen(prefix, open);
      if (open) document.getElementById(`${prefix}-details`).focus();
    });
  });
  document.getElementById('form-quick-add').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const note = document.getElementById('quick-note').value.trim();
    const amount = parseFloat(document.getElementById('quick-amount').value);
    const date = document.getElementById('quick-date').value || todayISO();
    const category = getSelectedChip('quick-category-chips');
    const payment = getActiveToggle('quick-payment');
    const currency = getActiveToggle('quick-currency');
    if (rateMissing(currency)) return;
    const paidBy = getActiveToggle('quick-paidby');
    if (!category) { showToast('Pick a category'); return; }
    if (isNaN(amount)) { showToast('Type an amount first'); return; }
    if (!(amount > 0)) { showToast('Type an amount above 0'); return; }
    if (looksTooBig(amount, currency) && !confirm(`${formatMoney(amount, currency)}. Is this amount right?`)) return;
    addExpense({ note, details: noteValue('quick'), amount, currency, date, category, payment, paidBy });
    closeQuickAdd();
    renderCurrentView();
    showToast(`Saved to ${CATEGORIES.find(c => c.id === category).label}`);
  });

  document.getElementById('form-edit').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const note = document.getElementById('edit-note').value.trim();
    const amount = parseFloat(document.getElementById('edit-amount').value);
    const date = document.getElementById('edit-date').value;
    const category = getSelectedChip('edit-category-chips');
    const payment = getActiveToggle('edit-payment');
    const currency = getActiveToggle('edit-currency');
    if (rateMissing(currency)) return;
    const paidBy = getActiveToggle('edit-paidby');
    if (!category) { showToast('Pick a category'); return; }
    if (isNaN(amount)) { showToast('Type an amount first'); return; }
    if (!(amount > 0)) { showToast('Type an amount above 0'); return; }
    const before = DATA.expenses.find(x => x.id === state.editingId) || {};
    if ((before.amount !== amount || before.currency !== currency) && looksTooBig(amount, currency) && !confirm(`${formatMoney(amount, currency)}. Is this amount right?`)) return;
    // an expense saved before batch C has no `details`: it gets one only when a note is written
    const details = noteValue('edit');
    updateExpense(state.editingId, { note: savedNote(note, category), noteAuto: note ? '' : savedNote(note, category), ...(details || typeof before.details === 'string' ? { details } : {}), amount, currency, date, category, payment, paidBy });
    closeEditModal();
    renderCurrentView();
    showToast('Updated');
  });
  // No pop-up (Pluty v45): the expense goes at once and the message offers Undo for 5 seconds.
  document.getElementById('btn-delete-expense').addEventListener('click', () => {
    const gone = deleteExpense(state.editingId);
    if (!gone) return;
    closeEditModal();
    renderCurrentView();
    showToast('Expense deleted', 5000, { label: 'Undo', run: () => { if (restoreExpense(gone)) renderCurrentView(); } });
  });

  // the letter on every tab; an older cached index.html has only #btn-settings, without the class
  document.querySelectorAll('.letter-btn, #btn-settings').forEach(btn => btn.addEventListener('click', () => { showView('profile'); renderProfile(); }));
  document.getElementById('profile-back').addEventListener('click', () => { showView(state.profileFrom || 'dashboard'); renderCurrentView(); });
  // optional: an older cached index.html has no back button here, and must not stop the start
  document.getElementById('tools-back')?.addEventListener('click', () => { showView('profile'); renderProfile(); });
  document.getElementById('btn-close-budgets').addEventListener('click', () => document.getElementById('modal-budgets').classList.add('hidden'));

  document.getElementById('overall-wheel').addEventListener('click', openSpendSummary);
  document.getElementById('overall-wheel').addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openSpendSummary(); }
  });
  document.getElementById('btn-close-spend-summary').addEventListener('click', () => document.getElementById('modal-spend-summary').classList.add('hidden'));
  // optional: an older cached index.html has no month pill and no "Save for" in the Budgets sheet
  document.getElementById('budget-prev')?.addEventListener('click', () => stepBudgetMonth(-1));
  document.getElementById('budget-next')?.addEventListener('click', () => stepBudgetMonth(1));
  document.querySelectorAll('#budget-mode .toggle-btn').forEach(b => b.addEventListener('click', () => { if (b.disabled) return; budgetSheet.mode = b.dataset.value; showBudgetMode(); }));
  document.getElementById('form-budgets').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const typed = {};
    CATEGORIES.forEach(cat => { typed[cat.id] = parseFloat(document.getElementById(`budget-${cat.id}`).value) || 0; });
    // every budget on the form is typed in the main currency of today. For the house ones that
    // fact goes out in the same write as the figures, so the other phone never reads new figures
    // against the old currency. A finished month is saved alone.
    saveBudgets(budgetSheet.month, typed, budgetSheet.month < currentMonthKey() ? 'only' : budgetSheet.mode);
    document.getElementById('modal-budgets').classList.add('hidden');
    renderCurrentView();
    showToast('Budgets saved');
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (ev) => { if (ev.target === overlay) overlay.classList.add('hidden'); });
  });

  wireSearch();
  wireStats();
  wireHelp();
  wireSetSheet();
  wireExpenses();
  document.getElementById('loans-back').addEventListener('click', () => { showView(state.loansFrom || 'tools'); renderCurrentView(); });

  // An iPhone home screen app resumes without reloading, so "today" can go stale
  // overnight. When the app comes back on a new day, draw the screen again, and
  // follow the calendar into the new month if it was showing the current one.
  let seenDay = todayISO();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || seenDay === todayISO()) return;
    periodNewDay(seenDay);
    seenDay = todayISO();
    renderCurrentView();
  });

  showView('dashboard');
  renderDashboard();
  if (!CATEGORIES.some(c => budgetFor(c.id) > 0)) openBudgetsModal();
  registerServiceWorker();
  refreshExchangeRate();
  startSharedSync();
  // Trips were removed on 18 December 2026 (moments.js deleted). Trips saved on a phone stay in
  // DATA.moments and in the backup file, untouched. They were never in Firestore.
}

document.addEventListener('DOMContentLoaded', init);
