/* Two daily/weekly games that live on the home screen:
   - Plate of the Day: one plate a day (the same for everyone). Spot it, or spot it again,
     that day for +3 level points in its state. Keep a streak going.
   - Weekly Bingo: a 3x3 card that changes every Monday (also the same for everyone).
     Fill a row, column or diagonal with this week's spots. */
window.Fun = (() => {
  const P = () => window.Platedex;
  const esc = (s) => P().esc(s);
  const DAILY_BONUS = 3;

  // Same pseudo-random numbers for everyone on the same day/week, so crews share the challenge.
  function rng(seedText) {
    let h = 2166136261;
    for (const ch of seedText) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
  }
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function weekStart(d = new Date()) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // back to Monday
    return x;
  }
  const weekKey = () => dayKey(weekStart());

  // ---------- Home region ----------
  // Players pick a region (never a state, never a location) so the games fit where they drive.
  // It stays on this phone only.
  const NEAR = {
    'New England': ['New England', 'Mid-Atlantic'],
    'Mid-Atlantic': ['Mid-Atlantic', 'New England', 'Southeast'],
    Southeast: ['Southeast', 'Mid-Atlantic', 'Midwest'],
    Midwest: ['Midwest', 'Plains', 'Mid-Atlantic'],
    Plains: ['Plains', 'Midwest', 'Rocky Mountain', 'Southwest'],
    Southwest: ['Southwest', 'Plains', 'West'],
    'Rocky Mountain': ['Rocky Mountain', 'West', 'Plains'],
    West: ['West', 'Rocky Mountain', 'Southwest'],
    'Far West': ['Far West', 'West'],
  };
  const regionsList = () => [...new Set(P().catalog.states.map((s) => s.region))];
  const homeRegion = () => { const h = P().save.homeRegion; return h && NEAR[h] ? h : 'New England'; };
  const nearRegions = () => NEAR[homeRegion()] || NEAR['New England'];

  // ---------- Plate of the Day ----------
  // Leans toward the Northeast (where the crew drives most), but any state can come up.
  function dailyPlate(key = dayKey()) {
    const cat = P().catalog;
    const r = rng('daily:' + key + ':' + homeRegion());
    const near = nearRegions();
    const pool = r() < 0.65 ? cat.states.filter((s) => near.includes(s.region)) : cat.states;
    const st = pool[Math.floor(r() * pool.length)];
    const plates = st.plates.filter((p) => p.rarity !== 'shiny');
    const p = (plates.length ? plates : st.plates)[Math.floor(r() * (plates.length || st.plates.length))];
    return { plate: p, state: st };
  }

  function onEvent(ev) {
    const s = P().save;
    const key = dayKey(new Date(ev.t));
    const d = dailyPlate(key);
    s.daily = s.daily || {};
    if (ev.p !== d.plate.id || s.daily[key]) return;
    s.daily[key] = ev.p;
    s.bonus = s.bonus || {};
    s.bonus[d.state.id] = (Number(s.bonus[d.state.id]) || 0) + DAILY_BONUS;
    setTimeout(() => {
      P().toastMsg(`Plate of the Day! +${DAILY_BONUS} points for ${d.state.name}. Streak: ${streak()} day${streak() === 1 ? '' : 's'}.`);
      if (window.Trip) window.Trip.confetti();
    }, 900);
  }

  function streak() {
    const s = P().save.daily || {};
    let n = 0;
    const d = new Date();
    if (!s[dayKey(d)]) d.setDate(d.getDate() - 1); // today not done yet: count up to yesterday
    while (s[dayKey(d)]) { n += 1; d.setDate(d.getDate() - 1); }
    return n;
  }

  function dailyCard() {
    const { plate, state } = dailyPlate();
    const got = (P().save.daily || {})[dayKey()];
    const st = streak();
    return `
      <a class="fun-card daily${got ? ' done' : ''}" href="#/state/${esc(state.id)}">
        <div class="fc-top"><span class="fc-k">Plate of the Day</span>${st ? `<span class="fc-streak">${st}-day streak</span>` : ''}</div>
        <div class="fc-plate">${P().plateArt(plate, state, { mask: !P().has(plate.id) })}</div>
        <div class="fc-txt"><b>${esc(state.name)} &middot; ${esc(plate.name)}</b>
        <span>${got ? `Got it today! +${DAILY_BONUS} points went to ${esc(state.name)}.` : (P().has(plate.id) ? `Spot it again today for +${DAILY_BONUS} level points.` : `Spot it today for +${DAILY_BONUS} level points.`)}</span></div>
      </a>`;
  }

  // ---------- Weekly Bingo ----------
  function bingoCard(key = weekKey()) {
    const cat = P().catalog;
    const home = homeRegion();
    const nearR = nearRegions();
    const r = rng('bingo:' + key + ':' + home);
    const pick = (arr) => arr.splice(Math.floor(r() * arr.length), 1)[0];
    const byId = Object.fromEntries(cat.states.map((s) => [s.id, s]));
    const near = cat.states.filter((s) => nearR.includes(s.region)).map((s) => s.id);
    // The "long shot" state comes from one ring further out, not across the country.
    const ring2 = [...new Set(nearR.flatMap((rg) => NEAR[rg] || []))].filter((rg) => !nearR.includes(rg) && (rg !== 'Far West' || home === 'Far West'));
    let far = cat.states.filter((s) => ring2.includes(s.region)).map((s) => s.id);
    if (!far.length) far = cat.states.filter((s) => !nearR.includes(s.region) && s.region !== 'Far West').map((s) => s.id);
    // The region square is a neighboring region.
    let regions = nearR.filter((x) => x !== home && x !== 'Far West');
    if (!regions.length) regions = regionsList().filter((x) => x !== home && x !== 'Far West');
    const homeStates = cat.states.filter((s) => s.region === home);
    const cells = [];
    // Four nearby states, one farther one, one region, plus a few kinds of plate.
    const homePool = near.filter((id) => byId[id].region === home);
    const nearPool = near.filter((id) => byId[id].region !== home);
    for (let i = 0; i < 4; i += 1) { const id = (i < 2 || !nearPool.length) && homePool.length ? pick(homePool) : pick(nearPool.length ? nearPool : homePool); cells.push({ label: `Any ${byId[id].name} plate`, help: `Spot any ${byId[id].name} plate this week, new or one you already have.`, test: (e, x) => x.state.id === id }); }
    { const id = pick(far); cells.push({ label: `Any ${byId[id].name} plate`, help: `Spot any ${byId[id].name} plate this week, new or one you already have.`, test: (e, x) => x.state.id === id }); }
    { const rg = regions[Math.floor(r() * regions.length)]; cells.push({ label: `Any ${rg} plate`, help: `${rg} states: ${cat.states.filter((s) => s.region === rg).map((s) => s.name).join(', ')}.`, test: (e, x) => x.state.region === rg }); }
    const kinds = [
      { label: 'A specialty plate', help: 'Any specialty plate: charity, sports, wildlife or cause plates (the ones marked Specialty in a state). Not the standard plate.', test: (e, x) => Boolean(x.plate.specialty) },
      { label: 'A plate you’ve never had', help: 'Check off any plate that is new to your Platedex this week.', test: (e) => e.k === 'new' },
      { label: 'The same plate twice', help: 'Tap “+1 Saw it again” on a plate you already have.', test: (e) => e.k === 'again' },
      { label: 'A rare or shiny plate', help: 'Any plate tagged RARE or SHINY: older designs still hanging on.', test: (e, x) => ['rare', 'shiny'].includes(x.plate.rarity) },
      { label: `Two ${home} states`, help: `Spot plates from two different ${home} states this week: ${homeStates.map((s) => s.name).join(', ')}.`, test: null, two: home },
      { label: 'An uncommon plate', help: 'Any plate tagged UNCOMMON, like a design being phased out.', test: (e, x) => x.plate.rarity === 'uncommon' },
    ];
    while (cells.length < 8) cells.push(pick(kinds));
    // shuffle, then free space in the middle
    for (let i = cells.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    cells.splice(4, 0, { label: 'Free: honor code', free: true, help: 'Free square. You’re on the honor system!' });
    return cells;
  }

  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function bingoState() {
    const idx = P().plateIndex;
    const since = weekStart();
    const evs = (P().save.log || []).filter((e) => new Date(e.t) >= since && idx[e.p]);
    const cells = bingoCard();
    const hit = cells.map((c) => c.free || (c.two
      ? new Set(evs.map((e) => idx[e.p].state).filter((st) => st.region === c.two).map((st) => st.id)).size >= 2
      : evs.some((e) => c.test(e, idx[e.p]))));
    const lines = LINES.filter((l) => l.every((i) => hit[i]));
    return { cells, hit, lines };
  }

  function bingoCheck() {
    const s = P().save;
    const { lines, hit } = bingoState();
    s.bingo = s.bingo || {};
    const key = weekKey();
    const prev = s.bingo[key] || { lines: 0, full: false };
    const full = hit.every(Boolean);
    if (lines.length > prev.lines || (full && !prev.full)) {
      s.bingo[key] = { lines: lines.length, full };
      P().persist();
      setTimeout(() => {
        P().toastMsg(full ? 'BLACKOUT! You filled the whole bingo card this week!' : 'BINGO! A full line on this week’s card.');
        if (window.Trip) window.Trip.confetti();
      }, 1300);
    }
  }

  function bingoHtml() {
    const { cells, hit, lines } = bingoState();
    const inLine = new Set(lines.flat());
    const end = new Date(weekStart()); end.setDate(end.getDate() + 6);
    const wins = Object.values(P().save.bingo || {}).filter((b) => b.lines > 0).length;
    return `
      <details class="region bingo" data-region="Bingo"${regionOpenDefault('Bingo') ? ' open' : ''}>
        <summary class="section-title"><span>Weekly bingo</span><span class="region-count">${hit.filter(Boolean).length}/9</span></summary>
        <p class="lvl-hint" style="margin-top:0">New card every Monday. Spot plates to fill squares and get three in a row. Ends ${esc(end.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }))}.${wins ? ` Bingos so far: <b>${wins}</b>.` : ''}</p>
        <div class="bingo-grid">${cells.map((c, i) => `<button type="button" class="bingo-cell${hit[i] ? ' hit' : ''}${inLine.has(i) ? ' line' : ''}${c.free ? ' free' : ''}" data-help="${esc((hit[i] && !c.free ? 'Done! ' : '') + c.help)}"><span>${esc(c.label)}</span></button>`).join('')}</div>
        <p class="bingo-help">Tap a square to see what counts.</p>
        <label class="home-region">Home region
          <select id="home-region">${regionsList().map((rg) => `<option${rg === homeRegion() ? ' selected' : ''}>${esc(rg)}</option>`).join('')}</select>
        </label>
        <p class="lvl-hint" style="margin-top:4px">${P().save.homeRegion ? 'Your card and Plate of the Day are built around this region.' : '<b>Pick where you drive most</b> so your card fits you.'} Only the region is used, never your state or location, and it stays on this phone.</p>
      </details>`;
  }
  function regionOpenDefault(name) {
    try { const m = JSON.parse(localStorage.getItem('platedex.regions')) || {}; return name in m ? m[name] : true; } catch (e) { return true; }
  }

  function homeCards() {
    if (!P() || !P().catalog) return '';
    return dailyCard() + bingoHtml();
  }

  document.addEventListener('change', (e) => {
    if (!e.target || e.target.id !== 'home-region') return;
    P().save.homeRegion = e.target.value;
    P().persist();
    P().toastMsg(`Home region set to ${e.target.value}. New bingo card!`);
    P().route();
    pushScore();
  });

  // After an undo or uncheck: take back anything that plate earned. Bingo squares and
  // lines are recounted from the log, and a Plate of the Day bonus is returned if no
  // spot of that plate is left for that day.
  function recheck() {
    const s = P().save;
    s.bingo = s.bingo || {};
    const { lines, hit } = bingoState();
    s.bingo[weekKey()] = { lines: lines.length, full: hit.every(Boolean) };
    const log = s.log || [];
    // Days older than the log's first entry can't be checked (the log only keeps 3000 spots).
    const oldest = log.length ? dayKey(new Date(log[0].t)) : '';
    for (const [key, id] of Object.entries(s.daily || {})) {
      if (key < oldest) continue;
      if (log.some((e) => e.p === id && dayKey(new Date(e.t)) === key)) continue;
      delete s.daily[key];
      const hit2 = P().plateIndex[id];
      if (hit2 && s.bonus) s.bonus[hit2.state.id] = Math.max(0, (Number(s.bonus[hit2.state.id]) || 0) - DAILY_BONUS);
    }
    P().persist();
    pushScore();
  }

  // Send this week's bingo score to the crew (squares, lines), only when it changes.
  let lastScore = '';
  function pushScore() {
    if (!window.Crew || !window.Crew.onBingo) return;
    const { hit, lines } = bingoState();
    const score = { hits: hit.filter(Boolean).length, lines: lines.length, full: hit.every(Boolean) };
    const sig = weekKey() + JSON.stringify(score);
    if (sig === lastScore) return;
    lastScore = sig;
    window.Crew.onBingo(weekKey(), score);
  }

  // Tap a bingo square to see exactly what counts for it.
  document.addEventListener('click', (e) => {
    const cell = e.target.closest && e.target.closest('.bingo-cell');
    if (!cell) return;
    const box = cell.closest('.bingo');
    box.querySelectorAll('.bingo-cell.sel').forEach((x) => x.classList.remove('sel'));
    cell.classList.add('sel');
    const help = box.querySelector('.bingo-help');
    help.textContent = cell.dataset.help;
    help.classList.add('on');
  });

  const hook = () => {
    if (window.Platedex && window.Platedex.onEvent) {
      window.Platedex.onEvent(onEvent);
      window.Platedex.onEvent(() => setTimeout(() => { bingoCheck(); pushScore(); }, 0));
    } else setTimeout(hook, 50);
  };
  hook();

  return { homeCards, dailyCard, bingoHtml, dailyPlate, bingoCard, bingoState, streak, weekKey, pushScore, homeRegion, nearRegions, recheck, dayKey };
})();
