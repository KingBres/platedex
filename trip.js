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
  }

  const mins = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000));
  function dur(m) {
    const h = Math.floor(m / 60), r = m % 60;
    return h ? `${h}h ${String(r).padStart(2, '0')}m` : `${r} min`;
  }

  function summary(t) {
    const idx = P().plateIndex;
    const evs = t.events.filter((e) => idx[e.p]);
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
    return `<a class="trip-card" href="#/trip"><span class="tc-k">Road trip mode</span><b>Heading out? Start a trip.</b><span class="tc-go">${n ? `${n} trip${n === 1 ? '' : 's'} logged` : 'Quick-spot + a postcard at the end'} &rsaquo;</span></a>`;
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
        ${sm.top ? `<p class="pc-line">Most spotted: <b>${esc(idx[sm.evs.find((e) => idx[e.p].state.id === sm.top[0]).p].state.name)}</b> (${sm.top[1]})</p>` : ''}
      </div>`;
  }

  function shareText(t) {
    const sm = summary(t);
    const idx = P().plateIndex;
    const best = sm.best ? idx[sm.best.p] : null;
    return `Platedex road trip: ${sm.evs.length} plates from ${sm.states.length} state${sm.states.length === 1 ? '' : 's'} in ${dur(sm.minutes)}${best ? `. Best find: ${best.state.name} ${best.plate.name}${best.plate.rarity === 'shiny' ? ' (SHINY!)' : ''}` : ''}. ${location.origin}${location.pathname}`;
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
        <div class="topbar"><a class="back" href="#/">&lsaquo; All states</a><span class="brand">Platedex</span></div>
        <div class="hero"><h1>Road <span>trip</span></h1><p>Start a trip when you head out. Log plates fast, then get a postcard of the drive.</p></div>
        ${show ? `<h2 class="section-title">Trip complete</h2>${postcard(show, { fresh: true })}<div class="actions trip-actions"><button class="btn primary" id="trip-pic">Save as picture</button><button class="btn" id="trip-share">Share as text</button></div>` : ''}
        <button class="btn primary big-go" id="trip-start">Start a road trip</button>
        <p class="lvl-hint">No location is ever recorded. A trip is just the plates you tap until you end it.</p>
        ${past.slice(show ? 1 : 0).length ? `<h2 class="section-title">Past trips</h2><div class="trip-list">${past.slice(show ? 1 : 0).map((x, i) => `<details class="trip-old"><summary>${esc(new Date(x.start).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }))}<span>${summary(x).evs.length} spotted &middot; ${summary(x).states.length} states</span></summary>${postcard(x)}<button class="btn" data-pic="${i + (show ? 1 : 0)}">Save as picture</button></details>`).join('')}</div>` : ''}
      `;
      app.querySelector('#trip-start').onclick = start;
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
    const others = cat.states.map((x) => x.id).filter((id) => !recentStates.includes(id));
    const picked = pickState && cat.states.find((x) => x.id === pickState);
    app.innerHTML = `
      <div class="topbar"><a class="back" href="#/">&lsaquo; All states</a><span class="brand">Platedex</span></div>
      <div class="trip-live">
        <div class="tl-row"><span class="tb-dot"></span><b>On the road</b><span>${dur(sm.minutes)}</span></div>
        <div class="pc-stats"><span><b>${sm.evs.length}</b>spotted</span><span><b>${sm.fresh.length}</b>new</span><span><b>${sm.states.length}</b>states</span></div>
        ${miniMap(sm.states)}
      </div>
      <h2 class="section-title">Quick spot</h2>
      <p class="lvl-hint" style="margin-top:0">Tap a state, then the plate you just saw. New plates get checked off; ones you already have count as another sighting.</p>
      <div class="qs-states">${[...recentStates, ...others].map((id) => `<button class="qs-st${id === pickState ? ' on' : ''}${recentStates.includes(id) ? ' recent' : ''}" data-qs="${esc(id)}">${esc(id)}</button>`).join('')}</div>
      ${picked ? `<div class="qs-plates">${picked.plates.map((p) => `<button class="qs-plate${P().has(p.id) ? ' owned' : ''}" data-qp="${esc(p.id)}">${P().plateArt(p, picked, { mask: !P().has(p.id) })}<span>${esc(p.name)}${P().has(p.id) ? ' &middot; +1' : ' &middot; new!'}</span></button>`).join('')}</div>` : ''}
      ${t.events.length ? `<h2 class="section-title">This trip</h2><ul class="feed">${[...t.events].reverse().slice(0, 12).filter((e) => idx[e.p]).map((e) => `<li><b>${esc(idx[e.p].state.id)}</b> ${esc(idx[e.p].plate.name)} <small>${e.k === 'new' ? 'new' : '+1'} &middot; ${new Date(e.t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</small></li>`).join('')}</ul>` : ''}
      <button class="btn big-go end" id="trip-end">End trip and get the postcard</button>
    `;
    app.querySelectorAll('[data-qs]').forEach((b) => { b.onclick = () => { pickState = b.dataset.qs === pickState ? null : b.dataset.qs; render(app); }; });
    app.querySelectorAll('[data-qp]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.qp;
        if (P().has(id)) { P().sightAgain(id); render(app); } else { P().collect(id); }
      };
    });
    app.querySelector('#trip-end').onclick = end;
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

  return { render, homeCard, banner, confetti, active, summary, postcardBlob };
})();
