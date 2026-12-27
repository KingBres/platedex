/* Platedex seasons: the winter look (snow, frosted letters, string lights) and the
   Snow Day Rally, a door-a-day road challenge that runs over the holidays.
   Everything here stays on the phone. The rally is worked out from your spot log,
   so undoing a spot undoes the door it opened. */
(() => {
  'use strict';

  const P = () => window.Platedex;
  const THEME_KEY = 'platedex.theme'; // 'auto' (default) or 'off'
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const esc = (s) => P().esc(s);

  // ---------- Winter look ----------
  // On from Dec 1 through Jan 6, unless the player turns it off in the menu.
  function winterSeason(d = new Date()) {
    const m = d.getMonth() + 1, day = d.getDate();
    return m === 12 || (m === 1 && day <= 6);
  }
  const themeOff = () => localStorage.getItem(THEME_KEY) === 'off';
  // Dec 31 and Jan 1 belong to the New Year's 2027 look (newyear.js). Same on/off switch.
  const newYear = () => Boolean(window.NewYear && window.NewYear.active());
  const winterOn = () => winterSeason() && !newYear() && !themeOff();
  const lookName = () => (newYear() ? 'New Year’s look' : 'Winter look');

  let snow = null;
  function applyTheme() {
    const on = winterOn();
    document.body.classList.toggle('winter', on);
    const meta = document.querySelector('meta[name="theme-color"]');
    const ny = newYear() && !themeOff();
    document.body.classList.toggle('nye', ny);
    if (window.NewYear) { if (ny) window.NewYear.start(); else window.NewYear.stop(); }
    if (meta) meta.content = ny ? '#18214A' : on ? '#DCE7F1' : '#E6EDE6';
    if (on) { lights(); hills(); startSnow(); } else { stopSnow(); document.querySelectorAll('.w-lights, .w-hills').forEach((x) => x.remove()); }
  }
  function toggleTheme() {
    localStorage.setItem(THEME_KEY, themeOff() ? 'auto' : 'off');
    applyTheme();
  }

  // A wobbly string of bulbs across the top of the page, drawn like it was done by hand.
  function lights() {
    if (document.querySelector('.w-lights')) return;
    const colors = ['#C8312B', '#F2C230', '#2E7D4F', '#4E9FDA', '#F4F4F0'];
    let wire = 'M-10 6';
    const bulbs = [];
    for (let i = 0; i <= 12; i++) {
      const x = i * 50 + 25;
      wire += ` Q${x - 12} ${i % 2 ? 22 : 26} ${x} ${i % 2 ? 15 : 17}`;
      const y = i % 2 ? 15 : 17;
      bulbs.push(`<g class="bulb" style="animation-delay:${(i * 0.37) % 2}s"><rect x="${x - 3}" y="${y - 1}" width="6" height="5" rx="1" fill="#1F2A44"/><path d="M${x - 5} ${y + 5} Q${x - 6} ${y + 18} ${x} ${y + 19} Q${x + 6} ${y + 17} ${x + 5} ${y + 5} Z" fill="${colors[i % colors.length]}" stroke="#1F2A44" stroke-width="2" stroke-linejoin="round"/></g>`);
    }
    const el = document.createElement('div');
    el.className = 'w-lights';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="0 0 640 40" preserveAspectRatio="xMidYMin slice"><path d="${wire}" fill="none" stroke="#1F2A44" stroke-width="2"/>${bulbs.join('')}</svg>`;
    document.body.prepend(el);
  }

  // Snowy hills behind everything at the bottom of the screen. Lumpy on purpose.
  function hills() {
    if (document.querySelector('.w-hills')) return;
    const el = document.createElement('div');
    el.className = 'w-hills';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="0 0 400 90" preserveAspectRatio="none">
      <path d="M0 52 Q40 28 88 44 Q130 58 170 36 Q214 14 262 40 Q300 60 338 38 Q372 22 400 34 L400 90 L0 90 Z" fill="#C9D8E6"/>
      <path d="M0 64 Q52 44 104 60 Q150 74 196 54 Q246 34 290 58 Q336 80 400 56 L400 90 L0 90 Z" fill="#fff" stroke="#1F2A44" stroke-width="2"/>
      <g fill="#2E7D4F" stroke="#1F2A44" stroke-width="2" stroke-linejoin="round">
        <path d="M58 58 L66 36 L74 58 Z"/><path d="M71 60 L77 44 L83 60 Z"/><path d="M318 62 L327 38 L336 62 Z"/>
      </g>
      <g fill="#fff"><path d="M62 47 L66 36 L70 47 Q66 45 62 47 Z"/><path d="M322 50 L327 38 L332 50 Q327 48 322 50 Z"/></g>
    </svg>`;
    document.body.prepend(el);
  }

  // Light snowfall behind the cards. Pauses when the app is hidden; off if the phone asks for less motion.
  function startSnow() {
    if (snow || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const c = document.createElement('canvas');
    c.className = 'w-snow';
    c.setAttribute('aria-hidden', 'true');
    document.body.prepend(c);
    const ctx = c.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    const size = () => { dpr = Math.min(2, window.devicePixelRatio || 1); w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    addEventListener('resize', size);
    const flakes = [...Array(46)].map(() => ({ x: Math.random() * w, y: Math.random() * h, r: 1.2 + Math.random() * 2.6, v: 0.25 + Math.random() * 0.6, s: Math.random() * 6.28 }));
    let last = 0;
    const tick = (t) => {
      if (!snow) return;
      snow.raf = requestAnimationFrame(tick);
      if (document.hidden || t - last < 33) return; // ~30fps is plenty for snow
      last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(31,42,68,.35)'; ctx.lineWidth = 1;
      for (const f of flakes) {
        f.y += f.v; f.s += 0.02; f.x += Math.sin(f.s) * 0.35;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); ctx.stroke();
      }
    };
    snow = { c, raf: requestAnimationFrame(tick) };
  }
  function stopSnow() {
    if (!snow) return;
    cancelAnimationFrame(snow.raf);
    snow.c.remove();
    snow = null;
  }

  // ---------- Snow Day Rally ----------
  const RALLY = { start: '2026-12-16', end: '2027-01-06', name: 'Snow Day Rally' };
  const PRIZES = [
    { at: 3, slot: 'hat', item: 'earmuffs', label: 'Earmuffs' },
    { at: 7, slot: 'glasses', item: 'goggles', label: 'Snow goggles' },
    { at: 12, slot: 'shirt', item: 'sweater', label: 'Ugly sweater' },
  ];
  const CANADA = new Set(['AK', 'WA', 'ID', 'MT', 'ND', 'MN', 'MI', 'NY', 'VT', 'NH', 'ME']);
  const OCEAN = new Set(['ME', 'NH', 'MA', 'RI', 'CT', 'NY', 'NJ', 'DE', 'MD', 'VA', 'NC', 'SC', 'GA', 'FL', 'AL', 'MS', 'LA', 'TX', 'CA', 'OR', 'WA', 'AK', 'HI']);
  const WARM = new Set(['FL', 'GA', 'SC', 'AL', 'MS', 'LA', 'TX', 'AZ', 'NM', 'NV', 'CA', 'HI']);

  // Each challenge looks at today's spots: [{ id, k: 'new'|'again', plate, state }]
  const CH = {
    any: { text: 'Warm up the engine. Log any plate today, new or a +1.', test: (ev) => ev.length > 0 },
    three: { text: 'Log 3 different plates today.', test: (ev) => new Set(ev.map((e) => e.id)).size >= 3 },
    five: { text: 'Log 5 sightings today. +1s count.', test: (ev) => ev.length >= 5 },
    states2: { text: 'Plates from 2 different states today.', test: (ev) => new Set(ev.map((e) => e.state.id)).size >= 2 },
    canada: { text: 'Santa’s route: a plate from a state that touches Canada.', test: (ev) => ev.some((e) => CANADA.has(e.state.id)) },
    coast: { text: 'Salt air: a plate from a state on the ocean.', test: (ev) => ev.some((e) => OCEAN.has(e.state.id)) },
    warm: { text: 'Dreaming of summer: a plate from a warm-weather state.', test: (ev) => ev.some((e) => WARM.has(e.state.id)) },
    away: { text: 'Out-of-towner: a plate from outside your home region.', test: (ev, x) => ev.some((e) => e.state.region !== x.home) },
    home: { text: 'Hometown hero: a plate from your home region.', test: (ev, x) => ev.some((e) => e.state.region === x.home) },
    specialty: { text: 'Fancy: a specialty plate (not the standard one).', test: (ev) => ev.some((e) => e.plate.specialty) },
    rare: { text: 'Treasure hunt: an uncommon, rare or shiny plate.', test: (ev) => ev.some((e) => e.plate.rarity !== 'common') },
    fresh: { text: 'Something new: a plate that’s new to your dex.', test: (ev) => ev.some((e) => e.k === 'new') },
    again: { text: 'Old friend: tap +1 on a plate you already have.', test: (ev) => ev.some((e) => e.k === 'again') },
    daily: { text: 'Find today’s Plate of the Day.', test: (ev, x) => Boolean(x.daily) },
    newnorth: { text: 'Name game: a plate from a state with “New” or “North” in its name.', test: (ev) => ev.some((e) => /^(New|North)\b/.test(e.state.name)) },
  };
  // Fixed days first, then a shuffled-by-hand rotation for the rest.
  const FIXED = { '12-24': 'canada', '12-25': 'any', '12-31': 'five', '01-01': 'fresh' };
  const ROTATION = ['any', 'states2', 'coast', 'again', 'specialty', 'three', 'away', 'rare', 'warm', 'daily', 'home', 'newnorth', 'fresh', 'five', 'canada', 'states2', 'specialty', 'three'];
  const SPECIAL_NOTE = { '12-24': 'Christmas Eve', '12-25': 'Christmas Day. Even the driveway counts.', '12-31': 'Last spots of the year', '01-01': 'First new plate of the year' };

  function rallyDays() {
    const out = [];
    const d = new Date(`${RALLY.start}T12:00:00`);
    const end = new Date(`${RALLY.end}T12:00:00`);
    let i = 0;
    while (d <= end) {
      const key = dayKey(d);
      const md = key.slice(5);
      out.push({ key, md, n: d.getDate(), mon: d.toLocaleDateString(undefined, { month: 'short' }), ch: FIXED[md] || ROTATION[i % ROTATION.length], note: SPECIAL_NOTE[md] || '' });
      if (!FIXED[md]) i += 1;
      d.setDate(d.getDate() + 1);
    }
    return out;
  }
  const DAYS = rallyDays();
  const rallyLive = (today = dayKey()) => today >= RALLY.start && today <= RALLY.end;
  // Shown in the menu from the start until a week after it ends.
  const rallyVisible = (today = dayKey()) => today >= RALLY.start && today <= '2027-01-13';

  function eventsByDay() {
    const app = P();
    const by = {};
    for (const e of (app.save.log || [])) {
      const hit = app.plateIndex[e.p];
      if (!hit || !e.t) continue;
      const k = dayKey(new Date(e.t));
      if (k < RALLY.start || k > RALLY.end) continue;
      (by[k] = by[k] || []).push({ id: e.p, k: e.k, plate: hit.plate, state: hit.state });
    }
    return by;
  }
  function homeRegion() { return window.Fun && window.Fun.homeRegion ? window.Fun.homeRegion() : 'New England'; }

  // Which doors are open. Days still covered by the log are recounted (so undo works);
  // older days the log has dropped keep what was saved.
  function doneDays() {
    const app = P();
    if (!app || !app.catalog) return new Set();
    const save = app.save;
    const by = eventsByDay();
    const log = save.log || [];
    const oldest = log.length ? dayKey(new Date(log[0].t)) : '9999';
    const kept = new Set((save.rally || []).filter((k) => k < oldest && log.length >= 3000));
    const ctx = { home: homeRegion() };
    for (const d of DAYS) {
      const ev = by[d.key] || [];
      const x = Object.assign({}, ctx, { daily: (save.daily || {})[d.key] });
      if (ev.length && CH[d.ch].test(ev, x)) kept.add(d.key);
    }
    return kept;
  }
  function flakes() { return doneDays().size; }

  // Keep the saved copy current and celebrate a newly opened door.
  function settle(celebrate) {
    const app = P();
    if (!app || !app.catalog) return;
    const done = doneDays();
    const list = [...done].sort();
    const before = app.save.rally || [];
    if (list.join() !== before.join()) { app.save.rally = list; app.persist(); }
    const today = dayKey();
    if (celebrate && rallyLive() && done.has(today) && !before.includes(today)) {
      const n = done.size;
      const prize = PRIZES.find((p) => p.at === n);
      setTimeout(() => pop(`&#10052; ${esc(RALLY.name)}: today&rsquo;s door is open! ${n} snowflake${n === 1 ? '' : 's'}.${prize ? ` <b>${esc(prize.label)} unlocked!</b> It&rsquo;s in your closet on the Profile tab.` : ''}`), 900);
    }
  }

  // A little note that drops from the top, separate from the Undo toast at the bottom.
  function pop(html, href = '#/extras/rally') {
    document.querySelectorAll('.rally-pop').forEach((x) => x.remove());
    const el = document.createElement('a');
    el.className = 'rally-pop';
    el.href = href;
    el.setAttribute('role', 'status');
    el.innerHTML = html;
    document.body.appendChild(el);
    if (window.Trip && window.Trip.confetti) window.Trip.confetti();
    setTimeout(() => el.remove(), 5200);
  }

  function prizePreview(p) {
    if (!window.Avatar) return '';
    const base = { skin: 1, head: 'round', hair: 'part', hairColor: 'brown', glasses: 'none', facial: 'none', shirt: 'tee', shirtColor: 'sky', hat: 'none' };
    base[p.slot] = p.item;
    if (p.slot === 'shirt') base.shirtColor = 'red';
    return window.Avatar.render(base, { size: 64, title: p.label });
  }

  function rallyHtml() {
    const app = P();
    const today = dayKey();
    const done = doneDays();
    const n = done.size;
    const t = DAYS.find((d) => d.key === today);
    const ev = eventsByDay()[today] || [];
    const before = today < RALLY.start;
    const over = today > RALLY.end;
    const todayCard = t ? `
      <div class="rally-today${done.has(today) ? ' done' : ''}">
        <span class="rt-date">${esc(t.mon)} ${t.n}${t.note ? ` &middot; ${esc(t.note)}` : ''}</span>
        <p class="rt-ch">${esc(CH[t.ch].text)}</p>
        <span class="rt-status">${done.has(today) ? '&#10052; Done! Come back tomorrow for the next door.' : ev.length ? `${ev.length} spot${ev.length === 1 ? '' : 's'} today, but not this one yet. Keep your eyes open.` : 'Nothing logged yet today.'}</span>
      </div>` : `<div class="rally-today"><p class="rt-ch">${before ? 'The rally starts soon.' : 'The rally is over. Thanks for driving!'}</p><span class="rt-status">You opened ${n} of ${DAYS.length} doors.</span></div>`;
    const doors = DAYS.map((d) => {
      const isDone = done.has(d.key);
      const cls = isDone ? 'open' : d.key < today ? 'missed' : d.key === today ? 'today' : 'shut';
      const label = isDone ? 'done' : d.key < today ? 'missed' : d.key === today ? 'today' : 'not yet';
      return `<span class="door ${cls}" title="${esc(d.mon)} ${d.n}: ${label}" aria-label="${esc(d.mon)} ${d.n}, ${label}">${d.n === 1 || d === DAYS[0] ? `<small>${esc(d.mon)}</small>` : ''}<b>${d.n}</b>${isDone ? '<i>&#10052;</i>' : d.key < today ? '<i>&middot;</i>' : ''}</span>`;
    }).join('');
    const prizes = PRIZES.map((p) => `<div class="rally-prize${n >= p.at ? ' got' : ''}">${prizePreview(p)}<b>${esc(p.label)}</b><small>${n >= p.at ? 'Unlocked' : `${p.at} snowflakes`}</small></div>`).join('');
    return `
      <p class="rally-lede">One door a day from ${esc(DAYS[0].mon)} ${DAYS[0].n} to ${esc(DAYS[DAYS.length - 1].mon)} ${DAYS[DAYS.length - 1].n}. Do the day&rsquo;s road challenge to open it and catch a snowflake. Missed days stay shut, so check in daily.</p>
      ${todayCard}
      <div class="rally-count"><span>&#10052; ${n} snowflake${n === 1 ? '' : 's'}</span><span>${over ? '' : (() => { const left = DAYS.filter((d) => d.key >= today && !done.has(d.key)).length; return `${left} door${left === 1 ? '' : 's'} left`; })()}</span></div>
      <div class="rally-doors">${doors}</div>
      <h2 class="section-title">Winter gear</h2>
      <div class="rally-prizes">${prizes}</div>
      <p class="rally-fine">Gear goes in your closet on the Profile tab. Undo or uncheck a spot and its door closes again. Honor system, as always.</p>`;
  }

  function menuItems() {
    const items = [];
    if (rallyVisible()) items.push(['rally', '#/extras/rally', RALLY.name, rallyLive() ? `${flakes()} snowflake${flakes() === 1 ? '' : 's'} · today: ${doneDays().has(dayKey()) ? 'done' : 'open'}` : `${flakes()} snowflakes`]);
    return items;
  }

  // Check the rally after every spot (new or +1).
  const hook = () => {
    if (window.Platedex && window.Platedex.onEvent) {
      window.Platedex.onEvent(() => setTimeout(() => settle(true), 0));
    } else setTimeout(hook, 50);
  };
  hook();
  applyTheme();
  // Crossing midnight with the app open (or into Dec 1 / out of Jan 6).
  setInterval(applyTheme, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) applyTheme(); });
  // Right at midnight: swap looks on time, and ring in 2027 if someone is up playing.
  const midnight = () => {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    setTimeout(() => {
      applyTheme();
      const today = new Date();
      if (!document.hidden && document.body.classList.contains('nye') && dayKey(today) === window.NewYear.DAY && today.getHours() === 0) pop('&#127878; <b>Happy New Year!</b> It&rsquo;s 2027. What will your first plate be?', '#/');
      midnight();
    }, next - now + 500);
  };
  midnight();

  window.Season = { winterOn, winterSeason, lookName, toggleTheme, themeOff, applyTheme, rallyHtml, menuItems, flakes, settle, rallyVisible, DAYS, PRIZES, CH };
})();
