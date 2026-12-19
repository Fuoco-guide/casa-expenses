/* ---------- the Settings tab ----------
   The fourth tab, called Tools until 12 October 2026. Each setting is its own box and
   shows its main action, on the azure to navy background of Home.

   In this app (Debora and Victor) the categories, the two currencies and the two people
   are fixed, so those boxes show without an add button. The sellable copy has the same
   boxes with their buttons: add a category, change a currency, add a person, backup. */

/* ---------- what Settings can change ----------
   Categories, people and travel currencies are no longer fixed in the code. They live in
   DATA.settings, on the phone and, for the two phones to agree, as one text field
   ("_settings") inside the Firestore document that already holds the budgets. That way no
   new Firestore rule is needed. applySettings() turns them into the lists the app reads. */

const CATEGORY_TONES = ['#3B6BFF', '#12A37F', '#E08A1A', '#E0527F', '#8B6BF0', '#16A0CC', '#C4763A', '#4FB06D', '#B565D9', '#7A8CA5'];
// spoken names, in the same order, for people who use a screen reader
const CATEGORY_TONE_NAMES = ['Blue', 'Green', 'Orange', 'Pink', 'Violet', 'Cyan', 'Brown', 'Light green', 'Purple', 'Grey'];
// Solid icons for a category made in Settings: Font Awesome Free 6 solid (from Pluty v45, batch C),
// the same family as the built in pictures in app.js. Only the key is stored and shared, never a
// drawing, and the keys are the ones of v41, so an older phone keeps every icon the other one picks.
/*! Font Awesome Free 6.7.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License) Copyright 2024 Fonticons, Inc. */
const CUSTOM_ICONS = {
  star: 'M316.9 18C311.6 7 300.4 0 288.1 0s-23.4 7-28.8 18L195 150.3 51.4 171.5c-12 1.8-22 10.2-25.7 21.7s-.7 24.2 7.9 32.7L137.8 329 113.2 474.7c-2 12 3 24.2 12.9 31.3s23 8 33.8 2.3l128.3-68.5 128.3 68.5c10.8 5.7 23.9 4.9 33.8-2.3s14.9-19.3 12.9-31.3L438.5 329 542.7 225.9c8.6-8.5 11.7-21.2 7.9-32.7s-13.7-19.9-25.7-21.7L381.2 150.3 316.9 18z',
  home: 'M543.8 287.6c17 0 32-14 32-32.1c1-9-3-17-11-24L512 185l0-121c0-17.7-14.3-32-32-32l-32 0c-17.7 0-32 14.3-32 32l0 36.7L309.5 7c-6-5-14-7-21-7s-15 1-22 8L10 231.5c-7 7-10 15-10 24c0 18 14 32.1 32 32.1l32 0 0 69.7c-.1 .9-.1 1.8-.1 2.8l0 112c0 22.1 17.9 40 40 40l16 0c1.2 0 2.4-.1 3.6-.2c1.5 .1 3 .2 4.5 .2l31.9 0 24 0c22.1 0 40-17.9 40-40l0-24 0-64c0-17.7 14.3-32 32-32l64 0c17.7 0 32 14.3 32 32l0 64 0 24c0 22.1 17.9 40 40 40l24 0 32.5 0c1.4 0 2.8 0 4.2-.1c1.1 .1 2.2 .1 3.3 .1l16 0c22.1 0 40-17.9 40-40l0-16.2c.3-2.6 .5-5.3 .5-8.1l-.7-160.2 32 0z',
  bed: 'M32 32c17.7 0 32 14.3 32 32l0 256 224 0 0-160c0-17.7 14.3-32 32-32l224 0c53 0 96 43 96 96l0 224c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-32-224 0-32 0L64 416l0 32c0 17.7-14.3 32-32 32s-32-14.3-32-32L0 64C0 46.3 14.3 32 32 32zm144 96a80 80 0 1 1 0 160 80 80 0 1 1 0-160z',
  plane: 'M482.3 192c34.2 0 93.7 29 93.7 64c0 36-59.5 64-93.7 64l-116.6 0L265.2 495.9c-5.7 10-16.3 16.1-27.8 16.1l-56.2 0c-10.6 0-18.3-10.2-15.4-20.4l49-171.6L112 320 68.8 377.6c-3 4-7.8 6.4-12.8 6.4l-42 0c-7.8 0-14-6.3-14-14c0-1.3 .2-2.6 .5-3.9L32 256 .5 145.9c-.4-1.3-.5-2.6-.5-3.9c0-7.8 6.3-14 14-14l42 0c5 0 9.8 2.4 12.8 6.4L112 192l102.9 0-49-171.6C162.9 10.2 170.6 0 181.2 0l56.2 0c11.5 0 22.1 6.2 27.8 16.1L365.7 192l116.6 0z',
  car: 'M135.2 117.4L109.1 192l293.8 0-26.1-74.6C372.3 104.6 360.2 96 346.6 96L165.4 96c-13.6 0-25.7 8.6-30.2 21.4zM39.6 196.8L74.8 96.3C88.3 57.8 124.6 32 165.4 32l181.2 0c40.8 0 77.1 25.8 90.6 64.3l35.2 100.5c23.2 9.6 39.6 32.5 39.6 59.2l0 144 0 48c0 17.7-14.3 32-32 32l-32 0c-17.7 0-32-14.3-32-32l0-48L96 400l0 48c0 17.7-14.3 32-32 32l-32 0c-17.7 0-32-14.3-32-32l0-48L0 256c0-26.7 16.4-49.6 39.6-59.2zM128 288a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm288 32a32 32 0 1 0 0-64 32 32 0 1 0 0 64z',
  basket: 'M253.3 35.1c6.1-11.8 1.5-26.3-10.2-32.4s-26.3-1.5-32.4 10.2L117.6 192 32 192c-17.7 0-32 14.3-32 32s14.3 32 32 32L83.9 463.5C91 492 116.6 512 146 512L430 512c29.4 0 55-20 62.1-48.5L544 256c17.7 0 32-14.3 32-32s-14.3-32-32-32l-85.6 0L365.3 12.9C359.2 1.2 344.7-3.4 332.9 2.7s-16.3 20.6-10.2 32.4L404.3 192l-232.6 0L253.3 35.1zM192 304l0 96c0 8.8-7.2 16-16 16s-16-7.2-16-16l0-96c0-8.8 7.2-16 16-16s16 7.2 16 16zm96-16c8.8 0 16 7.2 16 16l0 96c0 8.8-7.2 16-16 16s-16-7.2-16-16l0-96c0-8.8 7.2-16 16-16zm128 16l0 96c0 8.8-7.2 16-16 16s-16-7.2-16-16l0-96c0-8.8 7.2-16 16-16s16 7.2 16 16z',
  cup: 'M88 0C74.7 0 64 10.7 64 24c0 38.9 23.4 59.4 39.1 73.1l1.1 1C120.5 112.3 128 119.9 128 136c0 13.3 10.7 24 24 24s24-10.7 24-24c0-38.9-23.4-59.4-39.1-73.1l-1.1-1C119.5 47.7 112 40.1 112 24c0-13.3-10.7-24-24-24zM32 192c-17.7 0-32 14.3-32 32L0 416c0 53 43 96 96 96l192 0c53 0 96-43 96-96l16 0c61.9 0 112-50.1 112-112s-50.1-112-112-112l-48 0L32 192zm352 64l16 0c26.5 0 48 21.5 48 48s-21.5 48-48 48l-16 0 0-96zM224 24c0-13.3-10.7-24-24-24s-24 10.7-24 24c0 38.9 23.4 59.4 39.1 73.1l1.1 1C232.5 112.3 240 119.9 240 136c0 13.3 10.7 24 24 24s24-10.7 24-24c0-38.9-23.4-59.4-39.1-73.1l-1.1-1C231.5 47.7 224 40.1 224 24z',
  gift: 'M190.5 68.8L225.3 128l-1.3 0-72 0c-22.1 0-40-17.9-40-40s17.9-40 40-40l2.2 0c14.9 0 28.8 7.9 36.3 20.8zM64 88c0 14.4 3.5 28 9.6 40L32 128c-17.7 0-32 14.3-32 32l0 64c0 17.7 14.3 32 32 32l448 0c17.7 0 32-14.3 32-32l0-64c0-17.7-14.3-32-32-32l-41.6 0c6.1-12 9.6-25.6 9.6-40c0-48.6-39.4-88-88-88l-2.2 0c-31.9 0-61.5 16.9-77.7 44.4L256 85.5l-24.1-41C215.7 16.9 186.1 0 154.2 0L152 0C103.4 0 64 39.4 64 88zm336 0c0 22.1-17.9 40-40 40l-72 0-1.3 0 34.8-59.2C329.1 55.9 342.9 48 357.8 48l2.2 0c22.1 0 40 17.9 40 40zM32 288l0 176c0 26.5 21.5 48 48 48l144 0 0-224L32 288zM288 512l144 0c26.5 0 48-21.5 48-48l0-176-192 0 0 224z',
  health: 'M47.6 300.4L228.3 469.1c7.5 7 17.4 10.9 27.7 10.9s20.2-3.9 27.7-10.9L464.4 300.4c30.4-28.3 47.6-68 47.6-109.5v-5.8c0-69.9-50.5-129.5-119.4-141C347 36.5 300.6 51.4 268 84L256 96 244 84c-32.6-32.6-79-47.5-124.6-39.9C50.5 55.6 0 115.2 0 185.1v5.8c0 41.5 17.2 81.2 47.6 109.5z',
  screen: 'M64 64l0 288 512 0 0-288L64 64zM0 64C0 28.7 28.7 0 64 0L576 0c35.3 0 64 28.7 64 64l0 288c0 35.3-28.7 64-64 64L64 416c-35.3 0-64-28.7-64-64L0 64zM128 448l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-384 0c-17.7 0-32-14.3-32-32s14.3-32 32-32z',
  shirt: 'M211.8 0c7.8 0 14.3 5.7 16.7 13.2C240.8 51.9 277.1 80 320 80s79.2-28.1 91.5-66.8C413.9 5.7 420.4 0 428.2 0l12.6 0c22.5 0 44.2 7.9 61.5 22.3L628.5 127.4c6.6 5.5 10.7 13.5 11.4 22.1s-2.1 17.1-7.8 23.6l-56 64c-11.4 13.1-31.2 14.6-44.6 3.5L480 197.7 480 448c0 35.3-28.7 64-64 64l-192 0c-35.3 0-64-28.7-64-64l0-250.3-51.5 42.9c-13.3 11.1-33.1 9.6-44.6-3.5l-56-64c-5.7-6.5-8.5-15-7.8-23.6s4.8-16.6 11.4-22.1L137.7 22.3C155 7.9 176.7 0 199.2 0l12.6 0z',
  paw: 'M226.5 92.9c14.3 42.9-.3 86.2-32.6 96.8s-70.1-15.6-84.4-58.5s.3-86.2 32.6-96.8s70.1 15.6 84.4 58.5zM100.4 198.6c18.9 32.4 14.3 70.1-10.2 84.1s-59.7-.9-78.5-33.3S-2.7 179.3 21.8 165.3s59.7 .9 78.5 33.3zM69.2 401.2C121.6 259.9 214.7 224 256 224s134.4 35.9 186.8 177.2c3.6 9.7 5.2 20.1 5.2 30.5l0 1.6c0 25.8-20.9 46.7-46.7 46.7c-11.5 0-22.9-1.4-34-4.2l-88-22c-15.3-3.8-31.3-3.8-46.6 0l-88 22c-11.1 2.8-22.5 4.2-34 4.2C84.9 480 64 459.1 64 433.3l0-1.6c0-10.4 1.6-20.8 5.2-30.5zM421.8 282.7c-24.5-14-29.1-51.7-10.2-84.1s54-47.3 78.5-33.3s29.1 51.7 10.2 84.1s-54 47.3-78.5 33.3zM310.1 189.7c-32.3-10.6-46.9-53.9-32.6-96.8s52.1-69.1 84.4-58.5s46.9 53.9 32.6 96.8s-52.1 69.1-84.4 58.5z',
  book: 'M96 0C43 0 0 43 0 96L0 416c0 53 43 96 96 96l288 0 32 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l0-64c17.7 0 32-14.3 32-32l0-320c0-17.7-14.3-32-32-32L384 0 96 0zm0 384l256 0 0 64L96 448c-17.7 0-32-14.3-32-32s14.3-32 32-32zm32-240c0-8.8 7.2-16 16-16l192 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-192 0c-8.8 0-16-7.2-16-16zm16 48l192 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-192 0c-8.8 0-16-7.2-16-16s7.2-16 16-16z',
  weights: 'M96 64c0-17.7 14.3-32 32-32l32 0c17.7 0 32 14.3 32 32l0 160 0 64 0 160c0 17.7-14.3 32-32 32l-32 0c-17.7 0-32-14.3-32-32l0-64-32 0c-17.7 0-32-14.3-32-32l0-64c-17.7 0-32-14.3-32-32s14.3-32 32-32l0-64c0-17.7 14.3-32 32-32l32 0 0-64zm448 0l0 64 32 0c17.7 0 32 14.3 32 32l0 64c17.7 0 32 14.3 32 32s-14.3 32-32 32l0 64c0 17.7-14.3 32-32 32l-32 0 0 64c0 17.7-14.3 32-32 32l-32 0c-17.7 0-32-14.3-32-32l0-160 0-64 0-160c0-17.7 14.3-32 32-32l32 0c17.7 0 32 14.3 32 32zM416 224l0 64-192 0 0-64 192 0z',
  phone: 'M16 64C16 28.7 44.7 0 80 0L304 0c35.3 0 64 28.7 64 64l0 384c0 35.3-28.7 64-64 64L80 512c-35.3 0-64-28.7-64-64L16 64zM224 448a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zM304 64L80 64l0 320 224 0 0-320z',
  music: 'M499.1 6.3c8.1 6 12.9 15.6 12.9 25.7l0 72 0 264c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6L448 147 192 223.8 192 432c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6L128 200l0-72c0-14.1 9.3-26.6 22.8-30.7l320-96c9.7-2.9 20.2-1.1 28.3 5z',
};
// the box each of them is drawn in
const CUSTOM_ICON_BOXES = {
  star: '0 0 576 512',
  home: '0 0 576 512',
  bed: '0 0 640 512',
  plane: '0 0 576 512',
  car: '0 0 512 512',
  basket: '0 0 576 512',
  cup: '0 0 512 512',
  gift: '0 0 512 512',
  health: '0 0 512 512',
  screen: '0 0 640 512',
  shirt: '0 0 640 512',
  paw: '0 0 512 512',
  book: '0 0 448 512',
  weights: '0 0 640 512',
  phone: '0 0 384 512',
  music: '0 0 512 512',
};
// What a screen reader says for each icon: what it shows, not its key.
const CUSTOM_ICON_NAMES = {
  star: 'Star', home: 'House', bed: 'Bed', plane: 'Plane', car: 'Car', basket: 'Shopping basket', cup: 'Cup', gift: 'Gift',
  health: 'Heart', screen: 'Screen', shirt: 'Shirt', paw: 'Paw', book: 'Book', weights: 'Dumbbell', phone: 'Phone', music: 'Music',
};
// One own category icon as a picture, in its own box.
function customIconSVG(key) {
  const k = Object.prototype.hasOwnProperty.call(CUSTOM_ICONS, key) ? key : 'star';
  return `<svg viewBox="${CUSTOM_ICON_BOXES[k]}" class="cat-art" fill="currentColor" aria-hidden="true"><path d="${CUSTOM_ICONS[k]}"/></svg>`;
}

// Whatever arrives, from this phone or from the other one, is cut down to what the app
// can safely use: known shapes, plain ids, short names, a colour that is a colour.
function cleanSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const idOk = (v) => typeof v === 'string' && /^[a-z0-9_]{1,24}$/.test(v);
  // a name is plain text: the two signs that could open markup are taken out for good measure,
  // and every place that draws a name escapes it as well
  const text = (v, max) => (typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '');
  const once = () => { const seen = new Set(); return (key) => (seen.has(key) ? false : !!seen.add(key)); };

  let categories = null;
  if (Array.isArray(s.categories)) {
    const fresh = once();
    categories = s.categories
      .map(c => (c && typeof c === 'object' ? {
        id: c.id,
        label: text(c.label, 24),
        tone: typeof c.tone === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c.tone) ? c.tone : null,
        icon: typeof c.icon === 'string' && Object.prototype.hasOwnProperty.call(CUSTOM_ICONS, c.icon) ? c.icon : null,
      } : null))
      // the personal category can never be part of the shared list
      .filter(c => c && idOk(c.id) && isSharedCategory(c.id) && c.label && fresh(c.id))
      .slice(0, MAX_CATEGORIES - 1);
    if (!categories.length) categories = null;
  }

  let people = null;
  if (Array.isArray(s.people)) {
    const fresh = once();
    people = s.people
      .map(p => (p && typeof p === 'object' ? { id: p.id, label: text(p.label, 20), ...(PROFILE_TONES.includes(p.tone) && p.tone !== PROFILE_TONES[0] ? { tone: p.tone } : {}) } : null))
      .filter(p => p && idOk(p.id) && p.label && fresh(p.id))
      .slice(0, MAX_PEOPLE);
    // the two phones are tied to these two ids, so a list without them is not used
    if (!DEFAULT_PEOPLE.every(d => people.some(p => p.id === d.id))) people = null;
  }

  const code = (v) => (typeof v === 'string' && /^[A-Z]{3}$/.test(v) ? v : null);
  // the main currency of these settings, which is not always the one this phone uses yet
  const main = code(s.main) || FIRST_MAIN_CURRENCY;
  let currencies = null;
  if (Array.isArray(s.currencies)) {
    const fresh = once();
    currencies = s.currencies
      .filter(c => code(c) && c !== main && fresh(c))
      .slice(0, MAX_TRAVEL_CURRENCIES);
  }
  // the fixed rates between an earlier main currency and a later one, as "EUR>MXN": 21.4
  const bridges = {};
  if (s.bridges && typeof s.bridges === 'object') {
    Object.keys(s.bridges).forEach(key => {
      const rate = Number(s.bridges[key]);
      if (/^[A-Z]{3}>[A-Z]{3}$/.test(key) && rate > 0 && isFinite(rate)) bridges[key] = rate;
    });
  }

  const manualRates = {};
  if (s.manualRates && typeof s.manualRates === 'object') {
    Object.keys(s.manualRates).forEach(code => {
      const rate = Number(s.manualRates[code]);
      if (/^[A-Z]{3}$/.test(code) && rate > 0 && isFinite(rate)) manualRates[code] = rate;
    });
  }
  return { categories, people, currencies, manualRates, main, bridges, updatedAt: typeof s.updatedAt === 'string' ? s.updatedAt : null };
}

// Words of a category name the quick line can match, letters and digits only.
function labelKeywords(label) {
  return label.toLowerCase().split(/\s+/).filter(w => /^[\p{L}\p{N}]{3,}$/u.test(w));
}

// Which shared categories are Apart, cut down to a safe shape: { ids, updatedAt }.
function cleanApart(raw) {
  const a = raw && typeof raw === 'object' ? raw : {};
  const ids = Array.isArray(a.ids) ? a.ids.filter((id, i, all) => typeof id === 'string' && /^[a-z0-9_]{1,24}$/.test(id) && isSharedCategory(id) && all.indexOf(id) === i).slice(0, MAX_CATEGORIES) : [];
  return { ids, updatedAt: typeof a.updatedAt === 'string' ? a.updatedAt : null };
}
// The categories made as Only mine on this phone, cut down to a safe shape. Their id always
// starts with OWN_PREFIX, so isSharedCategory() can never send one anywhere.
function cleanOwnCategories(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : [])
    .map(c => (c && typeof c === 'object' ? {
      id: c.id,
      label: typeof c.label === 'string' ? c.label.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24) : '',
      tone: typeof c.tone === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c.tone) ? c.tone : null,
      icon: typeof c.icon === 'string' && Object.prototype.hasOwnProperty.call(CUSTOM_ICONS, c.icon) ? c.icon : null,
    } : null))
    .filter(c => c && typeof c.id === 'string' && /^[a-z0-9_]{1,24}$/.test(c.id) && c.id.startsWith(OWN_PREFIX) && c.label && !seen.has(c.id) && seen.add(c.id))
    .slice(0, MAX_CATEGORIES);
}

// Rebuilds PEOPLE, ALL_CATEGORIES and CATEGORIES from DATA.settings. Call it after any
// change to the settings or to the identity of the phone.
function applySettings() {
  const s = cleanSettings(DATA.settings);
  DATA.settings = s;
  PEOPLE = (s.people || DEFAULT_PEOPLE).map(p => ({ id: p.id, label: p.label, ...(p.tone ? { tone: p.tone } : {}) }));
  const plainId = (v) => typeof v === 'string' && /^[a-z0-9_]{1,24}$/.test(v);
  // A payer that was removed on the other phone while an expense still names them keeps a
  // place in the lists, so the expense is still counted for someone and an edit cannot
  // quietly hand it to another person.
  DATA.expenses.forEach(e => {
    if (plainId(e.paidBy) && !PEOPLE.some(p => p.id === e.paidBy)) PEOPLE.push({ id: e.paidBy, label: 'Someone else', orphan: true });
  });

  const builtIn = DEFAULT_CATEGORIES.filter(c => isSharedCategory(c.id));
  const shared = s.categories
    ? s.categories.map(c => {
      const base = builtIn.find(d => d.id === c.id);
      const drawn = c.icon ? { icon: CUSTOM_ICONS[c.icon], iconKey: c.icon, lineIcon: true } : {};
      // the built in "Extra" is called "Other" since 27 October 2026; a name typed by hand stays
      if (base) return { ...base, label: c.id === 'extra' && c.label === 'Extra' ? 'Other' : c.label, ...(c.tone ? { tone: c.tone } : {}), ...drawn };
      return { id: c.id, label: c.label, tone: c.tone || CATEGORY_TONES[0], icon: CUSTOM_ICONS.star, iconKey: 'star', lineIcon: true, custom: true, keywords: labelKeywords(c.label), ...drawn };
    })
    : builtIn.slice();
  // The same for a category: an expense in a shared category this phone no longer lists
  // (removed on the other phone, or lost when two changes crossed) gets a stand in called
  // "Other". Without it the month total would count money that no category shows.
  DATA.expenses.forEach(e => {
    if (isSharedCategory(e.category) && plainId(e.category) && !shared.some(c => c.id === e.category)) {
      shared.push({ id: e.category, label: 'Other', tone: '#7A8CA5', icon: CUSTOM_ICONS.star, iconKey: 'star', lineIcon: true, custom: true, orphan: true, keywords: [] });
    }
  });

  // the personal category keeps its place and carries its owner's name
  const owner = PEOPLE.find(p => p.id === 'debora');
  const personal = { ...DEFAULT_CATEGORIES.find(c => c.id === 'debora'), label: owner ? owner.label : 'Debora' };
  // the Only mine categories of this phone come last. They never leave it
  DATA.ownCategories = cleanOwnCategories(DATA.ownCategories);
  const own = DATA.ownCategories.map(c => ({ id: c.id, label: c.label, tone: c.tone || CATEGORY_TONES[0], icon: CUSTOM_ICONS[c.icon || 'star'], iconKey: c.icon || 'star', lineIcon: true, custom: true, keywords: labelKeywords(c.label) }));
  DATA.expenses.forEach(e => {
    if (!isSharedCategory(e.category) && e.category !== 'debora' && plainId(e.category) && !own.some(c => c.id === e.category)) {
      own.push({ id: e.category, label: 'Other', tone: '#7A8CA5', icon: CUSTOM_ICONS.star, iconKey: 'star', lineIcon: true, custom: true, orphan: true, keywords: [] });
    }
  });
  ALL_CATEGORIES = [...shared.slice(0, 4), personal, ...shared.slice(4), ...own];
  DATA.apart = DATA.apart ? cleanApart(DATA.apart) : null;
  APART_IDS = new Set((DATA.apart ? DATA.apart.ids : []).filter(id => shared.some(c => c.id === id)));
  CATEGORIES = categoriesForIdentity(DATA.identity);

  if (!activeCurrencies().includes(state.displayCurrency)) state.displayCurrency = mainCurrency();
  if (!activeCurrencies().includes(DATA.lastCurrency)) DATA.lastCurrency = mainCurrency();
}

// Saves a change made on this phone, redraws what depends on it, and shares it. `apartIds`,
// when given, is the new list of Apart categories: it goes in the same write, so the other
// phone never sees a new Apart category counted in the house for a moment.
function saveSettings(change, apartIds) {
  DATA.settings = cleanSettings({ ...DATA.settings, ...change, updatedAt: new Date().toISOString() });
  if (apartIds) DATA.apart = cleanApart({ ids: apartIds, updatedAt: DATA.settings.updatedAt });
  applySettings();
  saveData();
  renderChoiceToggles();
  updateCurrencyPills();
  renderCurrentView();
  if (FIREBASE_READY && firestoreFns) {
    const sent = DATA.settings.updatedAt;
    const values = { _settings: JSON.stringify(DATA.settings) };
    if (apartIds) values._apart = JSON.stringify(DATA.apart);
    firestoreFns.setDoc(firestoreFns.doc(firestoreDb, 'meta', 'budgets'), values, { merge: true })
      .then(() => { DATA.settingsSentAt = sent; if (apartIds) DATA.apartSentAt = sent; saveData(); })
      .catch(() => showToast('Could not share the change, check your connection'));
  }
}
// Settings arriving from the other phone. The newer change wins.
function receiveSharedSettings(json) {
  let parsed;
  try { parsed = JSON.parse(json); } catch (e) { return; }
  const next = cleanSettings(parsed);
  const mine = cleanSettings(DATA.settings);
  if (JSON.stringify(next) === JSON.stringify(mine)) return;
  // A change made here that has not reached the server yet is kept when it is the newer
  // one. Once this phone's change has been delivered, whatever the server holds is the
  // latest word, whatever the two clocks say.
  const pending = mine.updatedAt && DATA.settingsSentAt !== mine.updatedAt;
  if (pending && (!next.updatedAt || next.updatedAt < mine.updatedAt)) return;
  const currenciesBefore = activeCurrencies().join();
  const mainBefore = mainCurrency();
  // a fixed rate is never forgotten: settings that crossed on the way, or came from a phone
  // on an older version, may not carry the ones this phone holds
  next.bridges = { ...mine.bridges, ...next.bridges };
  DATA.settings = next;
  DATA.settingsSentAt = next.updatedAt;
  // the main currency was changed on the other phone: the rates fetched here were for the
  // old one, and the person here is told, because every figure on screen just changed
  if (mainCurrency() !== mainBefore) {
    DATA.rates = null; DATA.ratesBase = mainCurrency(); state.displayCurrency = mainCurrency();
    showToast(`Main currency is now ${mainCurrency()}`);
  }
  applySettings();
  saveData();
  renderChoiceToggles();
  updateCurrencyPills();
  // a currency switched on from the other phone needs its rate here too
  if (activeCurrencies().join() !== currenciesBefore) refreshExchangeRate().then(() => renderCurrentView());
}

// Sends the Apart list saved here that has not reached the shared document yet.
function sendApart() {
  if (!(FIREBASE_READY && firestoreFns && DATA.apart)) return;
  const sent = DATA.apart.updatedAt;
  firestoreFns.setDoc(firestoreFns.doc(firestoreDb, 'meta', 'budgets'), { _apart: JSON.stringify(DATA.apart) }, { merge: true })
    .then(() => { DATA.apartSentAt = sent; saveData(); })
    .catch(() => {});
}
// The Apart list as the shared document holds it. The newer change wins, like the settings.
// `withSettings` is true when the document also carried the shared settings, so the
// categories of the house are known.
function receiveSharedApart(json, withSettings = true) {
  const mine = DATA.apart ? cleanApart(DATA.apart) : null;
  const pending = !!(mine && mine.updatedAt && DATA.apartSentAt !== mine.updatedAt);
  if (typeof json !== 'string') {
    if (mine) { if (pending) sendApart(); return; }
    if (!withSettings) return;
    // No phone has said yet which categories are Apart. Debora decided on 18 December 2026
    // that the category Victor made for his own spending is one. Each phone works it out the
    // same way and sends nothing, so a real choice made on the other phone always wins.
    const ids = ALL_CATEGORIES.filter(c => isSharedCategory(c.id) && !c.orphan && /^victor$/i.test(c.label.trim())).map(c => c.id);
    DATA.apart = { ids, updatedAt: '2026-12-18T00:00:00.000Z' };
    DATA.apartSentAt = DATA.apart.updatedAt;
    applySettings();
    saveData();
    return;
  }
  let parsed;
  try { parsed = JSON.parse(json); } catch (e) { return; }
  const next = cleanApart(parsed);
  if (mine && mine.ids.join() === next.ids.join()) {
    // the same list: nothing is waiting to be sent any more
    if (DATA.apartSentAt !== mine.updatedAt) { DATA.apartSentAt = mine.updatedAt; saveData(); }
    return;
  }
  if (pending && (!next.updatedAt || next.updatedAt < mine.updatedAt)) { sendApart(); return; }
  DATA.apart = next;
  DATA.apartSentAt = next.updatedAt;
  applySettings();
  saveData();
}

// Every expense this phone can see, as a spreadsheet file. Semicolons and comma decimals,
// the way a spreadsheet set to Italian reads it, and the same number style as the app.
// House expenses only. The personal category is left out on every phone: the file can be
// sent anywhere from the share sheet, and that category is local only on principle.
function buildExpensesCsv(list = DATA.expenses) {
  const cell = (v) => {
    let s = String(v == null ? '' : v);
    // a note such as "-20 refund" or "=..." would be read as a formula by a spreadsheet
    if (/^[=+\-@]/.test(s) && !/^-?\d+,\d\d$/.test(s)) s = "'" + s;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const num = (n) => (Number(n) || 0).toFixed(2).replace('.', ',');
  const rows = [['Date', 'What', 'Category', 'Amount', 'Currency', `Value in ${mainCurrency()}`, 'Paid with', 'Paid by', 'Note']];
  list
    .filter(e => isSharedCategory(e.category) && CATEGORIES.some(c => c.id === e.category))
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach(e => {
      const cat = CATEGORIES.find(c => c.id === e.category);
      const person = PEOPLE.find(p => p.id === (e.paidBy || PEOPLE[0].id));
      rows.push([e.date, e.note, cat.label, num(e.amount), e.currency, num(mainValue(e)), e.payment === 'cash' ? 'Cash' : 'Card', person ? person.label : '', typeof e.details === 'string' ? e.details : '']);
    });
  return rows.map(r => r.map(cell).join(';')).join('\r\n');
}

// On an iPhone the share sheet is the dependable way to hand over a file ("Save to Files").
// Where sharing a file is not offered, the browser downloads it. Returns false when the
// person closed the share sheet without choosing anything.
async function handOverFile(name, text, type) {
  const blob = new Blob([text], { type: `${type};charset=utf-8` });
  try {
    const file = new File([blob], name, { type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
      return true;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return false;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

async function exportExpensesCsv() {
  // the mark at the start tells a spreadsheet the file is UTF-8, so "฿" and accents survive
  if (await handOverFile(`casa-expenses-${todayISO()}.csv`, '\ufeff' + buildExpensesCsv(), 'text/csv')) showToast('Spreadsheet file ready');
}

// A backup is one file with everything this phone holds, the personal category included:
// that category lives nowhere else, so this file is its only second copy. It is made on
// the phone and handed to the person, never sent anywhere by the app.
function buildBackup(now = new Date()) {
  return {
    app: 'casa-expenses', format: 1, savedAt: now.toISOString(), identity: DATA.identity,
    expenses: DATA.expenses, budgets: { ...plainBudgets().amounts, ...plainBudgets().personal }, loans: DATA.loans || [],
    // budgets belong to a month since v39. "budgets" above keeps this month's, for a reader of older files
    budgetMonths: DATA.budgetMonths, personalBudgetMonths: DATA.personalBudgetMonths,
    exchangeRate: DATA.exchangeRate || null, lastCurrency: DATA.lastCurrency || 'EUR',
    moments: DATA.moments || [], dismissedRuns: DATA.dismissedRuns || [],
    settings: DATA.settings || null, rates: DATA.rates || null, ratesBase: DATA.ratesBase || null,
    // batch B: which shared categories are Apart, and the Only mine categories of this phone
    apart: DATA.apart || null, ownCategories: DATA.ownCategories || [],
    personalBudgetBase: plainBudgets().personalBase, budgetBase: plainBudgets().base,
  };
}
async function saveBackupFile() {
  const backup = buildBackup();
  if (!(await handOverFile(`casa-backup-${todayISO()}.json`, JSON.stringify(backup, null, 2), 'application/json'))) return;
  DATA.lastBackupAt = backup.savedAt;
  saveData();
  if (state.view === 'tools') renderSettings();
  if (state.view === 'profile') renderProfile();
  showToast('Backup file ready');
}
function backupAgeText(iso, now = new Date()) {
  if (!iso) return 'No backup yet';
  const days = Math.floor((now.getTime() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return 'Last one today';
  return days === 1 ? 'Last one yesterday' : `Last one ${days} days ago`;
}

// Where a question or a problem report goes. One place to change it.
const SUPPORT_EMAIL = 'debora.cesca@gmail.com';
const APP_NAME = 'Casa';
const APP_VERSION = '1.0';
function openHelp(kind) {
  const problem = kind === 'problem';
  document.getElementById('help-title').textContent = problem ? 'Report a problem' : 'Write to us';
  document.getElementById('help-lead').textContent = problem
    ? 'Tell us what happened and what you expected. A screenshot helps.'
    : 'A question or an idea? We read every message.';
  document.getElementById('help-address').textContent = SUPPORT_EMAIL;
  document.getElementById('help-note').textContent = problem
    ? 'The email starts with your phone model, so we can find the problem faster. Your expenses are never sent.'
    : 'Your expenses are never sent.';
  const subject = problem ? `${APP_NAME}: a problem` : `${APP_NAME}: a question`;
  const body = problem ? `\n\n\nPhone: ${navigator.userAgent || ''}` : '';
  document.getElementById('help-open').setAttribute('href', `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  document.getElementById('modal-help').classList.remove('hidden');
}
function wireHelp() {
  document.getElementById('btn-close-help').addEventListener('click', () => document.getElementById('modal-help').classList.add('hidden'));
  document.getElementById('btn-copy-address').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(SUPPORT_EMAIL); showToast('Address copied'); }
    catch (e) { showToast('Press and hold the address to copy it'); }
  });
}

// "a", "a and b", "a, b and c"
function listWords(items) {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}
function currencyName(code) {
  try { return new Intl.DisplayNames(['en'], { type: 'currency' }).of(code) || code; } catch (e) { return code; }
}
function allCurrencyCodes() {
  // only the currencies in use today: the phone's own list also holds old ones
  return AUTO_RATE_CODES.slice();
}
const SET_PLUS = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

function renderSettings() {
  const box = document.getElementById('settings-content');
  const month = currentMonthKey();
  const budget = overallBudget();
  const spent = budgetedSpent(month); // rule A: only categories with a budget count against it
  const used = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  // the same test as Home: a cent over is over, also when the percent still rounds to 100
  const over = budget > 0 && spent > budget;
  const marks = CATEGORIES.map(cat => `<span class="set-mark" style="background:${categoryTone(cat)}">${categoryArtHTML(cat)}</span>`).join('');
  const travel = travelCurrencies();
  const canAddCategory = CATEGORIES.length < MAX_CATEGORIES;

  box.innerHTML = `
    <h2 class="set-group first">Your money</h2>
    <section class="set-card">
      <div class="set-head"><b>Categories</b><span>${CATEGORIES.length} of ${MAX_CATEGORIES}</span></div>
      <div class="set-marks" id="set-marks">${marks}</div>
      <div class="set-acts">${canAddCategory ? `<button type="button" class="set-btn" id="set-cat-add">${SET_PLUS}Add a category</button>` : ''}<button type="button" class="set-btn quiet" id="set-cat-edit">Edit</button></div>
    </section>
    <section class="set-card">
      <div class="set-head"><b>Budgets</b><button type="button" class="set-btn quiet" id="set-budgets">Edit</button></div>
      ${budget > 0 ? `<div class="set-big">${mainMoney(budget)}<small>this month · ${over ? `<span class="over-text">${Math.max(1, used - 100)}% over</span>` : `${used}% used`}</small></div>` : '<p class="set-note">No budget set yet.</p>'}
      ${budget > 0 ? `<div class="set-bar${over ? ' over' : ''}"><i style="width:${Math.min(used, 100)}%"></i></div>` : ''}
    </section>
    <section class="set-card">
      <div class="set-part">
        <div class="grow"><div class="set-label">Main currency<button type="button" class="set-info" id="set-info-main" aria-label="What is the main currency?">i</button></div>
          <div class="set-big">${mainCurrency()}<small>${escapeHTML(currencyName(mainCurrency()))}</small></div></div>
        <button type="button" class="set-btn quiet" id="set-main">Change</button>
      </div>
      <div class="set-part">
        <div class="grow"><div class="set-label">Other currencies<button type="button" class="set-info" id="set-info-other" aria-label="What are other currencies?">i</button></div>
          ${travel.length ? `<div class="set-big">${escapeHTML(travel.join(', '))}</div>` : '<div class="set-none">None</div>'}</div>
        <button type="button" class="set-btn quiet" id="set-cur">${travel.length ? 'Edit' : 'Add'}</button>
      </div>
    </section>
    ${travel.length ? `<section class="set-card">
      <div class="set-head"><b>Exchange rate</b><button type="button" class="set-btn quiet" id="set-rate">Update</button></div>
      ${travel.map(code => `<div class="set-big">1 ${escapeHTML(currencyMark(mainCurrency()))} = ${rateFor(code) ? escapeHTML(rateText(rateFor(code), code)) : `${code}, no rate yet`}<small>${escapeHTML(rateAgeText(code))}</small></div>`).join('')}
    </section>` : ''}

    <h2 class="set-group">People</h2>
    <section class="set-card">
      <div class="set-head"><b>People</b><button type="button" class="set-btn quiet" id="set-people">Edit</button></div>
      <div class="set-people">${PEOPLE.map(p => `<span class="set-avatar"${avatarTone(p)} aria-hidden="true">${escapeHTML(p.label.charAt(0))}</span>`).join('')}<span class="set-names">${escapeHTML(listWords(PEOPLE.map(p => p.label)))}</span></div>
      <div class="set-acts">${PEOPLE.length < MAX_PEOPLE ? `<button type="button" class="set-btn" id="set-person-add">${SET_PLUS}Add a person</button>` : ''}<button type="button" class="set-btn quiet" id="set-loans">Loans</button></div>
    </section>

    <h2 class="set-group">Your data</h2>
    <section class="set-card">
      <div class="set-head"><b>Backup</b><span>${backupAgeText(DATA.lastBackupAt)}</span></div>
      <p class="set-note">One file with everything on this phone. Keep it somewhere safe.</p>
      <div class="set-acts"><button type="button" class="set-btn" id="set-backup"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 20h14"/></svg>Save a backup</button></div>
    </section>
    <section class="set-card">
      <div class="set-head"><b>Spreadsheet</b></div>
      <p class="set-note">The shared expenses in one file, to open in Excel, Numbers or Google Sheets.</p>
      <div class="set-acts"><button type="button" class="set-btn quiet" id="set-csv"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 20h14"/></svg>Export</button></div>
    </section>

    <h2 class="set-group">Help</h2>
    <div class="set-acts set-help">
      <button type="button" class="set-btn quiet" id="set-write"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 7 9-7"/></svg>Write to us</button>
      <button type="button" class="set-btn quiet" id="set-problem"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z"/></svg>Report a problem</button>
    </div>
    <p class="set-note rate-credit"><a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a></p>
    <p class="set-note rate-credit icon-credit"><a href="https://fontawesome.com/license/free" target="_blank" rel="noopener">Icons by Font Awesome, CC BY 4.0</a></p>
  `;
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  document.getElementById('set-marks').setAttribute('aria-label', CATEGORIES.map(c => c.label).join(', '));
  document.getElementById('set-marks').setAttribute('role', 'img');
  on('set-cat-add', () => openCategoryEditor(null));
  on('set-cat-edit', openCategoriesSheet);
  on('set-budgets', openBudgetsModal);
  on('set-cur', () => openCurrenciesSheet());
  on('set-main', () => openMainCurrencySheet());
  on('set-info-main', () => openInfoSheet('Main currency', 'Your totals, budgets and Stats are shown in this currency.'));
  on('set-info-other', () => openInfoSheet('Other currencies', `Enter an expense in another currency. It is added to your totals in your main currency. Up to ${MAX_TRAVEL_CURRENCIES}.`));
  on('set-person-add', () => openPeopleSheet(true));
  on('set-people', () => openPeopleSheet(false));
  on('set-loans', () => { state.loansFrom = 'tools'; showView('loans'); renderLoans(); });
  on('set-csv', exportExpensesCsv);
  on('set-backup', saveBackupFile);
  on('set-write', () => openHelp('question'));
  on('set-problem', () => openHelp('problem'));
  on('set-rate', async () => {
    // refreshExchangeRate keeps the saved rates when the phone is offline, so say which happened
    const stamps = () => travelCurrencies().map(rateStamp).join('|');
    const before = stamps();
    showToast('Checking latest rate…');
    await refreshExchangeRate();
    if (state.view === 'tools') renderSettings();
    showToast(stamps() !== before ? 'Exchange rate updated' : 'No connection. Rate kept as it was.');
  });
}

/* ---------- the profile: the screen behind the letter on Home ---------- */

// The colours a person can give their letter. The first one is the plain white of the app.
const PROFILE_TONES = ['#FFFFFF', '#5CC8FF', '#12A37F', '#E08A1A', '#E0527F', '#8B6BF0'];
const PROFILE_TONE_NAMES = ['White', 'Sky', 'Green', 'Orange', 'Pink', 'Violet'];
// The letter on a colour is drawn in the darkest navy of the app, so it reads on all six.
const AVATAR_INK = '#07162B';
// A name as it will be stored: the two signs cleanSettings takes out are taken out here
// first, so a name made only of them is caught as empty before anything is saved.
function plainName(value) {
  return String(value || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim();
}
// The colour of a person's letter as a style attribute, or nothing for the plain white.
function avatarTone(person) {
  return person && person.tone ? ` style="background:${person.tone};color:${AVATAR_INK}"` : '';
}
// The person this phone belongs to.
function profileOwner() {
  return PEOPLE.find(p => p.id === DATA.identity) || PEOPLE[0];
}
// The people as the settings store them, with one of them changed.
function peopleWith(id, change) {
  return PEOPLE.filter(p => !p.orphan).map(p => ({ id: p.id, label: p.label, tone: p.tone, ...(p.id === id ? change : {}) }));
}
function privacyText() {
  const lines = [];
  if (CATEGORIES.some(c => !isSharedCategory(c.id))) lines.push('A category only on your phone is never sent anywhere.');
  lines.push('The house and Apart expenses, the budgets and the settings are shared between the phones through a private database, so everyone sees the same numbers.');
  lines.push('For exchange rates the app asks one service and sends the currency codes only, never an amount.');
  lines.push('The app has no ads and collects nothing about how you use it.');
  return lines;
}
function renderProfile() {
  const me = profileOwner();
  const others = PEOPLE.filter(p => !p.orphan);
  const chevron = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const row = (id, label, value = '') => `<button type="button" class="set-row" id="${id}"><b>${label}</b>${value ? `<span class="pro-value">${escapeHTML(value)}</span>` : ''}${chevron}</button>`;
  const tone = me.tone || PROFILE_TONES[0];
  document.getElementById('profile-content').innerHTML = `
    <div class="pro-hero">
      <span class="pro-avatar"${avatarTone(me)} aria-hidden="true">${escapeHTML(me.label.charAt(0))}</span>
      <h2>${escapeHTML(me.label)}</h2>
      <button type="button" class="pro-link" id="pro-name">Change name</button>
      <div class="pro-tones" role="group" aria-label="Colour of your letter">${PROFILE_TONES.map((t, i) => `<button type="button" class="pro-tone${t === tone ? ' on' : ''}" data-tone="${t}" aria-label="${PROFILE_TONE_NAMES[i]}" aria-pressed="${t === tone}"><i style="background:${t}"></i></button>`).join('')}</div>
    </div>
    <div class="set-list pro-list">${row('pro-settings', 'Settings')}</div>
    <div class="set-list pro-list">${row('pro-people', 'People', others.length > 1 ? listWords(others.map(p => p.label)) : 'Just me')}${row('pro-loans', 'Loans')}</div>
    <div class="set-list pro-list">${row('pro-backup', 'Save a backup', backupAgeText(DATA.lastBackupAt))}${row('pro-csv', 'Export a spreadsheet')}</div>
    <div class="set-list pro-list">${row('pro-write', 'Write to us')}${row('pro-problem', 'Report a problem')}${row('pro-privacy', 'Privacy')}
      <div class="set-row static"><b>Version</b><span class="pro-value">${APP_VERSION}</span></div></div>
  `;
  const on = (id, fn) => document.getElementById(id).addEventListener('click', fn);
  on('pro-name', openNameSheet);
  on('pro-settings', () => { showView('tools'); renderSettings(); window.scrollTo(0, 0); });
  on('pro-people', () => openPeopleSheet(false));
  on('pro-loans', () => { state.loansFrom = 'profile'; showView('loans'); renderLoans(); });
  on('pro-backup', saveBackupFile);
  on('pro-csv', exportExpensesCsv);
  on('pro-write', () => openHelp('question'));
  on('pro-problem', () => openHelp('problem'));
  on('pro-privacy', () => {
    openSetSheet('Privacy', `${privacyText().map(line => `<p class="set-info-text">${escapeHTML(line)}</p>`).join('')}<button type="button" class="set-btn wide" id="set-info-ok">Got it</button>`);
    document.getElementById('set-info-ok').addEventListener('click', closeSetSheet);
  });
  document.querySelectorAll('#profile-content .pro-tone').forEach(btn => btn.addEventListener('click', () => {
    saveSettings({ people: peopleWith(me.id, { tone: btn.dataset.tone }) });
  }));
}
function openNameSheet() {
  const me = profileOwner();
  openSetSheet('Your name', `
    <input type="text" id="pro-name-input" maxlength="20" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Your name">
    <button type="button" class="btn-primary btn-wide" id="pro-name-save">Save</button>`);
  const input = document.getElementById('pro-name-input');
  input.value = me.label;
  const save = () => {
    const label = plainName(input.value);
    if (!label) { showToast('Type a name first'); return; }
    saveSettings({ people: peopleWith(me.id, { label }) });
    closeSetSheet();
    showToast('Name saved');
  };
  document.getElementById('pro-name-save').addEventListener('click', save);
  input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); save(); } });
}

/* ---------- the sheets behind the boxes: one sheet, filled for each job ---------- */

function openSetSheet(title, html) {
  document.getElementById('set-sheet-title').textContent = title;
  const body = document.getElementById('set-sheet-body');
  body.innerHTML = html;
  // the white look belongs to the chart sheet of Home only (Pluty v46), every other job is dark
  document.querySelector('#modal-set .modal-sheet').classList.remove('sheet-white');
  document.getElementById('modal-set').classList.remove('hidden');
  return body;
}
function closeSetSheet() {
  const sheet = document.querySelector('#modal-set .modal-sheet');
  const fromChart = sheet.classList.contains('sheet-white');
  document.getElementById('modal-set').classList.add('hidden');
  // the chart sheet hands the focus back to the "i" that opened it
  if (fromChart) { sheet.classList.remove('sheet-white'); const info = document.getElementById('sc-info'); if (info && !info.classList.contains('hidden')) info.focus(); }
}
// The small i next to a label: one short text and a way out.
function openInfoSheet(title, text) {
  openSetSheet(title, `<p class="set-info-text">${escapeHTML(text)}</p><button type="button" class="set-btn wide" id="set-info-ok">Got it</button>`);
  document.getElementById('set-info-ok').addEventListener('click', closeSetSheet);
}
function wireSetSheet() {
  document.getElementById('btn-close-set').addEventListener('click', closeSetSheet);
}

/* categories */

// The shared categories as they are stored: id, name, colour, and the icon key of a made one.
function sharedCategoryList() {
  return ALL_CATEGORIES.filter(c => isSharedCategory(c.id) && !c.orphan).map(c => ({ id: c.id, label: c.label, tone: categoryTone(c), icon: c.iconKey || null }));
}
// How many shared categories there are: the stored list holds at most MAX_CATEGORIES - 1, so
// the personal category always has its place on Debora's phone.
function sharedCategoryCount() {
  return ALL_CATEGORIES.filter(c => isSharedCategory(c.id)).length;
}
// The owner of the other phone, for "Victor sees it too".
function otherPhoneOwner() {
  const other = DEFAULT_PEOPLE.find(p => p.id !== DATA.identity) || DEFAULT_PEOPLE[1];
  const person = PEOPLE.find(p => p.id === other.id);
  return person ? person.label : other.label;
}
// The line under a category in the lists of Settings: what its kind means.
function categoryKindNote(cat) {
  const kind = categoryKind(cat.id);
  if (kind === 'apart') return 'Not in the house total';
  if (kind === 'mine') return 'Only on my phone';
  return '';
}
function openCategoriesSheet() {
  const chevron = '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  // the personal category is fixed: it carries its owner's name and cannot be changed here
  const row = (cat) => {
    const locked = cat.id === 'debora';
    const note = categoryKindNote(cat);
    return `<button type="button" class="set-row" ${locked ? 'disabled' : `data-id="${cat.id}"`}><span class="set-mark" style="background:${categoryTone(cat)}">${categoryArtHTML(cat)}</span><span class="grow"><b>${escapeHTML(cat.label)}</b>${note ? `<small>${note}</small>` : ''}</span>${locked ? '' : chevron}</button>`;
  };
  const body = openSetSheet('Categories', `
    <div class="set-list">${CATEGORIES.map(row).join('')}</div>
    ${CATEGORIES.length < MAX_CATEGORIES ? `<button type="button" class="btn-primary btn-wide" id="sheet-cat-add">Add a category</button>` : '<p class="set-note">That is the most the app holds, so adding an expense stays quick.</p>'}
  `);
  body.querySelectorAll('.set-row[data-id]').forEach(btn => btn.addEventListener('click', () => openCategoryEditor(btn.dataset.id)));
  const add = document.getElementById('sheet-cat-add');
  if (add) add.addEventListener('click', () => openCategoryEditor(null));
}
// The three kinds a new category can have, as the editor offers them (Debora's pick, 18 Dec 2026).
function categoryKindOptions() {
  const other = otherPhoneOwner();
  return [
    { kind: 'house', title: 'House', note: 'Counts in the total. Both phones see it.' },
    { kind: 'apart', title: 'Apart, both see it', note: `Not in the total. ${other} sees it too.` },
    { kind: 'mine', title: 'Only on my phone', note: `Not in the total. Never sent to ${other}.` },
  ];
}
function openCategoryEditor(id) {
  const list = sharedCategoryList();
  const cat = id ? ALL_CATEGORIES.find(c => c.id === id) : null;
  const ownList = cleanOwnCategories(DATA.ownCategories);
  const isOwn = !!id && !isSharedCategory(id);
  // a stand in ("Other") is not in the stored list yet. Saving it here makes it a real category again.
  const stored = isOwn ? ownList.find(c => c.id === id) : list.find(c => c.id === id);
  const current = id ? (stored || (cat && cat.orphan ? { id, label: cat.label, tone: categoryTone(cat), icon: 'star' } : null)) : null;
  const made = !current || (cat && cat.custom);
  const used = id ? DATA.expenses.filter(e => e.category === id).length : 0;
  const draft = current ? { ...current } : { id: null, label: '', tone: CATEGORY_TONES.find(t => !CATEGORIES.some(c => categoryTone(c) === t)) || CATEGORY_TONES[0], icon: 'star' };
  // a new category picks one of three kinds. A shared one can move between House and Apart,
  // because both live in the shared data. Only mine stays as it is: moving it would send
  // expenses that were promised to stay on this phone, or take shared ones away
  draft.kind = id ? categoryKind(id) : 'house';
  const sharedFull = sharedCategoryCount() >= MAX_CATEGORIES - 1;
  if (!id && sharedFull) draft.kind = 'mine';
  const options = categoryKindOptions().filter(o => (id ? o.kind !== 'mine' : true));
  const kindPicker = isOwn
    ? `<div class="field-label">In the house total?
      <div class="set-fixed"><b>Only on my phone</b><span>Not in the total. Never sent to ${escapeHTML(otherPhoneOwner())}.</span></div>
    </div>`
    : `<div class="field-label"><span id="cat-kind-label">In the house total?</span>
      <div class="kind-opts" id="cat-kinds" role="radiogroup" aria-labelledby="cat-kind-label">${options.map(o => {
        const off = !id && sharedFull && o.kind !== 'mine';
        return `<button type="button" class="kind-opt" role="radio" data-kind="${o.kind}"${off ? ' disabled' : ''}><span class="kind-dot" aria-hidden="true"></span><span><b>${escapeHTML(o.title)}</b><small>${escapeHTML(off ? 'Full. Remove a House or Apart category first.' : o.note)}</small></span></button>`;
      }).join('')}</div>
    </div>`;

  const body = openSetSheet(current ? 'Edit category' : 'New category', `
    <label class="field-label">Name
      <input type="text" id="cat-name" maxlength="24" autocomplete="off" enterkeyhint="done">
    </label>
    <div class="field-label">Colour
      <div class="set-swatches" id="cat-tones" role="group" aria-label="Colour">${CATEGORY_TONES.map((t, i) => `<button type="button" class="set-swatch" data-tone="${t}" aria-label="${CATEGORY_TONE_NAMES[i]}" style="background:${t}"></button>`).join('')}</div>
    </div>
    ${made ? `<div class="field-label">Icon
      <div class="set-icons" id="cat-icons" role="group" aria-label="Icon">${Object.keys(CUSTOM_ICONS).map(k => `<button type="button" class="set-icon" data-icon="${k}" aria-label="${CUSTOM_ICON_NAMES[k] || k}">${customIconSVG(k)}</button>`).join('')}</div>
    </div>` : ''}
    ${kindPicker}
    <button type="button" class="btn-primary btn-wide" id="cat-save">${current ? 'Save' : 'Add category'}</button>
    ${current ? (used > 0
      ? `<p class="set-note center">It holds ${used === 1 ? '1 expense' : `${used} expenses`}, so it cannot be removed.</p>`
      : (isOwn || list.length > 1 ? '<button type="button" class="btn-danger" id="cat-remove">Remove this category</button>' : '')) : ''}
  `);
  const name = document.getElementById('cat-name');
  name.value = draft.label;
  const paint = () => {
    body.querySelectorAll('.set-swatch').forEach(b => { const on = b.dataset.tone.toLowerCase() === String(draft.tone).toLowerCase(); b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    body.querySelectorAll('.set-icon').forEach(b => { const on = b.dataset.icon === draft.icon; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); b.style.background = on ? draft.tone : ''; });
    body.querySelectorAll('.kind-opt').forEach(b => { const on = b.dataset.kind === draft.kind; b.classList.toggle('active', on); b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
  };
  body.querySelectorAll('.set-swatch').forEach(b => b.addEventListener('click', () => { draft.tone = b.dataset.tone; paint(); }));
  body.querySelectorAll('.set-icon').forEach(b => b.addEventListener('click', () => { draft.icon = b.dataset.icon; paint(); }));
  body.querySelectorAll('.kind-opt').forEach(b => b.addEventListener('click', () => { draft.kind = b.dataset.kind; paint(); }));
  // a radio group: the arrow keys move the choice, and only the chosen row is a tab stop
  const kindsEl = document.getElementById('cat-kinds');
  if (kindsEl) kindsEl.addEventListener('keydown', (ev) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
    if (!step) return;
    ev.preventDefault();
    const opts = [...kindsEl.querySelectorAll('.kind-opt:not(:disabled)')];
    const at = opts.findIndex(o => o.dataset.kind === draft.kind);
    const next = opts[(at + step + opts.length) % opts.length];
    draft.kind = next.dataset.kind; paint(); next.focus();
  });
  paint();

  document.getElementById('cat-save').addEventListener('click', () => {
    const label = name.value.replace(/\s+/g, ' ').trim();
    if (!label) { showToast('Give it a name'); return; }
    const icon = made ? draft.icon : (current ? current.icon : null);
    if (draft.kind === 'mine') {
      // Only mine: saved on this phone and nowhere else
      const entry = { id: draft.id || OWN_PREFIX + Date.now().toString(36), label, tone: draft.tone, icon: icon || 'star' };
      DATA.ownCategories = ownList.some(c => c.id === entry.id) ? ownList.map(c => (c.id === entry.id ? entry : c)) : ownList.concat([entry]);
      applySettings();
      saveData();
      renderChoiceToggles();
      renderCurrentView();
    } else {
      const entry = { id: draft.id || 'c' + Date.now().toString(36), label, tone: draft.tone, icon };
      const next = list.some(c => c.id === entry.id) ? list.map(c => (c.id === entry.id ? entry : c)) : list.concat([entry]);
      const apartNow = [...APART_IDS].filter(x => x !== entry.id);
      const apartNext = draft.kind === 'apart' ? apartNow.concat([entry.id]) : apartNow;
      // the Apart list is sent only when it changes, so a rename never rewrites it
      const changed = apartNext.slice().sort().join() !== [...APART_IDS].sort().join();
      saveSettings({ categories: next }, changed ? apartNext : undefined);
    }
    showToast(current ? 'Category saved' : `${label} added`);
    openCategoriesSheet();
  });
  const remove = document.getElementById('cat-remove');
  if (remove) remove.addEventListener('click', () => {
    if (isOwn) {
      DATA.ownCategories = ownList.filter(c => c.id !== id);
      applySettings();
      saveData();
      renderChoiceToggles();
      renderCurrentView();
    } else {
      saveSettings({ categories: list.filter(c => c.id !== id) }, APART_IDS.has(id) ? [...APART_IDS].filter(x => x !== id) : undefined);
    }
    showToast('Category removed');
    openCategoriesSheet();
  });
}

/* currencies */

function openCurrenciesSheet(search) {
  const travel = travelCurrencies();
  // only a typed text counts as a search: a click event must never be read as one
  search = typeof search === 'string' ? search : '';
  const query = search.trim().toLowerCase();
  const full = travel.length >= MAX_TRAVEL_CURRENCIES;
  const starters = ['USD', 'GBP', 'THB', 'VND', 'IDR', 'JPY', 'AUD', 'CHF', 'MXN', 'INR'];
  const pool = allCurrencyCodes().filter(c => c !== mainCurrency() && !travel.includes(c));
  // "dol" matches dozens of dollars: a code that starts with the text comes first, then the
  // currencies travellers use most, then the rest by code
  const rank = (c) => (c.toLowerCase().startsWith(query) ? 0 : starters.includes(c) ? 1 + starters.indexOf(c) : 100);
  const found = (query
    ? pool.filter(c => c.toLowerCase().includes(query) || currencyName(c).toLowerCase().includes(query)).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    : starters.filter(c => pool.includes(c))).slice(0, 12);

  const body = openSetSheet('Currencies', `
    <div class="field-label">Main currency
      <div class="set-fixed"><b>${mainCurrency()}</b><span>${escapeHTML(currencyName(mainCurrency()))}</span></div>
    </div>
    <p class="set-note">Your totals, budgets and Stats are shown in this currency.</p>
    <div class="field-label">Other currencies, up to ${MAX_TRAVEL_CURRENCIES}
      <div class="set-list">${travel.length ? travel.map(code => `<div class="set-row static"><b class="code">${code}</b><span class="grow">${escapeHTML(currencyName(code))}<small>1 ${escapeHTML(currencyMark(mainCurrency()))} = ${rateFor(code) ? escapeHTML(rateText(rateFor(code), code)) : 'no rate yet'} · ${escapeHTML(rateAgeText(code).replace(/^updated /, ''))}</small></span><button type="button" class="set-btn quiet small" data-remove="${code}">Remove</button></div>`).join('') : '<p class="set-note">None. The app shows the main currency only.</p>'}</div>
    </div>
    ${full ? `<p class="set-note">Remove one to add another.</p>` : `
    <div class="field-label">Add a currency
      <input type="text" id="cur-search" placeholder="Search, for example dollar or USD" autocomplete="off" autocapitalize="off" enterkeyhint="search">
      <div class="set-list" id="cur-found">${found.map(code => `<button type="button" class="set-row" data-add="${code}"><b class="code">${code}</b><span class="grow">${escapeHTML(currencyName(code))}${rateIsFetchable(code) && rateIsFetchable(mainCurrency()) ? '' : '<small>manual rate</small>'}</span>${SET_PLUS}</button>`).join('') || '<p class="set-note">No currency with that name.</p>'}</div>
    </div>`}
    <div id="cur-rate-box"></div>
  `);
  const input = document.getElementById('cur-search');
  if (input) {
    input.value = search || '';
    input.addEventListener('input', () => {
      const at = input.selectionStart;
      openCurrenciesSheet(input.value);
      const again = document.getElementById('cur-search');
      again.focus();
      try { again.setSelectionRange(at, at); } catch (e) { /* not every keyboard allows it */ }
    });
  }
  body.querySelectorAll('[data-remove]').forEach(btn => btn.addEventListener('click', () => {
    saveSettings({ currencies: travel.filter(c => c !== btn.dataset.remove) });
    showToast(`${btn.dataset.remove} removed. Old expenses keep it.`);
    openCurrenciesSheet();
  }));
  body.querySelectorAll('[data-add]').forEach(btn => btn.addEventListener('click', () => {
    const code = btn.dataset.add;
    if (rateIsFetchable(code) && rateIsFetchable(mainCurrency())) { addTravelCurrency(code, null); return; }
    // a currency the rate service does not know: ask for the rate before it is switched on
    const boxEl = document.getElementById('cur-rate-box');
    boxEl.innerHTML = `<div class="field-label">How many ${code} is 1 ${mainCurrency()}?
      <div class="set-rate-row"><input type="number" id="cur-rate" inputmode="decimal" min="0" step="any" placeholder="0"><button type="button" class="set-btn" id="cur-rate-add">Add ${code}</button></div></div>`;
    document.getElementById('cur-rate').focus();
    document.getElementById('cur-rate-add').addEventListener('click', () => {
      const rate = parseFloat(document.getElementById('cur-rate').value);
      if (!(rate > 0)) { showToast('Type the rate first'); return; }
      addTravelCurrency(code, rate);
    });
  }));
}
async function addTravelCurrency(code, typedRate) {
  const travel = travelCurrencies();
  if (travel.includes(code) || travel.length >= MAX_TRAVEL_CURRENCIES) return;
  const manualRates = { ...(DATA.settings.manualRates || {}) };
  if (typedRate) manualRates[code] = typedRate;
  saveSettings({ currencies: travel.concat([code]), manualRates });
  if (!typedRate) await refreshExchangeRate();
  showToast(rateFor(code) ? `${code} added` : `${code} added. It needs a connection once, to get its rate.`);
  if (state.view === 'tools') renderSettings();
  openCurrenciesSheet();
}

/* main currency */

// Changing the main currency rewrites nothing that is stored. It writes one fixed rate from
// every currency a value was ever frozen in to the new main one, and from then on mainValue
// and budgetFor read the old figures through it. "rate" is how many units of the new
// currency one unit of the present main currency buys today.
function changeMainCurrency(code, rate) {
  const old = mainCurrency();
  if (!/^[A-Z]{3}$/.test(code) || code === old || !(rate > 0) || !isFinite(rate)) return false;
  const s = cleanSettings(DATA.settings);
  const bridges = { ...s.bridges };
  const bases = new Set([FIRST_MAIN_CURRENCY, old, ...budgetBases()]);
  DATA.expenses.concat(DATA.loans || []).forEach(e => bases.add(e.base || FIRST_MAIN_CURRENCY));
  Object.keys(bridges).forEach(key => bases.add(key.slice(0, 3)));
  bases.forEach(base => {
    if (base === code) return;
    // bridgeRate also reads a rate held the other way round
    const toOld = bridgeRate(base, old);
    if (toOld > 0) bridges[`${base}>${code}`] = toOld * rate;
  });

  // the rates of the other currencies were counted from the old main currency
  const travel = travelCurrencies();
  const rest = travel.filter(c => c !== code);
  // the old main currency must stay in use, or every expense paid in it could not be edited
  if (rest.length >= MAX_TRAVEL_CURRENCIES) return false;
  const others = rest.concat([old]);
  const fetched = liveRates();
  const now = new Date().toISOString();
  const live = {};
  const manualRates = {};
  const keepLive = rateIsFetchable(code);
  others.forEach(c => {
    const before = c === old ? 1 : rateFor(c);
    if (!before) return;
    const stamp = c === old ? now : fetched[c] && fetched[c].updatedAt;
    if (keepLive && rateIsFetchable(c) && stamp) live[c] = { rate: before / rate, updatedAt: stamp };
    else manualRates[c] = before / rate;
  });
  DATA.rates = live;
  DATA.ratesBase = code;
  state.displayCurrency = code;
  DATA.lastCurrency = code;
  saveSettings({ main: code, bridges, currencies: others, manualRates });
  refreshExchangeRate().then(() => { if (state.view === 'tools') renderSettings(); });
  return true;
}

// Today's rate from the main currency to another one: the one the app already holds, or
// one fetched now. Null when neither is possible, and the person types it.
async function rateToCurrency(code) {
  const main = mainCurrency();
  if (travelCurrencies().includes(code) && rateFor(code)) return rateFor(code);
  if (!rateIsFetchable(code) || !rateIsFetchable(main)) return null;
  const ask = (async () => {
    try {
      const res = await fetch(`${RATE_BASE}/${main}`);
      if (!res.ok) return null;
      const data = await res.json();
      return data.rates && data.rates[code] > 0 ? data.rates[code] : null;
    } catch (e) {
      return null;
    }
  })();
  // a slow connection must not hold the person: after five seconds the rate is typed
  return Promise.race([ask, new Promise(done => setTimeout(() => done(null), 5000))]);
}

function openMainCurrencySheet(search) {
  const main = mainCurrency();
  search = typeof search === 'string' ? search : '';
  const query = search.trim().toLowerCase();
  const first = travelCurrencies().concat(['EUR', 'USD', 'GBP', 'THB', 'MXN', 'AUD', 'CHF', 'JPY', 'IDR', 'VND', 'INR']).filter((c, i, list) => list.indexOf(c) === i);
  const pool = allCurrencyCodes().filter(c => c !== main);
  const rank = (c) => (c.toLowerCase().startsWith(query) ? 0 : first.includes(c) ? 1 + first.indexOf(c) : 100);
  const found = (query
    ? pool.filter(c => c.toLowerCase().includes(query) || currencyName(c).toLowerCase().includes(query)).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    : first.filter(c => pool.includes(c))).slice(0, 8);
  const body = openSetSheet('Main currency', `
    <div class="field-label">Now
      <div class="set-fixed"><b>${main}</b><span>${escapeHTML(currencyName(main))}</span></div>
    </div>
    <div class="field-label">Change to
      <input type="text" id="main-search" placeholder="Search, for example dollar or USD" autocomplete="off" autocapitalize="off" enterkeyhint="search">
      <div class="set-list" id="main-found">${found.map(code => `<button type="button" class="set-row" data-main="${code}"><b class="code">${code}</b><span class="grow">${escapeHTML(currencyName(code))}</span></button>`).join('') || '<p class="set-note">No currency with that name.</p>'}</div>
    </div>
  `);
  const input = document.getElementById('main-search');
  input.value = search;
  input.addEventListener('input', () => {
    openMainCurrencySheet(input.value);
    const again = document.getElementById('main-search');
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  body.querySelectorAll('[data-main]').forEach(btn => btn.addEventListener('click', () => confirmMainCurrency(btn.dataset.main)));
}

// The step before the change: what will be different, the rate that will be used, and a
// way back. Nothing is asked, the person reads and confirms.
let mainConfirmTurn = 0;
async function confirmMainCurrency(code) {
  const turn = ++mainConfirmTurn;
  const main = mainCurrency();
  const name = currencyName(code);
  const travel = travelCurrencies();
  if (!travel.includes(code) && travel.length >= MAX_TRAVEL_CURRENCIES) {
    openSetSheet('One currency too many', `
      <p class="set-info-text">${main} stays in use as an other currency after the change, and you already have ${MAX_TRAVEL_CURRENCIES}. Remove one first.</p>
      <button type="button" class="set-btn wide" id="main-edit-others">Edit other currencies</button>`);
    document.getElementById('main-edit-others').addEventListener('click', () => openCurrenciesSheet());
    return;
  }
  const example = travel.find(c => c !== code) || main;
  openSetSheet(`Change main currency to ${name}?`, `
    <p class="set-info-text">Your totals, budgets and Stats will show in ${code}, also for the past.</p>
    <div class="set-ratebox" id="main-ratebox"><span>Getting today\u2019s rate\u2026</span></div>
    <p class="set-info-text">What you paid stays the same. An expense of ${escapeHTML(formatMoney(500, example))} is still ${escapeHTML(formatMoney(500, example))}.</p>
    <div class="set-two"><button type="button" class="set-btn quiet wide" id="main-cancel">Cancel</button><button type="button" class="set-btn wide" id="main-go" disabled>Change</button></div>
  `);
  document.getElementById('main-cancel').addEventListener('click', closeSetSheet);
  let rate = await rateToCurrency(code);
  // another currency was tapped, or the sheet was filled with something else, while the rate was on its way
  const box = document.getElementById('main-ratebox');
  const go = document.getElementById('main-go');
  if (turn !== mainConfirmTurn || !box || !go || mainCurrency() !== main) return;
  if (rate) {
    box.innerHTML = `<span>Past expenses are converted at today\u2019s rate</span><b>1 ${main} = ${escapeHTML(rateWords(rate))} ${code}</b>`;
    go.disabled = false;
  } else {
    box.innerHTML = `<label for="main-rate">Type today\u2019s rate. How many ${code} is 1 ${main}?</label><input type="number" id="main-rate" inputmode="decimal" min="0" step="any" placeholder="0">`;
    const typed = document.getElementById('main-rate');
    typed.addEventListener('input', () => { rate = parseFloat(typed.value); go.disabled = !(rate > 0); });
  }
  go.addEventListener('click', () => {
    if (!changeMainCurrency(code, rate)) return;
    closeSetSheet();
    showToast(`Main currency is now ${code}`);
  });
}

/* people */

function personInUse(id) {
  return DATA.expenses.some(e => e.paidBy === id) || (DATA.loans || []).some(l => l.from === id || l.to === id);
}
function openPeopleSheet(addOne) {
  const draft = PEOPLE.filter(p => !p.orphan).map(p => ({ id: p.id, label: p.label, tone: p.tone }));
  if (addOne && draft.length < MAX_PEOPLE) draft.push({ id: null, label: '' });
  const fixed = (id) => DEFAULT_PEOPLE.some(d => d.id === id);

  const draw = () => {
    const body = openSetSheet('People', `
      <div class="set-list plain">${draft.map((p, i) => `<div class="set-person-row"><span class="set-avatar" aria-hidden="true">${escapeHTML((p.label || '?').charAt(0))}</span><input type="text" data-i="${i}" maxlength="20" autocomplete="off" placeholder="Name" aria-label="Name ${i + 1}">${fixed(p.id) ? '' : (p.id && personInUse(p.id) ? '<small class="set-inuse">has expenses, so stays</small>' : `<button type="button" class="set-btn quiet small" data-drop="${i}">Remove</button>`)}</div>`).join('')}</div>
      ${draft.length < MAX_PEOPLE ? `<button type="button" class="set-btn quiet" id="person-more">${SET_PLUS}Add a person</button>` : ''}
      <p class="set-note">Everyone here can be chosen under "Paid by", and Stats shows what each of them paid. The names are the same on both phones.</p>
      <button type="button" class="btn-primary btn-wide" id="people-save">Save</button>
    `);
    body.querySelectorAll('input[data-i]').forEach(input => {
      input.value = draft[+input.dataset.i].label;
      input.addEventListener('input', () => { draft[+input.dataset.i].label = input.value; });
    });
    body.querySelectorAll('[data-drop]').forEach(btn => btn.addEventListener('click', () => { draft.splice(+btn.dataset.drop, 1); draw(); }));
    const more = document.getElementById('person-more');
    if (more) more.addEventListener('click', () => { draft.push({ id: null, label: '' }); draw(); });
    document.getElementById('people-save').addEventListener('click', () => {
      const people = draft.map((p, i) => ({ id: p.id || 'p' + Date.now().toString(36) + i, label: plainName(p.label), tone: p.tone }));
      if (people.some(p => !p.label)) { showToast('Every person needs a name'); return; }
      saveSettings({ people });
      closeSetSheet();
      showToast('People saved');
    });
    const empty = body.querySelector('input[data-i]:placeholder-shown');
    if (addOne && empty) empty.focus();
  };
  draw();
}
