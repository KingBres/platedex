/* Road Trip mode: start a trip, log plates fast with the quick-spot picker, and get a
   postcard of the drive when you're done. Everything stays on this phone, and no
   location is ever recorded: just which plates you tapped and when. */
window.Trip = (() => {
  const P = () => window.Platedex;
  const esc = (s) => P().esc(s);
  let pickState = null;     // state open in the quick-spot picker
  let tick = null;
  let lastPostcard = null;  // trip just finished, shown once

  const active = () => P().save.trip || null;
  const C = () => (window.Crew && window.Crew.signedIn ? window.Crew : null);
  let partyInfo = null;      // latest shared board for the party trip
  let partyTimer = null;
  let partyMsg = '';

  // Party trips: everyone in the car logs to one shared board.
  async function startParty() {
    if (!C()) { partyMsg = 'Sign in on the Crew tab first to start a party trip.'; P().route(); return; }
    try {
      const pt = await C().party.start();
      start(); P().save.trip.party = pt; P().persist(); partyInfo = null; P().route();
    } catch (e) { partyMsg = 'Couldn’t start a party. Check your signal.'; P().route(); }
  }
  async function joinParty(code) {
    if (!C()) { partyMsg = 'Sign in on the Crew tab first to join a party trip.'; P().route(); return; }
    try {
      const pt = await C().party.join(code);
      if (!active()) start();
      P().save.trip.party = pt; P().persist(); partyInfo = null; partyMsg = ''; P().route();
      if (navigator.vibrate) navigator.vibrate(30);
    } catch (e) { partyMsg = e.message; P().route(); }
  }
  async function refreshParty() {
    const t = active();
    if (!t || !t.party || !C()) return;
    try {
      partyInfo = await C().party.info(t.party.id);
      if (partyInfo && partyInfo.ended && !t.party.host) { P().toastMsg('The driver ended the party trip.'); end(); return; }
      if (location.hash === '#/trip') { const y = window.scrollY; render(P().app); window.scrollTo(0, y); }
    } catch (e) { /* offline: try again next tick */ }
  }
  // Who "called it" first: first person to log each plate on this trip.
  function partyBoard(info) {
    const idx = P().plateIndex;
    const firsts = {}; const counts = {};
    for (const s of info.spots) {
      if (!idx[s.p]) continue;
      counts[s.u] = (counts[s.u] || 0) + 1;
      if (!firsts[s.p]) firsts[s.p] = s.u;
    }
    const calls = {}; Object.values(firsts).forEach((u) => { calls[u] = (calls[u] || 0) + 1; });
    const states = [...new Set(info.spots.filter((s) => idx[s.p]).map((s) => idx[s.p].state.id))];
    return { counts, calls, states, plates: Object.keys(firsts).length };
  }
  // "I saw it too": confirm someone else's new plate. Witnessed spots count double in competitions.
  function witnessBtn(s, me) {
    const w = Array.isArray(s.w) ? s.w : [];
    if (s.k !== 'new' || !s.id) return '';
    if (s.u === me) return w.length ? ` <span class="pt-wit">&#10003; ${w.length} saw it</span>` : '';
    const on = w.includes(me);
    return ` <button class="pt-witness${on ? ' on' : ''}" data-witness="${s.id}">${on ? '&#10003; You saw it' : 'I saw it'}</button>`;
  }
  function partyHtml(t) {
    const me = C() ? C().party.me : null;
    if (!partyInfo) return `<div class="party-card"><b>Party trip ${esc(t.party.code)}</b><p class="lvl-hint" style="margin:4px 0 0">Loading the shared board&hellip;</p></div>`;
    const b = partyBoard(partyInfo);
    const names = Object.fromEntries(partyInfo.members.map((m) => [m.id, m.name]));
    const idx = P().plateIndex;
    const ranked = [...partyInfo.members].sort((x, y) => (b.calls[y.id] || 0) - (b.calls[x.id] || 0) || (b.counts[y.id] || 0) - (b.counts[x.id] || 0));
    return `<div class="party-card">
      <div class="pt-top"><span class="pt-k">Party trip</span><span class="pt-code">Code ${esc(t.party.code)}</span></div>
      <p class="pt-sum"><b>${b.plates}</b> plate${b.plates === 1 ? '' : 's'} from <b>${b.states.length}</b> state${b.states.length === 1 ? '' : 's'} together</p>
      <ol class="pt-board">${ranked.map((m, i) => `<li${m.id === me ? ' class="me"' : ''}><span class="row-av">${window.Avatar.render(m.avatar, { size: 32, title: m.name })}</span><b>${esc(m.name)}${m.id === partyInfo.host ? ' <small>driver</small>' : ''}</b><span><em>${b.calls[m.id] || 0}</em> called it</span></li>`).join('')}</ol>
      <p class="lvl-hint" style="margin:6px 0 0">First to log a plate &ldquo;calls it.&rdquo; Everyone still gets it in their own Platedex.</p>
      ${partyInfo.spots.length ? `<ul class="feed pt-feed">${[...partyInfo.spots].reverse().slice(0, 8).filter((s) => idx[s.p]).map((s) => `<li><b>${esc(s.u === me ? 'You' : (names[s.u] || 'Someone'))}</b> ${esc(idx[s.p].state.id)} ${esc(idx[s.p].plate.name)} <small>${new Date(s.t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</small>${witnessBtn(s, me)}</li>`).join('')}</ul>
      <p class="lvl-hint" style="margin:6px 0 0">Saw a friend&rsquo;s plate too? Tap <b>I saw it</b>. Witnessed plates count double in club goals and rivals.</p>` : ''}
      <button class="btn" id="party-invite">Invite to this car</button>
    </div>`;
  }
  async function inviteParty(t) {
    const url = `${location.origin}${location.pathname}?party=${t.party.code}`;
    const text = `Hop into my Platedex road trip! Code ${t.party.code}: ${url}`;
    try { if (navigator.share) await navigator.share({ title: 'Platedex party trip', text }); else { await navigator.clipboard.writeText(text); P().toastMsg('Invite copied.'); } } catch (e) { /* closed */ }
  }

  function start() {
    const s = P().save;
    s.trip = { start: new Date().toISOString(), events: [] };
    P().persist();
    pickState = null;
    if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
    P().route();
  }

  function end() {
    const s = P().save;
    const t = s.trip;
    if (!t) return;
    if (t.party) {
      if (t.party.host && C()) C().party.end(t.party.id).catch(() => {});
      if (partyInfo) { const b = partyBoard(partyInfo); t.party.summary = { people: partyInfo.members.length, plates: b.plates, states: b.states.length, calls: b.calls[C() ? C().party.me : ''] || 0 }; }
    }
    clearInterval(partyTimer); partyTimer = null; partyInfo = null;
    const done = { ...t, end: new Date().toISOString() };
    s.trips = [done, ...(s.trips || [])].slice(0, 25);
    s.trip = null;
    P().persist();
    lastPostcard = done;
    if (window.Crew && window.Crew.onTrip) window.Crew.onTrip(done);
    location.hash = '#/trip';
    P().route();
  }

  // Every spot while a trip is running is part of the trip.
  function onEvent(ev) {
    const t = active();
    if (!t) return;
    t.events.push(ev);
    if (t.party && C()) C().party.spot(t.party.id, ev).then(refreshParty).catch(() => {});
  }

  // After an undo or uncheck: drop spots from the running trip that are no longer in the log
  // (and take them off the shared party board too).
  function recheck() {
    const t = active();
    if (!t || !t.events.length) return;
    const log = P().save.log || [];
    const oldest = log.length ? log[0].t : '';
    const keys = new Set(log.map((e) => `${e.p}|${e.t}|${e.k}`));
    const gone = t.events.filter((e) => e.t >= oldest && !keys.has(`${e.p}|${e.t}|${e.k}`));
    if (!gone.length) return;
    t.events = t.events.filter((e) => !gone.includes(e));
    P().persist();
    if (t.party && C() && C().party.unspot) gone.forEach((e) => C().party.unspot(t.party.id, e).catch(() => {}));
  }

  const mins = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000));
  function dur(m) {
    const h = Math.floor(m / 60), r = m % 60;
    return h ? `${h}h ${String(r).padStart(2, '0')}m` : `${r} min`;
  }

  function summary(t) {
    const idx = P().plateIndex;
    const evs = (t.events || []).filter((e) => idx[e.p]);
    const states = [...new Set(evs.map((e) => idx[e.p].state.id))];
    const fresh = evs.filter((e) => e.k === 'new');
    const order = { shiny: 0, rare: 1, uncommon: 2, common: 3 };
    const best = [...evs].sort((a, b) => order[idx[a.p].plate.rarity] - order[idx[b.p].plate.rarity])[0];
    const counts = {};
    evs.forEach((e) => { const st = idx[e.p].state.id; counts[st] = (counts[st] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return { evs, states, fresh, best, top, minutes: mins(t.start, t.end || new Date().toISOString()) };
  }

  // ---------- Home card ----------
  function homeCard() {
    const t = active();
    if (t) {
      const sm = summary(t);
      return `<a class="trip-card live" href="#/trip"><span class="tc-k">Road trip in progress</span><b>${sm.evs.length} spotted &middot; ${sm.states.length} state${sm.states.length === 1 ? '' : 's'}</b><span class="tc-go">Open &rsaquo;</span></a>`;
    }
    const n = (P().save.trips || []).length;
    return `<a class="trip-card" href="#/trip"><span class="tc-k">Road trip mode</span><b>Heading out? Start a trip.</b><span class="tc-go">${n ? `${n} trip${n === 1 ? '' : 's'} logged` : 'Quick spot + a postcard at the end'} &rsaquo;</span></a>`;
  }

  // ---------- Banner shown on every screen during a trip ----------
  function banner() {
    let el = document.getElementById('trip-banner');
    const t = active();
    if (!t || location.hash === '#/trip') { if (el) el.remove(); clearInterval(tick); tick = null; return; }
    if (!el) {
      el = document.createElement('a');
      el.id = 'trip-banner';
      el.href = '#/trip';
      document.body.appendChild(el);
    }
    const paint = () => {
      const tt = active(); if (!tt) return;
      const sm = summary(tt);
      el.innerHTML = `<span class="tb-dot"></span><b>Road trip</b><span>${dur(sm.minutes)}</span><span>${sm.evs.length} spotted</span><span class="tb-go">Quick spot &rsaquo;</span>`;
    };
    paint();
    clearInterval(tick); tick = setInterval(paint, 30000);
  }

  // ---------- Mini map of the states on a trip ----------
  function miniMap(states) {
    const G = P().GRID, C = 10, g = 1.4;
    const tiles = Object.entries(G).map(([code, [c, r]]) => `<rect x="${c * (C + g)}" y="${r * (C + g)}" width="${C}" height="${C}" rx="2" class="${states.includes(code) ? 'hit' : ''}"/>`).join('');
    return `<svg class="mini-map" viewBox="-1 -1 ${12 * (C + g) + 1} ${8 * (C + g) + 1}" aria-hidden="true">${tiles}</svg>`;
  }

  function postcard(t, { fresh: justNow = false } = {}) {
    const sm = summary(t);
    const idx = P().plateIndex;
    const day = new Date(t.start).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    const best = sm.best ? idx[sm.best.p] : null;
    return `
      <div class="postcard${justNow ? ' fresh' : ''}">
        <div class="pc-stamp">${sm.states.length}<small>state${sm.states.length === 1 ? '' : 's'}</small></div>
        <div class="pc-head"><span>Greetings from the road</span><b>${esc(day)}</b></div>
        ${miniMap(sm.states)}
        <div class="pc-stats">
          <span><b>${sm.evs.length}</b>spotted</span>
          <span><b>${sm.fresh.length}</b>new</span>
          <span><b>${dur(sm.minutes)}</b>on the road</span>
        </div>
        ${best ? `<div class="pc-best"><small>Best find</small>${P().plateArt(best.plate, best.state)}<span>${esc(best.state.name)} &middot; ${esc(best.plate.name)}</span></div>` : '<p class="empty">No plates on this one. Next time!</p>'}
        ${t.party && t.party.summary ? `<p class="pc-line">Party trip: <b>${t.party.summary.people}</b> ${t.party.summary.people === 1 ? 'person' : 'people'}, <b>${t.party.summary.plates}</b> plate${t.party.summary.plates === 1 ? '' : 's'} together. You called <b>${t.party.summary.calls}</b>.</p>` : ''}
        ${sm.top ? `<p class="pc-line">Most spotted: <b>${esc(idx[sm.evs.find((e) => idx[e.p].state.id === sm.top[0]).p].state.name)}</b> (${sm.top[1]})</p>` : ''}
      </div>`;
  }

  function shareText(t) {
    const sm = summary(t);
    const idx = P().plateIndex;
    const best = sm.best ? idx[sm.best.p] : null;
    return `Platedex road trip: ${sm.evs.length} plate${sm.evs.length === 1 ? '' : 's'} from ${sm.states.length} state${sm.states.length === 1 ? '' : 's'} in ${dur(sm.minutes)}${best ? `. Best find: ${best.state.name} ${best.plate.name}${best.plate.rarity === 'shiny' ? ' (SHINY!)' : ''}` : ''}. ${location.origin}${location.pathname}`;
  }

  // ---------- Trip screen ----------
  function render(app) {
    const s = P().save;
    const t = active();
    const cat = P().catalog;
    if (!t) {
      const past = s.trips || [];
      const show = lastPostcard; lastPostcard = null;
      app.innerHTML = `
        <div class="topbar"><a class="back" href="#/play">&lsaquo; Play</a><span class="brand">Platedex</span></div>
        <div class="hero hero-hint"><h1>Road <span>trip</span></h1>${P().hint ? P().hint('trip') : ''}<p>Start a trip when you head out. Log plates fast, then get a postcard of the drive.</p></div>
        ${show ? `<h2 class="section-title">Trip complete</h2>${postcard(show, { fresh: true })}<div class="actions trip-actions"><button class="btn primary" id="trip-pic">Save as picture</button><button class="btn" id="trip-share">Share as text</button></div>` : ''}
        ${partyMsg ? `<p class="crew-msg" role="alert">${esc(partyMsg)}</p>` : ''}
        <button class="btn primary big-go" id="trip-start">Start a road trip</button>
        <div class="party-start">
          <button class="btn big-go party-go" id="party-start">Start a party trip <small>everyone in the car, one board</small></button>
          <form id="party-join" class="add-friend"><label for="party-code">Riding along? Enter the trip code</label>
            <div class="inline"><input id="party-code" type="text" autocomplete="off" autocapitalize="characters" maxlength="8" required placeholder="ABC123"><button class="btn" type="submit">Hop in</button></div></form>
        </div>
        <p class="lvl-hint">No location is ever recorded. A trip is just the plates you tap until you end it.</p>
        ${past.slice(show ? 1 : 0).length ? `<h2 class="section-title">Past trips</h2><div class="trip-list">${past.slice(show ? 1 : 0).map((x, i) => `<details class="trip-old"><summary>${esc(new Date(x.start).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }))}<span>${summary(x).evs.length} spotted &middot; ${summary(x).states.length} state${summary(x).states.length === 1 ? '' : 's'}</span></summary>${postcard(x)}<button class="btn" data-pic="${i + (show ? 1 : 0)}">Save as picture</button></details>`).join('')}</div>` : ''}
      `;
      app.querySelector('#trip-start').onclick = start;
      app.querySelector('#party-start').onclick = startParty;
      app.querySelector('#party-join').onsubmit = (e) => { e.preventDefault(); joinParty(app.querySelector('#party-code').value); };
      const pend = localStorage.getItem('platedex.pendingParty');
      if (pend && C()) { localStorage.removeItem('platedex.pendingParty'); joinParty(pend); }
      else if (pend) { partyMsg = 'You were invited to a party trip! Sign in on the Crew tab, then come back here.'; }
      const pic = app.querySelector('#trip-pic');
      if (pic) pic.onclick = () => savePicture(show);
      app.querySelectorAll('[data-pic]').forEach((b) => { b.onclick = () => savePicture(past[Number(b.dataset.pic)]); });
      const sh = app.querySelector('#trip-share');
      if (sh) sh.onclick = () => share(show);
      if (show) confetti();
      return;
    }
    const sm = summary(t);
    const idx = P().plateIndex;
    const recentStates = [...new Set([...t.events].reverse().map((e) => idx[e.p] && idx[e.p].state.id).filter(Boolean))];
    // Always A-Z by the letters on the button, so a state is in the same spot every time
    const allStates = cat.states.map((x) => x.id).sort((a, b) => a.localeCompare(b));
    const picked = pickState && cat.states.find((x) => x.id === pickState);
    app.innerHTML = `
      <div class="topbar"><a class="back" href="#/play">&lsaquo; Play</a><span class="brand">Platedex</span></div>
      ${t.party ? partyHtml(t) : ''}
      <div class="trip-live">
        <div class="tl-row"><span class="tb-dot"></span><b>On the road</b><span>${dur(sm.minutes)}</span></div>
        <div class="pc-stats"><span><b>${sm.evs.length}</b>spotted</span><span><b>${sm.fresh.length}</b>new</span><span><b>${sm.states.length}</b>state${sm.states.length === 1 ? '' : 's'}</span></div>
        ${miniMap(sm.states)}
      </div>
      <h2 class="section-title">Quick spot</h2>
      <p class="lvl-hint" style="margin-top:0">Tap a state, then the plate you just saw. New plates get checked off; ones you already have count as another sighting.</p>
      <div class="qs-states">${allStates.map((id) => `<button class="qs-st${id === pickState ? ' on' : ''}${recentStates.includes(id) ? ' recent' : ''}" data-qs="${esc(id)}">${esc(id)}</button>`).join('')}</div>
      ${picked ? `<div class="qs-plates">${picked.plates.map((p) => `<button class="qs-plate${P().has(p.id) ? ' owned' : ''}" data-qp="${esc(p.id)}">${P().plateArt(p, picked, { mask: !P().has(p.id) })}<span>${esc(p.name)}${P().has(p.id) ? ' &middot; +1' : ' &middot; new!'}</span></button>`).join('')}</div>` : ''}
      ${t.events.length ? `<h2 class="section-title">This trip</h2><ul class="feed">${[...t.events].reverse().slice(0, 12).filter((e) => idx[e.p]).map((e) => `<li><b>${esc(idx[e.p].state.id)}</b> ${esc(idx[e.p].plate.name)} <small>${e.k === 'new' ? 'new' : '+1'} &middot; ${new Date(e.t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</small></li>`).join('')}</ul>` : ''}
      <button class="btn big-go end" id="trip-end">End trip and get the postcard</button>
    `;
    app.querySelectorAll('[data-qs]').forEach((b) => { b.onclick = () => { pickState = b.dataset.qs === pickState ? null : b.dataset.qs; render(app); }; });
    app.querySelectorAll('[data-witness]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        try { await C().party.witness(Number(b.dataset.witness)); await refreshParty(); } catch (e) { P().toastMsg('Couldn’t confirm that one. Try again.'); b.disabled = false; }
      };
    });
    app.querySelectorAll('[data-qp]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.qp;
        if (P().has(id)) { if (P().sightAgain(id)) render(app); } else { P().collect(id); }
      };
    });
    app.querySelector('#trip-end').onclick = end;
    const inv = app.querySelector('#party-invite');
    if (inv) inv.onclick = () => inviteParty(t);
    if (t.party && !partyTimer) { partyTimer = setInterval(() => { if (location.hash === '#/trip' && active() && active().party) refreshParty(); }, 15000); }
    if (t.party && !partyInfo) refreshParty();
  }

  // ---------- Postcard as a picture ----------
  // Drawn on a canvas (1080x720) so it can be saved or texted like a photo.
  async function postcardBlob(t) {
    const sm = summary(t);
    const idx = P().plateIndex;
    const best = sm.best ? idx[sm.best.p] : null;
    try { await document.fonts.load('800 40px "Barlow Condensed"'); await document.fonts.load('600 40px "Barlow Condensed"'); } catch (e) { /* system font fallback */ }
    const W = 1080, H = 720;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const NAVY = '#1F2A44', RED = '#C8312B', PAPER = '#FFFDF6';
    const cond = (w, s) => `${w} ${s}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    // airmail border
    x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
    x.save(); x.beginPath(); x.rect(0, 0, W, H); x.rect(22, 22, W - 44, H - 44); x.clip('evenodd');
    for (let i = -H; i < W + H; i += 60) {
      x.fillStyle = (i / 60) % 2 ? NAVY : RED;
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 30, 0); x.lineTo(i + 30 - H, H); x.lineTo(i - H, H); x.closePath(); x.fill();
    }
    x.restore();
    x.strokeStyle = NAVY; x.lineWidth = 3; x.strokeRect(22, 22, W - 44, H - 44);
    // heading
    x.fillStyle = RED; x.font = 'italic 64px Georgia, "Times New Roman", serif'; x.fillText('Greetings from the road', 70, 122);
    x.fillStyle = NAVY; x.font = cond(800, 46);
    x.fillText(new Date(t.start).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase(), 72, 180);
    // stamp
    x.save(); x.translate(935, 130); x.rotate(0.1);
    x.fillStyle = '#fff'; x.fillRect(-70, -80, 140, 160);
    x.setLineDash([10, 7]); x.strokeStyle = RED; x.lineWidth = 4; x.strokeRect(-70, -80, 140, 160); x.setLineDash([]);
    x.fillStyle = RED; x.textAlign = 'center'; x.font = cond(800, 84); x.fillText(String(sm.states.length), 0, 22);
    x.font = cond(700, 24); x.fillText(sm.states.length === 1 ? 'STATE' : 'STATES', 0, 56);
    x.restore(); x.textAlign = 'left';
    // tile map
    const G = P().GRID, C = 40, g = 6, mx = 72, my = 220;
    for (const [code, [c, r]] of Object.entries(G)) {
      const hit = sm.states.includes(code);
      x.fillStyle = hit ? RED : '#D3DCD3';
      const px = mx + c * (C + g), py = my + r * (C + g);
      x.beginPath(); x.roundRect ? x.roundRect(px, py, C, C, 6) : x.rect(px, py, C, C); x.fill();
      if (hit) { x.fillStyle = '#fff'; x.font = cond(800, 18); x.textAlign = 'center'; x.fillText(code, px + C / 2, py + C / 2 + 6); x.textAlign = 'left'; }
    }
    // stats
    const sx = 660;
    [[sm.evs.length, 'SPOTTED'], [sm.fresh.length, 'NEW TO MY PLATEDEX'], [dur(sm.minutes), 'ON THE ROAD']].forEach(([n, label], i) => {
      const y = 272 + i * 90;
      x.fillStyle = NAVY; x.font = cond(800, 58); x.fillText(String(n).toUpperCase(), sx, y);
      x.fillStyle = '#4A5672'; x.font = cond(700, 21); x.fillText(label, sx, y + 27);
    });
    // best find, as a little plate
    if (best) {
      const bx = 660, by = 560, bw = 330, bh = 100;
      x.fillStyle = '#4A5672'; x.font = cond(700, 22); x.fillText('BEST FIND', bx, by - 12);
      x.fillStyle = '#fff'; x.strokeStyle = NAVY; x.lineWidth = 4;
      x.beginPath(); x.roundRect ? x.roundRect(bx, by, bw, bh, 10) : x.rect(bx, by, bw, bh); x.fill(); x.stroke();
      x.fillStyle = best.plate.rarity === 'shiny' ? RED : NAVY;
      x.textAlign = 'center';
      x.font = cond(800, 30); x.fillText(best.state.name.toUpperCase(), bx + bw / 2, by + 40);
      x.font = cond(600, 26); x.fillText((best.plate.name + (best.plate.rarity === 'shiny' ? ' \u2605' : '')).slice(0, 26), bx + bw / 2, by + 78);
      x.textAlign = 'left';
    }
    x.fillStyle = NAVY; x.font = cond(800, 28); x.fillText('PLATEDEX', 72, 668);
    x.fillStyle = '#4A5672'; x.font = cond(600, 22); x.fillText('kingbres.github.io/platedex', 200, 668);
    return new Promise((res) => cv.toBlob(res, 'image/png'));
  }

  async function savePicture(t) {
    const blob = await postcardBlob(t);
    if (!blob) { P().toastMsg('Couldn’t make the picture on this phone.'); return; }
    const file = new File([blob], `platedex-trip-${t.start.slice(0, 10)}.png`, { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Platedex road trip' }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    P().toastMsg('Postcard saved as a picture.');
  }

  async function share(t) {
    const text = shareText(t);
    try {
      if (navigator.share) await navigator.share({ title: 'Platedex road trip', text });
      else { await navigator.clipboard.writeText(text); P().toastMsg('Copied! Paste it to your crew.'); }
    } catch (e) { /* closed the share sheet */ }
  }

  // A burst of little plates and stars. Pure CSS, removed after a few seconds.
  function confetti() {
    const box = document.createElement('div');
    box.className = 'confetti';
    const colors = ['#C8312B', '#F2C230', '#1D2F5C', '#2E7D4F', '#4E9FDA'];
    box.innerHTML = [...Array(36)].map((_, i) => `<i style="left:${(i * 37) % 100}%;background:${colors[i % colors.length]};animation-delay:${(i % 9) * 60}ms;--r:${(i * 47) % 360}deg"></i>`).join('');
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2600);
  }

  // Hook into every spot once the app is up.
  const hook = () => { if (window.Platedex && window.Platedex.onEvent) window.Platedex.onEvent(onEvent); else setTimeout(hook, 50); };
  hook();

  return { render, homeCard, banner, confetti, active, summary, postcardBlob, recheck };
})();
