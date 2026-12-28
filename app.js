/* Platedex: spot license plates, fill your dex. No build step, no frameworks. */
(() => {
  'use strict';

  const STORE_KEY = 'platedex.v1';
  const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, shiny: 3 };
  const RARITY_LABEL = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', shiny: 'Shiny' };

  const app = document.getElementById('app');
  const sheetRoot = document.getElementById('sheet-root');

  let catalog = null;          // plates.json
  let plateIndex = {};         // plateId -> { plate, state }
  let save = loadSave();
  let justCollected = null;    // plate id to animate on next render

  // ---------- Save data (stays on this phone) ----------
  function loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && typeof s === 'object' && s.collected) { s.sightings = s.sightings || {}; s.levels = s.levels || {}; return s; }
    } catch (_) { /* fall through */ }
    return { collected: {}, seenIntro: false, sightings: {}, levels: {} };
  }
  // Every save also wakes the account backup (crew.js waits a few seconds, then uploads).
  const persistHooks = [];
  function persist() {
    localStorage.setItem(STORE_KEY, JSON.stringify(save));
    for (const fn of persistHooks) { try { fn(); } catch (_) { /* never block saving */ } }
  }
  // Remove spots from the log and remember them, so a backup from another phone
  // can't bring back something you undid. Kept 90 days.
  const logKey = (e) => `${e.p}|${e.t}|${e.k}`;
  function dropLog(test) {
    if (!save.log) return;
    const gone = save.log.filter(test);
    if (!gone.length) return;
    save.log = save.log.filter((e) => !test(e));
    const now = new Date().toISOString();
    save.gone = [...(save.gone || []), ...gone.map((e) => ({ k: logKey(e), at: now }))].slice(-3000);
  }
  const has = (id) => Boolean(save.collected[id]);

  // ---------- Helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // "a" or "an" before a state name (an Ohio plate, a Utah plate).
  const aState = (name) => `${/^[AIO]/.test(name) ? 'an' : 'a'} ${name}`;

  // A made-up but stable serial for each plate, so your dex feels like real plates.
  function serialFor(id) {
    let h = 2166136261;
    for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    const L = 'ABCDEFGHJKLMNPRSTUVWXYZ';
    const a = (n) => L[Math.abs(n) % L.length];
    const num = String(Math.abs(h) % 9000 + 1000);
    return `${a(h)}${a(h >> 5)}${a(h >> 10)} ${num}`;
  }

  function stateStats(state) {
    const total = state.plates.length;
    const got = state.plates.filter((p) => has(p.id)).length;
    const shinies = state.plates.filter((p) => p.rarity === 'shiny');
    const shinyGot = shinies.filter((p) => has(p.id)).length;
    return { total, got, shinyTotal: shinies.length, shinyGot };
  }

  // ---------- State card levels ----------
  // Every repeat sighting of a plate you've collected is a point for its state.
  // Cash points in to frame that state's card: bronze, then silver, then gold.
  // Nine steps: Bronze 1-3 stars, Silver 1-3 stars, Gold 1-3 stars. The state's badge
  // changes color by tier and shows the stars. (Same 35 points in total as the old 3 levels.)
  const LEVELS = [
    { name: 'Bronze', stars: 1, cost: 2 }, { name: 'Bronze', stars: 2, cost: 2 }, { name: 'Bronze', stars: 3, cost: 1 },
    { name: 'Silver', stars: 1, cost: 3 }, { name: 'Silver', stars: 2, cost: 3 }, { name: 'Silver', stars: 3, cost: 4 },
    { name: 'Gold', stars: 1, cost: 6 }, { name: 'Gold', stars: 2, cost: 7 }, { name: 'Gold', stars: 3, cost: 7 },
  ];
  const lvlName = (l) => (l ? `${LEVELS[l - 1].name} ${'\u2605'.repeat(LEVELS[l - 1].stars)}` : '');
  // Older saves used 3 levels (Bronze/Silver/Gold); each maps to that tier with 3 stars.
  if (save.levelScale !== 2) {
    for (const k of Object.keys(save.levels || {})) save.levels[k] = Math.min(9, (Number(save.levels[k]) || 0) * 3);
    save.levelScale = 2;
    localStorage.setItem(STORE_KEY, JSON.stringify(save));
  }
  const levelOf = (stateId) => Math.min(LEVELS.length, Math.max(0, Number(save.levels[stateId]) || 0));
  const spentFor = (lvl) => LEVELS.slice(0, lvl).reduce((a, l) => a + l.cost, 0);
  // Plate of the Day points only count while that day's plate is still checked off.
  // (An unchecked plate can come back through crew sync or the backup, so check here.)
  function bonusOf(stateId) {
    const stored = Number((save.bonus || {})[stateId]) || 0;
    if (!stored) return 0;
    const backed = Object.values(save.daily || {}).filter((id) => has(id) && plateIndex[id] && plateIndex[id].state.id === stateId).length * 3;
    return Math.min(stored, backed);
  }
  function statePoints(state) {
    const earned = state.plates.reduce((a, p) => a + (has(p.id) ? (Number(save.sightings[p.id]) || 0) : 0), 0);
    const bonus = bonusOf(state.id);
    return Math.max(0, earned + bonus - spentFor(levelOf(state.id)));
  }
  const tierOf = (stateId) => Math.ceil(levelOf(stateId) / 3);
  const lvlClass = (stateId) => (levelOf(stateId) ? ` lvl-${tierOf(stateId)}` : '');
  const starsHtml = (stateId) => (levelOf(stateId) ? `<i class="sh-stars">${'&#9733;'.repeat(LEVELS[levelOf(stateId) - 1].stars)}</i>` : '');

  const MOTIFS = window.PLATE_MOTIFS || { SCENES: {}, EMBLEMS: {} };

  // Fill a serial pattern: D = digit, L = letter, anything else stays as is.
  function serialFromPattern(id, pattern) {
    let h = 2166136261;
    for (const ch of id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    const L = 'ABCDEFGHJKLMNPRSTVWXYZ';
    let out = '';
    for (const c of pattern) {
      h = Math.imul(h ^ (h >>> 13), 2246822507);
      const n = Math.abs(h);
      if (c === 'D') out += String(n % 10);
      else if (c === 'L') out += L[n % L.length];
      else out += c;
    }
    return out;
  }

  // Detailed plates (art.v === 2), matched to real photos.
  // A soft outline in the opposite tone of the text, so words stay readable over
  // scenes. On a plain background it blends in and you don't see it.
  function halo(color) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(color || '').trim());
    if (!m) return '';
    const n = parseInt(m[1], 16);
    const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return `--halo:${l > 0.6 ? 'rgba(18,24,40,.7)' : 'rgba(255,255,255,.92)'};`;
  }

  function plateArtV2(plate, state, a, { big, faded, mask }) {
    const owned = has(plate.id);
    const cls = ['plate', 'v2'];
    if (plate.rarity === 'shiny' && owned && !faded) cls.push('shiny-owned');
    if (faded) cls.push('faded');
    if (faded && plate.rarity === 'shiny') cls.push('shiny-faded');
    if (a.shift) cls.push(`shift-${a.shift}`);
    if (a.emblem) cls.push('has-emblem');
    const st = a.state || {};
    const se = a.serial || {};
    const sl = a.slogan || null;
    const scene = a.scene && MOTIFS.SCENES[a.scene]
      ? `<svg class="scene" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">${MOTIFS.SCENES[a.scene]}</svg>` : '';
    const emblem = a.emblem && MOTIFS.EMBLEMS[a.emblem]
      ? `<svg class="emblem" viewBox="0 0 40 40" aria-hidden="true">${MOTIFS.EMBLEMS[a.emblem]}</svg>` : '';
    // serial.text = a fixed joke serial (state humor). Hidden as ? marks until collected.
    const serialText = (faded || mask) ? (se.text ? se.text.replace(/[A-Z0-9]/g, '?') : se.pattern.replace(/[DL]/g, '?'))
      : (se.text || serialFromPattern(plate.id, se.pattern));
    const prefix = se.prefix
      ? `<span class="vprefix${se.prefix.length > 2 ? ' p3' : ''}" style="color:${esc(se.prefixColor || se.color)}">${[...se.prefix].map(esc).join('<br>')}</span>` : '';
    const corner = a.corner === 'dash' ? `<i class="corner dash" style="background:${esc(a.cornerColor || '#1D2F8C')}"></i>`
      : a.corner === 'year' ? '<i class="corner year">YEAR</i>'
      : a.corner === 'sticker' ? '<i class="corner sticker">17</i>' : '';
    // Room for the art, in plate units (a plate is 200 wide, with an 8-unit margin on each side).
    // gap = split the serial around art in the middle; lane = keep it beside art at the edge.
    const pct = (n) => `${(n / 1.84).toFixed(2)}%`;
    const gap = se.gap;
    const room = gap ? `width:100%;margin:0;grid-template-columns:${pct(gap.x - gap.w / 2 - 8)} minmax(0,1fr);column-gap:${pct(gap.w)};`
      : se.lane ? `align-self:stretch;margin:0 ${pct(192 - se.lane[1])} 0 ${pct(se.lane[0] - 8)};` : '';
    const serialHtml = gap ? `<span class="half">${esc(serialText.slice(0, gap.at))}</span><span class="half">${esc(serialText.slice(gap.at))}</span>` : esc(serialText);
    return `
      <div class="${cls.join(' ')}" style="background:${esc(a.bg)};${a.border ? `border-color:${esc(a.border)};box-shadow:inset 0 0 0 2px #fff, inset 0 0 0 4px ${esc(a.border)}, 3px 3px 0 var(--ink);` : ''}${big ? 'border-width:3px' : ''}">
        ${scene}${emblem}
        <i class="bolt l"></i><i class="bolt r"></i>
        <span class="v2-top">
          ${a.month ? `<span class="month" style="color:${esc(a.month.color || '#C8312B')}">${esc(a.month.text)}</span>` : ''}
          <span class="v2-state ${esc(st.style || 'caps')}" style="color:${esc(st.color || '#1D2F5C')};${halo(st.color || '#1D2F5C')}">${esc(st.text || state.name)}</span>
          ${corner}
        </span>
        <span class="v2-serial ${esc(se.font || 'tall')}${gap ? ' split' : ''}" style="${room}color:${esc(se.color || '#C8312B')};${halo(se.color || '#C8312B')}">${prefix}${serialHtml}</span>
        ${sl ? `<span class="v2-slogan ${esc(sl.style || 'script')}" style="color:${esc(sl.color || '#1D2F5C')};${halo(sl.color || '#1D2F5C')}">${esc(sl.text)}</span>` : '<span class="v2-slogan"></span>'}
        ${faded && plate.rarity === 'shiny' ? '<span class="shiny-tag">&#9733; SHINY</span>' : ''}
      </div>`;
  }

  function plateArt(plate, state, { big = false, faded = false, mask = false } = {}) {
    const a = plate.art || { bg: '#fff', fg: '#1F2A44', accent: '#A3241F', slogan: '' };
    if (a.v === 2) return plateArtV2(plate, state, a, { big, faded, mask });
    const owned = has(plate.id);
    const cls = ['plate'];
    if (plate.rarity === 'shiny' && owned && !faded) cls.push('shiny-owned');
    if (faded) cls.push('faded');
    if (faded && plate.rarity === 'shiny') cls.push('shiny-faded');
    if (a.shift) cls.push(`shift-${a.shift}`);
    if (a.emblem) cls.push('has-emblem');
    if (a.scene) cls.push('has-scene');
    const scene = a.scene && MOTIFS.SCENES[a.scene]
      ? `<svg class="scene" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">${MOTIFS.SCENES[a.scene]}</svg>` : '';
    const emblem = a.emblem && MOTIFS.EMBLEMS[a.emblem]
      ? `<svg class="emblem" viewBox="0 0 40 40" aria-hidden="true">${MOTIFS.EMBLEMS[a.emblem]}</svg>` : '';
    return `
      <div class="${cls.join(' ')}" style="background:${esc(a.bg)};color:${esc(a.fg)}${big ? ';border-width:3px' : ''}">
        ${scene}${emblem}
        <i class="bolt l"></i><i class="bolt r"></i>
        <span class="p-state" style="color:${esc(a.accent)}">${esc(state.name)}</span>
        <span class="p-serial">${a.prefix ? `<span class="vprefix" aria-hidden="true">${[...a.prefix].map(esc).join('<br>')}</span>` : ''}${(faded || mask) ? (a.prefix ? '????' : '??? ????') : esc(a.prefix ? serialFor(plate.id).slice(-4) : serialFor(plate.id))}</span>
        <span class="p-slogan">${esc(a.slogan || plate.name)}</span>
        ${faded && plate.rarity === 'shiny' ? '<span class="shiny-tag">&#9733; SHINY</span>' : ''}
      </div>`;
  }

  function setTab(name) {
    document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === name));
  }

  // ---------- US tile map ----------
  // One square per state on a road-atlas grid: [col, row]
  const GRID = {
    AK: [0, 0], ME: [11, 0], WI: [6, 1], VT: [10, 1], NH: [11, 1],
    WA: [1, 2], ID: [2, 2], MT: [3, 2], ND: [4, 2], MN: [5, 2], IL: [6, 2], MI: [7, 2], NY: [9, 2], MA: [10, 2],
    OR: [1, 3], NV: [2, 3], WY: [3, 3], SD: [4, 3], IA: [5, 3], IN: [6, 3], OH: [7, 3], PA: [8, 3], NJ: [9, 3], CT: [10, 3], RI: [11, 3],
    CA: [1, 4], UT: [2, 4], CO: [3, 4], NE: [4, 4], MO: [5, 4], KY: [6, 4], WV: [7, 4], VA: [8, 4], MD: [9, 4], DE: [10, 4],
    AZ: [2, 5], NM: [3, 5], KS: [4, 5], AR: [5, 5], TN: [6, 5], NC: [7, 5], SC: [8, 5], DC: [9, 5],
    OK: [4, 6], LA: [5, 6], MS: [6, 6], AL: [7, 6], GA: [8, 6],
    HI: [0, 7], TX: [4, 7], FL: [9, 7],
  };
  function tileMap() {
    const inGame = Object.fromEntries(catalog.states.map((s) => [s.id, s]));
    const C = 30, G = 3;
    const tiles = Object.entries(GRID).map(([code, [c, r]]) => {
      const x = c * (C + G), y = r * (C + G);
      const st = inGame[code];
      if (!st) {
        return `<g class="tile off"><rect x="${x}" y="${y}" width="${C}" height="${C}" rx="4"/><text x="${x + C / 2}" y="${y + C / 2 + 4}">${code}</text></g>`;
      }
      const t = stateStats(st);
      const frac = t.total ? t.got / t.total : 0;
      const done = t.total && t.got === t.total;
      const h = Math.round(C * frac);
      return `<a href="#/state/${code}" class="tile on${done ? ' done' : ''}${lvlClass(code)}" aria-label="${esc(st.name)}: ${t.got} of ${t.total} spotted">
        <rect x="${x}" y="${y}" width="${C}" height="${C}" rx="4" class="bg"/>
        ${h && !done ? `<rect x="${x + 1.5}" y="${y + C - h}" width="${C - 3}" height="${Math.max(0, h - 1.5)}" rx="2.5" class="fill"/>` : ''}
        <rect x="${x}" y="${y}" width="${C}" height="${C}" rx="4" class="edge"/>
        <text x="${x + C / 2}" y="${y + C / 2 + 4}">${code}</text>
        ${done ? `<text x="${x + C - 6}" y="${y + 9}" class="star">&#9733;</text>` : ''}
      </a>`;
    }).join('');
    const w = 12 * (C + G) - G, hgt = 8 * (C + G) - G;
    return `<figure class="tilemap"><svg viewBox="-2 -2 ${w + 4} ${hgt + 4}" role="img" aria-label="Map of states: filled tiles show how much of each state you've spotted">${tiles}</svg>
      <figcaption><span><i class="k part"></i>Spotting</span><span><i class="k full"></i>Complete</span><span><i class="k off"></i>Coming soon</span></figcaption></figure>`;
  }

  // ---------- Screens ----------
  // New Year's costume for a state's shield. The class only shows while that look is on.
  const costume = (s) => (window.NewYear ? window.NewYear.costume(catalog.states.indexOf(s)) : '');
  // One state on the home list.
  function stateRow(s) {
    const st = stateStats(s);
    const done = st.got === st.total;
    const p = Math.round((st.got / st.total) * 100);
    return `
      <a class="state-row" href="#/state/${esc(s.id)}">
        <span class="shield${done ? ' done' : ''}${lvlClass(s.id)}${costume(s)}">${esc(s.id)}${starsHtml(s.id)}</span>
        <span class="info">
          <span class="name">${esc(s.name)}</span>
          <span class="sub"><span>${st.got} / ${st.total} spotted</span>${st.shinyTotal ? `<b>${st.shinyGot}/${st.shinyTotal} &#9733;</b>` : ''}</span>
          <span class="meter" aria-hidden="true"><i style="width:${p}%"></i></span>
        </span>
        <span class="chev" aria-hidden="true">&rsaquo;</span>
      </a>`;
  }

  // ---------- Today at a glance (top of home) ----------
  // The day's reasons to play, one tap each: Plate of the Day, this week's bingo, a road trip.
  function todayRow() {
    const F = window.Fun;
    if (!F) return '';
    const { plate, state } = F.dailyPlate();
    const done = (save.daily || {})[F.dayKey()];
    const st = F.streak();
    const b = F.bingoState();
    const hits = b.hit.filter(Boolean).length;
    const toLine = Math.min(...[[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]].map((l) => l.filter((i) => !b.hit[i]).length).filter((n) => n > 0).concat([9]));
    const bingoSub = hits === 9 ? 'Blackout!' : b.lines.length ? `${b.lines.length} bingo${b.lines.length === 1 ? '' : 's'}! Keep going` : `${toLine} more for a line`;
    return `<div class="today-row">
      <a class="today-tile${done ? ' done' : ''}" href="#/extras/daily"><span class="tt-k">${done ? 'Done today &#10003;' : 'Today'}</span><b>Plate of the Day</b>
        <small>${esc(state.id)} ${esc(plate.name)}${st ? ` &middot; &#128293; ${st}` : ''}</small></a>
      <a class="today-tile" href="#/extras/bingo"><span class="tt-k">This week</span><b>Bingo ${hits}/9</b><small>${bingoSub}</small></a>
      <a class="today-tile go" href="#/trip"><span class="tt-k">Go</span><b>Road trip</b><small>Start one &rsaquo;</small></a>
    </div>`;
  }
  // One small goal that's close, so every spot feels like it's getting you somewhere.
  // It rotates each time the app opens, and sticks to states you can actually reach:
  // your Home Region and its neighbors before anything far away.
  const NEXT_SPIN = Math.floor(Math.random() * 1000); // picked once per app open
  function nextUp() {
    if (!catalog) return '';
    const pick = (list) => list[NEXT_SPIN % list.length];
    // A state with enough points to level up right now always wins.
    const ready = catalog.states.filter((st) => { const n = LEVELS[levelOf(st.id)]; return n && statePoints(st) >= n.cost; });
    let goal = null;
    if (ready.length) {
      const st = pick(ready);
      goal = { href: `#/state/${st.id}`, html: `<span>${esc(st.name)}</span> can level up to ${esc(lvlName(levelOf(st.id) + 1))}. Tap to cash in.` };
    } else {
      const near = (window.Fun && window.Fun.nearRegions) ? window.Fun.nearRegions() : null;
      const rows = catalog.states.map((st) => ({ st, got: st.plates.filter((p) => has(p.id)).length, left: st.plates.filter((p) => !has(p.id)).length }))
        .filter((x) => x.left > 0);
      const isNear = (x) => !near || near.includes(x.st.region);
      const close = (a, b) => a.left - b.left || b.got - a.got;
      // Nearby states you've started, closest to done first.
      let pool = rows.filter((x) => x.got > 0 && isNear(x)).sort(close).slice(0, 4);
      // Not enough nearby? Add your home-region states you haven't started yet.
      if (pool.length < 3) pool = pool.concat(rows.filter((x) => !x.got && near && x.st.region === near[0]).slice(0, 3 - pool.length));
      // Still nothing nearby: fall back to any started state.
      if (!pool.length) pool = rows.filter((x) => x.got > 0).sort(close).slice(0, 3);
      if (pool.length) {
        const x = pick(pool);
        goal = { href: `#/state/${x.st.id}`, html: x.got
          ? `<span>${x.left} more ${esc(x.st.name)} plate${x.left === 1 ? '' : 's'}</span>`
          : `Spot your first <span>${esc(x.st.name)}</span> plate` };
      }
    }
    if (!goal) return '';
    return `<a class="next-up" href="${goal.href}"><i aria-hidden="true">&#127919;</i><b>Next up:</b> ${goal.html}</a>`;
  }

  function renderHome() {
    setTab('states');
    const all = catalog.states.flatMap((s) => s.plates);
    const got = all.filter((p) => has(p.id)).length;
    const shinyAll = all.filter((p) => p.rarity === 'shiny');
    const shinyGot = shinyAll.filter((p) => has(p.id)).length;
    const pct = all.length ? Math.round((got / all.length) * 100) : 0;

    const sortMode = localStorage.getItem('platedex.sort');
    const az = sortMode === 'az';
    const shinyView = sortMode === 'shiny';
    const regions = [];
    for (const s of catalog.states) {
      let r = regions.find((x) => x.name === s.region);
      if (!r) { r = { name: s.region || 'More states', states: [] }; regions.push(r); }
      r.states.push(s);
    }

    app.innerHTML = `
      <div class="topbar home-top"><div class="hero"><h1>Plate<span>dex</span></h1></div><span class="brand">Platedex</span></div>
      <div class="totals"><span>${got} of ${all.length} plates</span><span class="shiny-count">${shinyGot} of ${shinyAll.length} shinies</span></div>
      <div class="meter" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Plates spotted"><i style="width:${pct}%"></i></div>
      ${window.Trip && window.Trip.active() ? window.Trip.homeCard() : todayRow()}
      ${nextUp()}
      <div class="sort-row">
        <div class="sort-toggle" role="group" aria-label="Sort states">
          <button type="button" data-sort="region" aria-pressed="${!az && !shinyView}" class="${az || shinyView ? '' : 'on'}">By region</button>
          <button type="button" data-sort="az" aria-pressed="${az}" class="${az ? 'on' : ''}">A&ndash;Z</button>
        </div>
        <div class="sort-toggle shiny-bubble"><button type="button" data-sort="${shinyView ? 'region' : 'shiny'}" aria-pressed="${shinyView}" class="shiny-tab${shinyView ? ' on' : ''}">&#9733; Shinies</button></div>
      </div>
      ${shinyView ? `<p class="shiny-lede">Barely on the road anymore. ${shinyGot} of ${shinyAll.length} found.</p>${regions.map((r) => {
        const rows = r.states.flatMap((st) => st.plates.filter((p) => p.rarity === 'shiny').map((p) => plateCard(p, st)));
        if (!rows.length) return '';
        const rGot = r.states.flatMap((st) => st.plates.filter((p) => p.rarity === 'shiny' && has(p.id))).length;
        return `<details class="region" data-region="${esc(r.name)}"${regionOpen(r.name, rGot) ? ' open' : ''}>
        <summary class="section-title"><span>${esc(r.name)}</span><span class="region-count">${rGot}/${rows.length} &#9733;</span></summary>
        <div class="plate-grid">${rows.join('')}</div></details>`;
      }).join('')}` : (az ? [{ name: 'All states A–Z', states: [...catalog.states].sort((a, b) => a.name.localeCompare(b.name)) }] : regions).map((r) => {
        const rp = r.states.flatMap((s) => s.plates);
        const rGot = rp.filter((p) => has(p.id)).length;
        const open = az ? regionOpen(r.name, 1) : regionOpen(r.name, rGot);
        return `
        <details class="region" data-region="${esc(r.name)}"${open ? ' open' : ''}>
        <summary class="section-title"><span>${esc(r.name)}</span><span class="region-count">${rGot}/${rp.length}</span></summary>
        <div class="state-list">
          ${r.states.map(stateRow).join('')}
        </div>
        </details>`;
      }).join('')}
    `;
    app.querySelectorAll('[data-sort]').forEach((b) => { b.onclick = () => { localStorage.setItem('platedex.sort', b.dataset.sort); const y = window.scrollY; renderHome(); window.scrollTo(0, y); }; });
    app.querySelectorAll('details.region').forEach((d) => d.addEventListener('toggle', () => {
      const m = regionPrefs(); m[d.dataset.region] = d.open; localStorage.setItem('platedex.regions', JSON.stringify(m));
    }));
  }

  // Which home-screen regions are unfolded. Remembered per phone; by default the
  // Northeast is open, plus any region you've already spotted plates in.
  function regionPrefs() {
    try { return JSON.parse(localStorage.getItem('platedex.regions')) || {}; } catch (e) { return {}; }
  }
  function regionOpen(name, got) {
    const m = regionPrefs();
    if (name in m) return m[name];
    return name === 'New England' || name === 'Mid-Atlantic' || got > 0;
  }

  function sortPlates(plates) {
    return [...plates].sort((a, b) => RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity]);
  }

  // Per-plate upgrades: every time you see a plate counts. The everyday local plate
  // you see constantly earns its own frame. (Repeats never count in competitions.)
  const PLATE_TIERS = [{ name: 'Bronze', at: 5 }, { name: 'Silver', at: 15 }, { name: 'Gold', at: 40 }];
  const plateCount = (id) => (has(id) ? 1 + (Number(save.sightings[id]) || 0) : 0);
  const plateTier = (id) => PLATE_TIERS.filter((t) => plateCount(id) >= t.at).length;

  function plateCard(p, state) {
    const owned = has(p.id);
    const n = plateCount(p.id);
    const tier = plateTier(p.id);
    const status = owned ? (n > 1 ? `&#10003; &times;${n}` : '&#10003; Spotted') : (p.rarity === 'shiny' ? 'Shiny' : RARITY_LABEL[p.rarity]);
    const cls = ['plate-card', owned ? 'owned' : 'missing', p.rarity === 'shiny' ? 'is-shiny' : '', justCollected === p.id ? 'just-got' : '', tier ? `ptier-${tier}` : ''].join(' ');
    const name = p.name;
    return `
      <button class="${cls}" data-plate="${esc(p.id)}" aria-label="${esc(owned ? `${p.name}, spotted. Open details` : `${name}, not spotted yet. Tap to check it off`)}">
        <span class="plate-wrap">${plateArt(p, state, { faded: !owned })}${owned ? (againLeft(p.id) ? `<span class="plus" data-plus="${esc(p.id)}" role="button" aria-label="Saw ${esc(p.name)} again">+1</span>` : `<span class="plus done" data-plus="${esc(p.id)}" role="button" aria-label="${esc(p.name)}: today's +1 is done">&#10003;</span>`) : ''}${tier ? `<span class="ptier-tag">${PLATE_TIERS[tier - 1].name}</span>` : ''}</span>
        <span class="label"><span class="nm">${esc(name)}</span><span class="st">${status}</span></span>
      </button>`;
  }

  function renderState(id) {
    setTab('states');
    const state = catalog.states.find((s) => s.id === id);
    if (!state) { location.hash = '#/'; return; }
    const st = stateStats(state);
    const pct = Math.round((st.got / st.total) * 100);
    const standard = sortPlates(state.plates.filter((p) => !p.specialty));
    const special = sortPlates(state.plates.filter((p) => p.specialty));
    const shinyLeft = st.shinyTotal - st.shinyGot;
    const idx = catalog.states.indexOf(state) + 1;

    app.innerHTML = `
      <div class="topbar"><a class="back" href="#/">&lsaquo; All states</a><span class="brand">Platedex</span></div>
      <div class="state-head">
        <span class="shield${lvlClass(state.id)}${costume(state)}"><small>STATE</small>${idx}${starsHtml(state.id)}</span>
        <h1 class="${state.name.length > 9 ? 'long' : ''}">${esc(state.name)}</h1>
      </div>
      <div class="state-progress">
        <div class="row"><span>${st.got} of ${st.total} spotted</span>${shinyLeft ? `<span class="left">${shinyLeft} ${shinyLeft === 1 ? 'shiny' : 'shinies'} left</span>` : (st.shinyTotal ? '<span class="left">All shinies found</span>' : '')}</div>
        <div class="meter" aria-hidden="true"><i style="width:${pct}%"></i></div>
      </div>
      ${levelPanel(state)}
      <h2 class="section-title">Standard plates</h2>
      <div class="plate-grid">${standard.map((p) => plateCard(p, state)).join('')}</div>
      ${special.length ? `<h2 class="section-title">Specialty plates</h2><div class="plate-grid">${special.map((p) => plateCard(p, state)).join('')}</div>` : ''}
      <div class="sg-card"><span class="sg-ico" aria-hidden="true">+</span><span><b>Missing a plate?</b><small>Seen ${esc(aState(state.name))} plate that isn&rsquo;t here? Tell us, and it could get drawn into the game.</small></span><button class="btn" type="button" id="suggest">Suggest</button></div>
    `;
    document.getElementById('suggest').onclick = () => suggestForm(state);
    justCollected = null;
    const cash = document.getElementById('cash-in');
    if (cash) cash.onclick = () => cashIn(state);
  }

  function levelPanel(state) {
    const lvl = levelOf(state.id);
    const pts = statePoints(state);
    const next = LEVELS[lvl];
    const sightings = state.plates.reduce((a, p) => a + (Number(save.sightings[p.id]) || 0), 0);
    if (!lvl && !sightings) {
      return `<p class="lvl-hint">Seen a plate here again? Tap its <b>+1</b>. Repeat sightings level up this state&rsquo;s card and give each plate its own Bronze, Silver and Gold frame.</p>`;
    }
    return `
      <div class="lvl-panel${lvlClass(state.id)}">${hint('levels')}
        <div class="lvl-now"><span class="lvl-medal">${lvl ? lvlName(lvl) : 'No badge color yet'}</span><span class="lvl-pts">${pts} point${pts === 1 ? '' : 's'}</span></div>
        ${next ? `<button class="btn${pts >= next.cost ? ' primary' : ''}" id="cash-in"${pts >= next.cost ? '' : ' disabled'}>Cash in ${next.cost} for ${esc(lvlName(lvl + 1))}</button>`
          : '<span class="lvl-max">Top level. Gold with 3 stars.</span>'}
      </div>`;
  }

  function cashIn(state) {
    const lvl = levelOf(state.id);
    const next = LEVELS[lvl];
    if (!next || statePoints(state) < next.cost) return;
    save.levels[state.id] = lvl + 1;
    persist();
    route();
    toastMsg(`${state.name} leveled up to ${lvlName(lvl + 1)}!`);
    if (navigator.vibrate) navigator.vibrate([30, 50, 30]);
    if (window.Crew && window.Crew.onLevels) window.Crew.onLevels(save.levels).catch(() => {});
  }

  function toastMsg(text) {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    clearTimeout(toastTimer);
    const t = document.createElement('div');
    t.className = 'toast gear';
    t.setAttribute('role', 'status');
    t.innerHTML = `<span>${esc(text)}</span>`;
    document.body.appendChild(t);
    toastTimer = setTimeout(() => t.remove(), 4000);
  }

  function honorCard() {
    return `
      <div class="card honor">
        <strong>The honor system</strong>
        Did you actually see that plate? Or do you <em>think</em> you saw that plate? If you think you did, check it off. It&rsquo;s your checklist, after all.
      </div>`;
  }

  // The ?v= on app.js in index.html is the app's version number.
  function appVersion() {
    const el = document.querySelector('script[src*="app.js"]');
    const m = el && el.src.match(/[?&]v=([^&]+)/);
    return m ? m[1] : '?';
  }

  // Throw away saved app files (never progress) and load everything fresh.
  async function refreshApp() {
    try {
      if ('caches' in window) await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
      if (navigator.serviceWorker) await Promise.all((await navigator.serviceWorker.getRegistrations()).map((r) => r.unregister()));
    } catch (e) { /* reload anyway */ }
    location.reload();
  }

  function renderInfo() {
    setTab('');
    const n = Object.keys(save.collected).length;
    app.innerHTML = `
      <div class="topbar"><a class="back" href="#/me">&lsaquo; Profile</a><span class="brand">Platedex</span></div>
      <div class="hero"><h1>Honor <span>code</span></h1></div>
      <div class="info-list">
        ${honorCard()}
        ${window.Install && !window.Install.installed() ? `<h3 class="ins-h">Add to home screen</h3>${window.Install.card()}` : ''}
        <div class="card">
          <div class="legend">
            <span class="rarity">Common</span><span>Everywhere. The current plate.</span>
            <span class="rarity">Uncommon</span><span>Still around, being phased out.</span>
            <span class="rarity">Rare</span><span>An old design hanging on. Nice find.</span>
            <span class="rarity shiny">&#9733; Shiny</span><span>Barely any left. Bragging rights.</span>
          </div>
        </div>
        <p class="empty">Plate art in Platedex is a sketch, not the official design. New states roll out as they&rsquo;re added. Your progress is saved on this phone${window.Crew && window.Crew.signedIn ? ' and backed up to your crew account' : ''}.</p>
        <div class="actions" style="display:flex;gap:10px">
          <button class="btn" id="replay-intro">Replay intro</button>
          <button class="btn quiet" id="reset">Reset (${n})</button>
        </div>
        <div class="card app-fix">
          <p><b>Plates look wrong or old?</b> Refresh the app. Your plates, name and crew stay safe.</p>
          <button class="btn" id="refresh-app">Refresh app</button>
          <span class="app-ver">Version ${esc(appVersion())}${window.Crew && window.Crew.backedUpAt ? ` &middot; Backed up ${esc(new Date(window.Crew.backedUpAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}` : ''}</span>
        </div>
      </div>
    `;
    document.getElementById('replay-intro').onclick = showIntro;
    if (window.Install) window.Install.wire(app);
    document.getElementById('refresh-app').onclick = refreshApp;
    document.getElementById('reset').onclick = () => {
      if (!n) return;
      // Signed in, the crew account would just bring every plate back. Point to the real way out.
      if (window.Crew && window.Crew.signedIn) {
        openSheet(`
          <h2>Start over?</h2>
          <p>${n === 1 ? 'Your plate is' : `Your ${n} plates are`} backed up to your crew account, so clearing this phone wouldn&rsquo;t remove ${n === 1 ? 'it' : 'them'} for good.</p>
          <p>To truly start fresh, delete your account at the bottom of the Profile tab, then sign up again.</p>
          <div class="actions"><button class="btn primary" data-close>Got it</button></div>
        `);
        return;
      }
      openSheet(`
        <h2>Start over?</h2>
        <p>This clears ${n === 1 ? 'the 1 plate' : `all ${n} plates`} you&rsquo;ve checked off on this phone, along with your sightings, state badges, trips and bingo.</p>
        <div class="actions"><button class="btn quiet" data-close>Keep them</button><button class="btn primary" id="do-reset">Clear it</button></div>
      `, (el) => {
        el.querySelector('#do-reset').onclick = () => {
          for (const k of ['sightings', 'levels', 'bonus', 'daily', 'bingo']) save[k] = {};
          save.collected = {}; save.log = []; save.trips = []; delete save.trip; save.synced = [];
          persist(); closeSheet(); route();
        };
      });
    };
  }

  // ---------- Intro ----------
  function showIntro() {
    const el = document.createElement('div');
    el.className = 'intro';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Welcome to Platedex');
    el.innerHTML = `
      <h1>Plate<span>dex</span></h1>
      <p class="lede">Every state, every plate. Spot them on the road and fill your dex.</p>
      <ol>
        <li><span class="shield">1</span><span>Pick a state and see every plate it has on the road.</span></li>
        <li><span class="shield">2</span><span>See one? Tap it. That&rsquo;s it. It&rsquo;s yours.</span></li>
        <li><span class="shield">3</span><span>Old, rare designs are <strong>shinies</strong>. Good luck.</span></li>
      </ol>
      ${honorCard()}
      <button class="btn primary" id="intro-go">Let&rsquo;s roll</button>
    `;
    document.body.appendChild(el);
    el.querySelector('#intro-go').onclick = () => {
      save.seenIntro = true; persist(); el.remove();
    };
  }

  // ---------- Sheet + reveal ----------
  function openSheet(html, after) {
    sheetRoot.innerHTML = `<div class="sheet-backdrop" data-close></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    sheetRoot.querySelectorAll('[data-close]').forEach((b) => { b.onclick = closeSheet; });
    if (after) after(sheetRoot.querySelector('.sheet'));
  }
  function closeSheet() { sheetRoot.innerHTML = ''; }

  // Daily cap (owner's rule, v91): one "+1" per STATE per day, counted on the phone's own
  // calendar day. Only applies going forward: sightings from before stay as they are.
  // An undo drops that day's log entry, so a mis-tap can be taken back and redone.
  const AGAIN_PER_DAY = 1;
  const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const stateOfPlate = (pid) => (plateIndex[pid] ? plateIndex[pid].state.id : '');
  const againToday = (id) => { const today = dayOf(Date.now()); const st = stateOfPlate(id); return (save.log || []).filter((e) => e.k === 'again' && stateOfPlate(e.p) === st && dayOf(e.t) === today).length; };
  const againLeft = (id) => Math.max(0, AGAIN_PER_DAY - againToday(id));
  const cappedMsg = (id) => `You already got today’s +1 for ${plateIndex[id].state.name}. Next one tomorrow!`;

  // One more sighting of a plate you already have. Feeds state levels, trips, bingo and the daily plate.
  // Returns false when today's +1 for this plate is already used.
  function sightAgain(id, { quiet = false } = {}) {
    if (!againLeft(id)) { toastMsg(cappedMsg(id)); return false; }
    save.sightings[id] = (Number(save.sightings[id]) || 0) + 1;
    logEvent(id, 'again');
    persist();
    if (navigator.vibrate) navigator.vibrate(15);
    if (window.Crew && window.Crew.onSighting) window.Crew.onSighting(id, save.sightings[id]);
    secretCheck();
    if (!quiet) toastMsg(`+1 ${plateIndex[id].plate.name} (${plateIndex[id].state.id})`);
    return true;
  }

  // Take back one "+1" (a mis-tap). Everything it earned goes back down too.
  function unSight(id) {
    const n = Number(save.sightings[id]) || 0;
    if (!n) return;
    if (n > 1) save.sightings[id] = n - 1; else delete save.sightings[id];
    save.oops = (Number(save.oops) || 0) + 1;
    if (save.log) { const i = save.log.map((e) => e.p + e.k).lastIndexOf(id + 'again'); if (i >= 0) { const ev = save.log[i]; dropLog((e) => e === ev); } }
    persist();
    if (window.Fun && window.Fun.recheck) window.Fun.recheck();
    settleLevels();
    if (window.Crew && window.Crew.onSighting) window.Crew.onSighting(id, Number(save.sightings[id]) || 0);
    secretCheck();
  }

  // A state can't keep stars its points no longer pay for (after an undo, an uncheck,
  // or a save from before this check existed). Runs on every open and after crew sync.
  function settleLevels(opts) {
    if (!catalog) return false;
    let changed = false;
    for (const st of catalog.states) {
      let lvl = levelOf(st.id);
      if (!lvl) continue;
      const earned = st.plates.reduce((a, p) => a + (has(p.id) ? (Number(save.sightings[p.id]) || 0) : 0), 0) + bonusOf(st.id);
      while (lvl > 0 && earned < spentFor(lvl)) lvl -= 1;
      if (lvl !== levelOf(st.id)) { if (lvl) save.levels[st.id] = lvl; else delete save.levels[st.id]; changed = true; }
    }
    if (changed) {
      persist();
      if (!(opts && opts.noPush) && window.Crew && window.Crew.onLevels) window.Crew.onLevels(save.levels).catch(() => {});
    }
    if (window.Season && window.Season.settle) window.Season.settle(false);
    if (window.Trip && window.Trip.recheck) window.Trip.recheck();
    return changed;
  }

  // Everything you spot goes in a little log on this phone (never your location, just plate + time).
  // Road trips, the weekly bingo card and the plate of the day all read from it.
  function logEvent(id, kind) {
    save.log = save.log || [];
    const ev = { p: id, t: new Date().toISOString(), k: kind };
    save.log.push(ev);
    if (save.log.length > 3000) save.log = save.log.slice(-3000);
    for (const fn of eventHooks) { try { fn(ev); } catch (e) { /* a broken add-on never blocks spotting */ } }
  }
  const eventHooks = [];

  // ---------- Hints: a little "?" next to anything with rules ----------
  // Players can turn them off from the menu (platedex.hints = 'off').
  const HINTS = {
    rival: ['Weekly rivals', [
      'Each Monday you get matched with the friend whose plate count is closest to yours.',
      'Whoever checks off more <b>new</b> plates from Monday to Sunday wins the week. +1 sightings don&rsquo;t count.',
      'Only your first 5 new plates each day count, so one big day can&rsquo;t run away with it.',
      'A plate a carmate confirmed with &ldquo;I saw it&rdquo; on a road trip party counts double.',
      'Sunday is the final stretch: scores are hidden until Monday.',
      'Your win-loss record stays on this phone. Your rival isn&rsquo;t told.']],
    club: ['Clubs', [
      'One club per player, up to 30 people. Anyone with the code or invite link can join, even outside your crew.',
      'Every week your club gets one shared goal (plates, states or bingo squares), sized to how many people are in it.',
      'Hit it and everyone in the club earns the <b>Club cap</b>. Win 3 weeks in one month for the <b>Season champ jacket</b>.',
      'Fair play: each person&rsquo;s first 5 new plates a day count, and witnessed plates count double.',
      'Sunday is the final stretch. The count is hidden until Monday.']],
    season: ['Crew seasons', [
      'Built so whoever drives the most doesn&rsquo;t win every time.',
      'Plates score by rarity: common 1, uncommon 3, rare 8, shiny 20. Each plate scores <b>once per season</b>, the first time you see it (new or +1).',
      'Only your 5 best plates each day count, and only <b>one shiny a day</b>, so one lucky (or wrong) tap can&rsquo;t decide a week.',
      'Every Monday to Sunday is its own race. 1st, 2nd and 3rd in your crew earn <b>5, 3 and 1</b> season points. Win by 2 or by 200, it&rsquo;s still 5.',
      'New here? Week scores go back to zero every Monday, so you can win a week the day you join.',
      'At the end of a season, the player with the most season points wins the trophy and the <b>Champ cap</b>. Tie? Most shinies that season wins.',
      'First up is a 2-week <b>Preseason</b> (Dec 21 to Jan 3). Then Season 1 starts Jan 4 and runs 8 weeks.',
      'Only the race resets. Your plates, shinies, levels, badges and gear never do.']],
    standings: ['Club standings', [
      'Every club races the same kind of goal each week, sized to the club, so small clubs can win too.',
      'Clubs are ranked by how close they are to their own goal, not by raw numbers.',
      'Only club names and sizes show here, never who&rsquo;s in them.']],
    goal: ['Crew goal', [
      'Everyone in your crew counts together: you plus your friends.',
      'Spot plates from enough different states between you, and a secret shiny shows up in the dex for everyone, for good.']],
    bingo: ['Weekly bingo', [
      'A new 3&times;3 card every Monday, built around your home region.',
      'Spot a plate that fits a square and it fills itself in. Tap a square to see what counts.',
      'Three in a row is a bingo. Fill all nine for a blackout.',
      'Undo or uncheck a plate and its square empties again.']],
    daily: ['Plate of the Day', [
      'One plate a day, picked from around your home region.',
      'Spot it (new or +1) that day for <b>+3 points</b> toward its state badge.',
      'Get it on back-to-back days to grow your streak.']],
    levels: ['State badges', [
      'Every +1 on a plate you own is a point for its state. Plate of the Day adds 3.',
      'Each state gets one +1 a day, so maxing a state takes 35 days. New plates you check off always count.',
      'Cash in points to color the state&rsquo;s shield: Bronze, Silver, then Gold, each with 1 to 3 stars.',
      'Costs: Bronze 2, 2, 1. Silver 3, 3, 4. Gold 6, 7, 7. That&rsquo;s 35 points to max a state.',
      'Undo a sighting and its point comes back off. If a badge isn&rsquo;t paid for anymore, it drops.']],
    tiers: ['Plate ranks', [
      'Each plate ranks up on its own the more you see it: <b>Bronze</b> at 5 sightings, <b>Silver</b> at 15, <b>Gold</b> at 40.',
      'Each state gets one +1 a day. After that, that state&rsquo;s plates show a &#10003; until tomorrow.',
      'Tap the <b>+1</b> bubble on a plate card to log another sighting fast.']],
    rally: ['Snow Day Rally', [
      'One door a day through Jan 6. Each door has a road challenge.',
      'Do it that day to open the door and catch a snowflake. Missed doors stay shut.',
      'Snowflakes unlock winter gear for your Spotter&rsquo;s license at 3, 7 and 12.',
      'It&rsquo;s worked out from your spots, so undoing a spot can close a door again.']],
    trip: ['Road trips', [
      'Start a trip when you head out. Every plate you log while it&rsquo;s running goes on the trip.',
      'End it to get a postcard you can share. Your crew sees how many plates and states, never where.',
      'Riding together? Start a party and share the code. Everyone logs on one board, and whoever logs a plate first calls it.',
      'Tap <b>I saw it</b> on a carmate&rsquo;s plate to confirm it. Confirmed plates count double in rivals and clubs.']],
    passport: ['Passport', [
      'Turn it on and, while Platedex is open, your phone checks which state you&rsquo;re in.',
      'Your first time in a state, it stamps your Passport. You can&rsquo;t stamp by hand.',
      'Only the state name and the date are saved. Your location is never stored or sent anywhere.',
      'Rewards: 5 states for a badge, 10 for the Road warrior jacket, 25 to unlock a secret shiny.',
      'It can&rsquo;t run in the background, so keep Platedex open when you cross a state line.']],
    badges: ['Badges', [
      'Road-sign badges for milestones like your first shiny or a whole region.',
      'They&rsquo;re worked out from your dex, so they come and go with your plates.',
      'The dark ? signs are secret badges. Nobody tells you how to get them: the clue is all you get. Once you find one, it&rsquo;s yours for good.']],
  };
  const hintsOn = () => localStorage.getItem('platedex.hints') !== 'off';
  const hint = (key) => (hintsOn() && HINTS[key] ? `<button type="button" class="hint-btn" data-hint="${key}" aria-label="How ${esc(HINTS[key][0])} works">?</button>` : '');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hint]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const [title, lines] = HINTS[b.dataset.hint];
    openSheet(`<h2>${title}</h2><ul class="hint-list">${lines.map((l) => `<li>${l}</li>`).join('')}</ul>
      <p class="hint-off">Don&rsquo;t need these? Turn hints off in the menu.</p>
      <div class="actions"><button class="btn primary" data-close>Got it</button></div>`);
  }, true);

  function tierLine(id) {
    const t = plateTier(id); const nx = PLATE_TIERS[t];
    return `${t ? `<b class="ptier-chip t${t}">${PLATE_TIERS[t - 1].name} plate</b> ` : ''}${nx ? `${nx.at - plateCount(id)} more sighting${nx.at - plateCount(id) === 1 ? '' : 's'} for ${nx.name}.` : 'Top rank. You really see this one everywhere.'}`;
  }

  function sightLabel(id) {
    const n = Number(save.sightings[id]) || 0;
    return n ? `Seen ${n + 1} times` : 'Seen once';
  }
  // The "+1 Saw it again" button, or a done stamp once today's +1 is used.
  function againBtn(id) {
    return againLeft(id) ? '<button class="btn" id="again">+1 Saw it again</button>'
      : '<button class="btn done" id="again" aria-disabled="true">&#10003; Counted today</button>';
  }
  const againNote = (id) => (againLeft(id) ? '' : `One +1 per state per day. ${plateIndex[id].state.name}’s next one is tomorrow.`);

  function showPlate(id) {
    const { plate, state } = plateIndex[id];
    const when = new Date(save.collected[id]);
    openSheet(`
      ${bigPlate(plate, state)}
      <h2>${esc(plate.name)}</h2>
      <div class="meta">${esc(state.name)} &middot; ${esc(plate.years || 'Specialty')} &middot; <span class="rarity ${plate.rarity}">${plate.rarity === 'shiny' ? '&#9733; ' : ''}${RARITY_LABEL[plate.rarity]}</span></div>
      <p>${esc(plate.look)}</p>
      ${plate.spot ? `<p class="spot"><b>Spot it:</b> ${esc(plate.spot)}</p>` : ''}
      <p class="empty">Spotted ${when.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
      <div class="again"><span id="again-b">${againBtn(id)}</span><span id="again-n">${sightLabel(id)}</span></div>
      <p class="again-note" id="again-note"${againLeft(id) ? ' hidden' : ''}>${againNote(id)}</p>
      <p class="ptier-line"><span id="ptier-line">${tierLine(id)}</span> ${hint('tiers')}</p>
      <button class="linkish" id="unsight" type="button"${Number(save.sightings[id]) ? '' : ' hidden'}>Oops, take back one sighting</button>
      <div class="actions"><button class="btn quiet" id="uncheck">Uncheck</button><button class="btn primary" data-close>Done</button></div>
    `, (el) => {
      const fl = el.querySelector('.flip');
      if (fl) fl.onclick = () => fl.classList.toggle('flipped');
      const syncAgain = () => {
        el.querySelector('#again-b').innerHTML = againBtn(id);
        el.querySelector('#again').onclick = onAgain;
        const note = el.querySelector('#again-note'); note.textContent = againNote(id); note.hidden = !!againLeft(id);
      };
      const onAgain = () => {
        if (!sightAgain(id, { quiet: true })) return;
        syncAgain();
        el.querySelector('#again-n').textContent = sightLabel(id);
        el.querySelector('#ptier-line').innerHTML = tierLine(id);
        el.querySelector('#unsight').hidden = false;
        const b = el.querySelector('#again'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
        if (!el.dataset.again) {
          el.dataset.again = '1';
          sheetRoot.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => route()));
        }
      };
      el.querySelector('#again').onclick = onAgain;
      el.querySelector('#unsight').onclick = () => {
        unSight(id);
        syncAgain();
        el.querySelector('#again-n').textContent = sightLabel(id);
        el.querySelector('#ptier-line').innerHTML = tierLine(id);
        el.querySelector('#unsight').hidden = !Number(save.sightings[id]);
        if (!el.dataset.again) { el.dataset.again = '1'; sheetRoot.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => route())); }
      };
      el.querySelector('#uncheck').onclick = () => {
        delete save.collected[id]; delete save.sightings[id];
        // Unchecking means you never saw it: drop it from the log so bingo and Plate of the Day forget it too.
        dropLog((e) => e.p === id);
        persist(); if (window.Fun && window.Fun.recheck) window.Fun.recheck();
        settleLevels();
        closeSheet(); route();
        if (window.Crew) pendingSync = pendingSync.then(() => window.Crew.onUncheck(id)).catch(() => {});
      };
    });
  }

  // ---------- Suggest a plate ----------
  const SG_COLORS = [['Red', '#C8312B'], ['Navy', '#1F3F8A'], ['Light blue', '#9CC3E4'], ['Green', '#2E7D4F'], ['Yellow', '#F2C230'], ['Orange', '#E07B26'], ['White', '#FFFFFF'], ['Black', '#1E1A1A'], ['Purple', '#7A3E9D'], ['Gray', '#A9ADB3']];
  function suggestForm(state) {
    if (!(window.Crew && window.Crew.signedIn)) {
      openSheet(`<h2>Suggest a plate</h2><p>Sign in on the Crew tab first, so King Bres knows who found it. If it gets added, the first one to suggest it is the finder.</p>
        <div class="actions"><button class="btn quiet" data-close>Not now</button><a class="btn primary" href="#/crew">Go to Crew</a></div>`);
      return;
    }
    openSheet(`<h2>Suggest ${esc(aState(state.name))} plate</h2>
      <form class="sgf" id="sgf">
        <label for="sg-look">What does it look like?</label>
        <textarea id="sg-look" maxlength="400" required placeholder="Colors, pictures, where the words are. The more, the better."></textarea>
        <label>Main colors</label>
        <div class="chips">${SG_COLORS.map(([n, c]) => `<button type="button" class="chip" data-c="${n}" aria-pressed="false"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
        <label for="sg-words">Any words on it?</label>
        <input id="sg-words" maxlength="80" autocomplete="off" placeholder="A slogan or the name of a cause">
        <p class="note">No photos, just your words. King Bres reviews suggestions. If it gets added, the first one to suggest it is the finder.</p>
        <p class="sg-err" id="sg-err" role="alert"></p>
        <div class="actions"><button class="btn quiet" type="button" data-close>Cancel</button><button class="btn primary" type="submit">Send it</button></div>
      </form>`, (el) => {
      el.querySelectorAll('.chip').forEach((b) => { b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); }; });
      el.querySelector('#sgf').onsubmit = async (e) => {
        e.preventDefault();
        const look = el.querySelector('#sg-look').value.trim();
        const err = el.querySelector('#sg-err');
        if (look.length < 5) { err.textContent = 'Tell us a little more about how it looks.'; return; }
        const colors = [...el.querySelectorAll('.chip.on')].map((b) => b.dataset.c);
        const btn = el.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Sending…';
        try {
          await window.Crew.suggest(state.id, look, colors, el.querySelector('#sg-words').value.trim());
          closeSheet();
          toastMsg('Thanks! King Bres will take a look. If it gets added, the first to suggest it is the finder.');
        } catch (ex) { err.textContent = ex.message; btn.disabled = false; btn.textContent = 'Send it'; }
      };
    });
  }

  // The plate in the detail sheet. If a player found it (suggested it), it flips to show them.
  function bigPlate(plate, state) {
    const f = window.Crew && window.Crew.finderOf ? window.Crew.finderOf(plate.id) : null;
    if (!f) return `<div class="big-plate">${plateArt(plate, state, { big: true })}</div>`;
    const when = new Date(`${f.found_at}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    return `<button type="button" class="flip" aria-label="Flip to see who found this plate">
      <span class="flip-in"><span class="flip-front big-plate">${plateArt(plate, state, { big: true })}<span class="finder-tag">Finder &#8635;</span></span>
      <span class="flip-back"><span class="fb-av">${window.Avatar ? window.Avatar.render(f.avatar, { size: 84, title: f.name }) : ''}</span><span class="fb-txt"><small>Found by</small><b>${esc(f.name || 'A player')}</b><small>Added ${esc(when)}</small></span></span></span></button>`;
  }

  function shinyReveal(id, gear) {
    const { plate, state } = plateIndex[id];
    const el = document.createElement('div');
    el.className = 'reveal';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Shiny found');
    el.innerHTML = `
      <div class="rays" aria-hidden="true"></div>
      <div class="kicker">&#9733; SHINY &#9733;</div>
      <div class="big-plate">${plateArt(plate, state, { big: true })}</div>
      <h2>${esc(plate.name)}</h2>
      <p>${esc(plate.look)}</p>
      ${gear ? `<p class="gear-note">${esc(gear)}</p>` : ''}
      <button class="btn">Into the dex</button>
      <button class="oops" type="button">Oops, I didn&rsquo;t see it</button>
    `;
    document.body.appendChild(el);
    el.querySelector('.btn').onclick = () => el.remove();
    el.querySelector('.oops').onclick = () => { el.remove(); undoCollect(id); };
    if (navigator.vibrate) navigator.vibrate([40, 60, 40]);
  }

  let pendingSync = Promise.resolve();
  function undoCollect(id) {
    delete save.collected[id];
    save.oops = (Number(save.oops) || 0) + 1;
    if (save.log) { const i = save.log.map((e) => e.p + e.k).lastIndexOf(id + 'new'); if (i >= 0) { const ev = save.log[i]; dropLog((e) => e === ev); } }
    persist(); justCollected = null;
    if (window.Fun && window.Fun.recheck) window.Fun.recheck();
    settleLevels();
    route();
    if (window.Crew) pendingSync = pendingSync.then(() => window.Crew.onUncheck(id)).catch(() => {});
  }

  let toastTimer = null;
  function plusToast(id) {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    clearTimeout(toastTimer);
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span>+1 ${esc(plateIndex[id].plate.name)} (${esc(plateIndex[id].state.id)})</span><button type="button">Undo</button>`;
    document.body.appendChild(t);
    t.querySelector('button').onclick = () => { t.remove(); clearTimeout(toastTimer); unSight(id); const y = window.scrollY; route(); window.scrollTo(0, y); };
    toastTimer = setTimeout(() => t.remove(), 5000);
  }
  function undoToast(id, gear) {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    clearTimeout(toastTimer);
    const t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    if (gear) t.classList.add('gear');
    t.innerHTML = `<span>${gear ? esc(gear) : `Spotted: ${esc(plateIndex[id].plate.name)}`}</span><button type="button">Undo</button>`;
    document.body.appendChild(t);
    t.querySelector('button').onclick = () => { t.remove(); clearTimeout(toastTimer); undoCollect(id); };
    toastTimer = setTimeout(() => t.remove(), gear ? 7000 : 5000);
  }

  // Secret badges: record any just found, then show the big reveal once nothing else is on screen.
  let secretQueue = [];
  let secretTimer = null;
  function secretCheck() {
    if (!window.Badges || !catalog) return;
    const fresh = window.Badges.claimSecrets(save.collected, plateIndex, catalog);
    if (!fresh.length) return;
    persist();
    secretQueue.push(...fresh);
    if (!secretTimer) secretTimer = setTimeout(showSecrets, 900);
  }
  function showSecrets() {
    secretTimer = null;
    if (!secretQueue.length) return;
    if (document.querySelector('.reveal, .sheet')) { secretTimer = setTimeout(showSecrets, 700); return; }
    const list = secretQueue; secretQueue = [];
    const el = document.createElement('div');
    el.className = 'reveal secret-reveal';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Secret badge found');
    el.innerHTML = window.Badges.revealHtml(list);
    document.body.appendChild(el);
    el.querySelector('.btn').onclick = () => { el.remove(); if (/^#\/extras\/badges$/.test(location.hash)) route(); };
    if (navigator.vibrate) navigator.vibrate([40, 60, 40, 60, 40]);
  }

  function badgeList() {
    return window.Badges && catalog ? window.Badges.earned(save.collected, plateIndex, catalog) : [];
  }

  function gearUnlocks() {
    if (!window.Avatar || !catalog) return [];
    const founder = Boolean(window.Crew && window.Crew.isFounder);
    return window.Avatar.unlocked(window.Avatar.stats(save.collected, plateIndex, catalog, founder));
  }

  function collect(id) {
    const before = new Set(gearUnlocks());
    const badgesBefore = new Set(badgeList());
    const when = new Date().toISOString();
    save.collected[id] = when;
    logEvent(id, 'new');
    persist();
    justCollected = id;
    route();
    const shiny = plateIndex[id].plate.rarity === 'shiny';
    const fresh = gearUnlocks().filter((k) => !before.has(k)).flatMap((k) => window.Avatar.gearFor(k));
    const newBadges = badgeList().filter((k) => !badgesBefore.has(k) && !k.startsWith('x-')).map((k) => window.Badges.nameOf(k));
    const gear = [
      newBadges.length ? `Badge earned: ${newBadges.join(', ')}!` : '',
      fresh.length ? `New gear unlocked: ${fresh.join(', ')}! Wear it from your closet on the Profile tab.` : '',
    ].filter(Boolean).join(' ');
    if (shiny) shinyReveal(id, gear);
    else { undoToast(id, gear); if (navigator.vibrate) navigator.vibrate(gear ? [30, 50, 30] : 25); }
    if (window.Crew) {
      pendingSync = pendingSync.then(() => window.Crew.onCollect(id, when)).then((first) => {
        const k = document.querySelector('.reveal .kicker');
        if (first && shiny && k) k.innerHTML = '&#9733; FIRST IN THE CREW &#9733;';
      }).catch(() => {});
    }
  }

  // ---------- Router ----------
  // ---------- Extras menu ----------
  // Games live on the Play tab; the top-right menu is settings and help.
  // ---------- Play tab ----------
  // Every game in one place, grouped by how often it comes around.
  function playGroups() {
    const F = window.Fun;
    const bingo = F ? F.bingoState() : null;
    const daily = F ? (save.daily || {})[F.dayKey()] : null;
    const badges = badgeList().length;
    const states = catalog ? catalog.states.filter((s) => s.plates.some((p) => has(p.id))).length : 0;
    const dp = F ? F.dailyPlate() : null;
    return [
      ['Every day', [
        F && ['daily', '#/extras/daily', 'Plate of the Day', `${esc(dp.state.id)} ${esc(dp.plate.name)} &middot; ${daily ? 'done today' : `streak ${F.streak()}`}`, !daily],
        ...(window.Season ? window.Season.menuItems() : []),
      ]],
      ['Every week', [
        F && ['bingo', '#/extras/bingo', 'Weekly bingo', `${bingo.hit.filter(Boolean).length} of 9 squares${bingo.lines.length ? ` &middot; ${bingo.lines.length} bingo${bingo.lines.length === 1 ? '' : 's'}` : ''}`],
      ]],
      ['Collections', [
        window.Badges && ['badges', '#/extras/badges', 'Badges', `${badges} of ${window.Badges.LIST.length}`],
        ...(window.Passport ? window.Passport.menuItems() : []),
        ['map', '#/extras/map', 'US map', `${states} state${states === 1 ? '' : 's'} spotted`],
        ['trips', '#/trip', 'Road trips', `${(save.trips || []).length} trip${(save.trips || []).length === 1 ? '' : 's'} so far`],
      ]],
    ].map(([t, list]) => [t, list.filter(Boolean)]).filter(([, list]) => list.length);
  }
  function renderPlay() {
    setTab('play');
    const trip = window.Trip && window.Trip.active();
    app.innerHTML = `
      <div class="topbar"><span class="eyebrow">Games and goals</span><span class="brand">Platedex</span></div>
      <div class="hero"><h1>Let&rsquo;s <span>play</span></h1></div>
      <a class="btn primary play-trip" href="#/trip">${trip ? 'Road trip in progress &rsaquo;' : '&#128663; Start a road trip'}</a>
      ${playGroups().map(([title, list]) => `<h2 class="section-title">${title}</h2>
        <nav class="menu-list play-list">${list.map(([k, href, label, sub, today]) => `<a href="${href}" data-k="${k}"><b>${esc(label)}${today ? ' <i class="play-today">Today</i>' : ''}</b><small>${sub}</small><span aria-hidden="true">&rsaquo;</span></a>`).join('')}</nav>`).join('')}`;
  }

  // ---------- Settings menu (top right) ----------
  // Settings and help only. The games live on the Play tab.
  function menuItems() {
    return [
      ...(window.News ? window.News.menuItems() : []),
      ...(window.Install ? window.Install.menuItems() : []),
      ['info', '#/info', 'Honor code & help', 'How it works and app fixes'],
    ];
  }
  function openMenu() {
    closeMenu();
    const el = document.createElement('div');
    el.className = 'menu-sheet';
    el.innerHTML = `<div class="menu-panel" role="dialog" aria-label="Settings">
      <div class="menu-head"><span class="brand">Settings</span><button class="menu-x" type="button" aria-label="Close menu">&times;</button></div>
      <button type="button" class="menu-theme" data-hints-toggle><b>Hints</b><small>${hintsOn() ? 'On' : 'Off'}: the little ? buttons</small><span class="switch${hintsOn() ? ' on' : ''}" aria-hidden="true"><i></i></span></button>
      ${window.Season && window.Season.winterSeason() ? `<button type="button" class="menu-theme" data-theme><b>${window.Season.lookName()}</b><small>${window.Season.themeOff() ? 'Off' : 'On'}</small><span class="switch${window.Season.themeOff() ? '' : ' on'}" aria-hidden="true"><i></i></span></button>` : ''}
      <nav class="menu-list menu-help">${menuItems().map(([k, href, label, sub]) => `<a href="${href}" data-k="${k}"><b>${esc(label)}</b><small>${esc(sub)}</small><span aria-hidden="true">&rsaquo;</span></a>`).join('')}</nav>
    </div>`;
    el.addEventListener('click', (e) => {
      const ht = e.target.closest('[data-hints-toggle]');
      if (ht) {
        localStorage.setItem('platedex.hints', hintsOn() ? 'off' : 'on');
        ht.querySelector('small').textContent = `${hintsOn() ? 'On' : 'Off'}: the little ? buttons`;
        ht.querySelector('.switch').classList.toggle('on', hintsOn());
        const y = window.scrollY; route(); window.scrollTo(0, y);
        return;
      }
      const th = e.target.closest('[data-theme]');
      if (th) {
        window.Season.toggleTheme();
        th.querySelector('small').textContent = window.Season.themeOff() ? 'Off' : 'On';
        th.querySelector('.switch').classList.toggle('on', !window.Season.themeOff());
        return;
      }
      if (e.target === el || e.target.closest('.menu-x') || e.target.closest('a')) closeMenu();
    });
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
  }
  function closeMenu() { document.querySelectorAll('.menu-sheet').forEach((m) => m.remove()); }
  function burger() {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'burger'; b.setAttribute('aria-label', 'Menu');
    b.innerHTML = '<i></i><i></i><i></i>';
    b.onclick = openMenu;
    return b;
  }
  // Plate text that's too wide for its plate (long names, fonts that differ by phone)
  // gets shrunk on this device until it fits inside the edges.
  function fitPlates(root = document) {
    root.querySelectorAll('.plate.v2:not([data-fit])').forEach((pl) => {
      const pr = pl.getBoundingClientRect();
      if (!pr.width) return; // not on screen yet
      pl.dataset.fit = '1';
      const unit = (pl.clientWidth - 8) / 100; // 1cqi in px
      const pad = pr.width * 0.035;
      pl.querySelectorAll('.v2-state, .v2-serial, .v2-slogan').forEach((sp) => {
        // Split serial: shrink both halves together until each one fits its own side of the gap.
        const halves = [...sp.querySelectorAll('.half')];
        if (halves.length) {
          for (let k = 0; k < 4; k++) {
            const f = Math.min(...halves.map((h) => {
              const range = document.createRange(); range.selectNodeContents(h);
              return h.getBoundingClientRect().width / (range.getBoundingClientRect().width || 1);
            }));
            if (f >= 1 || !(f > 0) || !unit) return;
            sp.style.fontSize = `${(parseFloat(getComputedStyle(sp).fontSize) * f * 0.98 / unit).toFixed(2)}cqi`;
          }
          return;
        }
        for (let k = 0; k < 4; k++) {
          const range = document.createRange(); range.selectNodeContents(sp);
          const r = range.getBoundingClientRect();
          if (!r.width) return;
          const box = sp.getBoundingClientRect();
          // Serial: stay inside its own lane (it may be shifted to make room for art). Others: inside the plate.
          const left = Math.max(pr.left + pad, sp.classList.contains('v2-serial') ? box.left : pr.left);
          const right = Math.min(pr.right - pad, sp.classList.contains('v2-serial') ? box.right : pr.right);
          const f = (right - left) / r.width;
          if (f >= 1 || !unit) return;
          const px = parseFloat(getComputedStyle(sp).fontSize) * f * 0.97;
          sp.style.fontSize = `${(px / unit).toFixed(2)}cqi`;
        }
      });
    });
  }
  let fitQueued = false;
  const queueFit = () => { if (fitQueued) return; fitQueued = true; requestAnimationFrame(() => { fitQueued = false; fitPlates(); }); };
  new MutationObserver(queueFit).observe(document.body, { childList: true, subtree: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { document.querySelectorAll('.plate[data-fit]').forEach((x) => { delete x.dataset.fit; x.querySelectorAll('[style*="cqi"]').forEach((sp) => { sp.style.fontSize = ''; }); }); fitPlates(); });

  // Every screen draws its own top bar; swap the Platedex tag for the menu button wherever it appears.
  new MutationObserver(() => app.querySelectorAll('.topbar .brand').forEach((x) => x.replaceWith(burger())))
    .observe(app, { childList: true, subtree: true });

  function renderExtra(which) {
    const game = !['install', 'news'].includes(which);
    setTab(game ? 'play' : '');
    const F = window.Fun;
    const titles = { install: ['Add to', 'home screen'], news: ['What\u2019s', 'new'], passport: ['Pass', 'port'], rally: ['Snow Day', 'Rally'], daily: ['Plate of the', 'Day'], bingo: ['Weekly', 'bingo'], badges: ['Your', 'badges'], map: ['US', 'map'] };
    const [a, b] = titles[which] || titles.map;
    let body = '';
    if (which === 'install' && window.Install) body = window.Install.card();
    else if (which === 'news' && window.News) { body = window.News.html(); window.News.markSeen(); }
    else if (which === 'passport' && window.Passport) body = window.Passport.html();
    else if (which === 'rally' && window.Season) body = window.Season.rallyHtml();
    else if (which === 'daily' && F) body = F.dailyCard();
    else if (which === 'bingo' && F) body = F.bingoHtml();
    else if (which === 'badges' && window.Badges) body = window.Badges.shelf(save.collected, plateIndex, catalog, true);
    else body = tileMap();
    app.innerHTML = `
      <div class="topbar">${game ? '<a class="back" href="#/play">&lsaquo; Play</a>' : '<a class="back" href="#/">&lsaquo; Plates</a>'}<span class="brand">Platedex</span></div>
      <div class="hero hero-hint"><h1>${esc(a)}${which === 'passport' ? '' : ' '}<span>${esc(b)}</span></h1>${hint(which)}</div>
      <div class="extra-body">${body}</div>`;
    app.querySelectorAll('.extra-body details').forEach((d) => { d.open = true; });
    if (which === 'install' && window.Install) window.Install.wire(app);
  }

  function route() {
    setTimeout(secretCheck, 0);
    const h = location.hash || '#/';
    const x = h.match(/^#\/extras\/(\w+)$/);
    if (x) { renderExtra(x[1]); if (window.Trip) window.Trip.banner(); return; }
    if (h === '#/play') { renderPlay(); if (window.Trip) window.Trip.banner(); return; }
    const m = h.match(/^#\/state\/([A-Z]{2})$/);
    if (m) renderState(m[1]);
    else if (h === '#/shinies') { localStorage.setItem('platedex.sort', 'shiny'); location.replace('#/'); return; }
    else if (h === '#/info') renderInfo();
    else if (h === '#/crew') { setTab('crew'); window.Crew ? window.Crew.render(app) : renderHome(); }
    else if (h === '#/me') { setTab('me'); window.Crew ? window.Crew.render(app) : renderInfo(); }
    else if (h === '#/trip' && window.Trip) { setTab('play'); window.Trip.render(app); }
    else renderHome();
    if (window.Trip) window.Trip.banner();
  }

  app.addEventListener('click', (e) => {
    const plus = e.target.closest('[data-plus]');
    if (plus) {
      e.preventDefault(); e.stopPropagation();
      const id = plus.dataset.plus;
      const before = plateTier(id);
      if (!sightAgain(id, { quiet: true })) return;
      const after = plateTier(id);
      const y = window.scrollY; route(); window.scrollTo(0, y);
      plusToast(id);
      if (after > before) {
        setTimeout(() => { toastMsg(`${plateIndex[id].plate.name} reached ${PLATE_TIERS[after - 1].name}! Seen ${plateCount(id)} times.`); if (window.Trip) window.Trip.confetti(); }, 200);
      }
      return;
    }
    const card = e.target.closest('[data-plate]');
    if (!card) return;
    const id = card.dataset.plate;
    if (has(id)) showPlate(id); else collect(id);
  });
  window.addEventListener('hashchange', () => { closeSheet(); route(); window.scrollTo(0, 0); });

  // Reveal a secret plate for good. Returns the hit, or null if it was already open.
  function unlockSecret(id) {
    const i = (catalog.secret || []).findIndex((x) => x.plate.id === id);
    if (i < 0) return null;
    const hit = catalog.secret.splice(i, 1)[0];
    hit.state.plates.push(hit.plate);
    plateIndex[id] = hit;
    save.secrets = [...new Set([...(save.secrets || []), id])];
    persist();
    return hit;
  }

  window.Platedex = { get save() { return save; }, persist, unlockSecret, route, esc, plateArt, collect, sightAgain, showPlate, has, toastMsg, GRID, settleLevels, hint, openSheet, closeSheet, dropLog, logKey,
    onPersist: (fn) => persistHooks.push(fn),
    onEvent: (fn) => eventHooks.push(fn), get app() { return app; }, get plateIndex() { return plateIndex; }, get catalog() { return catalog; } };

  // ---------- Boot ----------
  // Invite links look like .../platedex/?add=ABC123
  (() => {
    const params = new URLSearchParams(location.search);
    const add = (params.get('add') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const party = (params.get('party') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (party.length === 6) {
      localStorage.setItem('platedex.pendingParty', party);
      history.replaceState(null, '', `${location.pathname}#/trip`);
    }
    const club = (params.get('club') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (club.length === 6) {
      localStorage.setItem('platedex.pendingClub', club);
      history.replaceState(null, '', `${location.pathname}#/crew`);
    }
    if (add.length === 6) {
      localStorage.setItem('platedex.pendingAdd', add);
      history.replaceState(null, '', `${location.pathname}#/crew`);
    }
  })();
  fetch('plates.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then((data) => {
      catalog = data;
      // Secret plates stay out of the dex until a crew goal unlocks them (save.secrets).
      catalog.secret = [];
      const open = new Set(save.secrets || []);
      for (const s of catalog.states) {
        s.plates = s.plates.filter((p) => { if (p.secret && !open.has(p.id)) { catalog.secret.push({ plate: p, state: s }); return false; } return true; });
      }
      for (const s of catalog.states) for (const p of s.plates) plateIndex[p.id] = { plate: p, state: s };
      settleLevels({ noPush: true });
      route();
      if (!save.seenIntro) showIntro();
      if (window.News) window.News.maybeShow();
      if (window.Install) window.Install.maybeNudge();
      if (window.Crew) window.Crew.init().catch(() => {});
    })
    .catch(() => { app.innerHTML = '<p class="empty">Couldn&rsquo;t load the plates. Check your connection and reopen Platedex.</p>'; });

  // Updates: phones keep the app open for days, so check for a new version every time
  // Platedex comes back to the screen, and swap it in on its own.
  if ('serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    let reg = null;
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').then((r) => { reg = r; }).catch(() => {}));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && reg) reg.update().catch(() => {});
    });
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloading) return;
      // Don't yank the page out from under someone typing a sign-in code or a name.
      const busy = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      if (!busy) { reloading = true; location.reload(); return; }
      document.querySelectorAll('.toast').forEach((t) => t.remove());
      const t = document.createElement('div');
      t.className = 'toast';
      t.innerHTML = '<span>New plates are here.</span><button type="button">Update</button>';
      t.querySelector('button').onclick = () => { reloading = true; location.reload(); };
      document.body.appendChild(t);
    });
  }
})();
