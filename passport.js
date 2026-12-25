/* Platedex Passport: a secret list you can't check off by hand. With the Passport on and
   Platedex open, the phone works out which state it's in and stamps it.
   PRIVACY RULE: the location is only used inside stateAt() to pick a state, then dropped.
   Nothing but { state: 'YYYY-MM-DD' } is ever saved, and nothing about it leaves the phone
   except inside your own private account backup. */
(() => {
  'use strict';

  const P = () => window.Platedex;
  const esc = (s) => P().esc(s);
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const TOTAL = 51;
  const SECRET = 'in-apportioned';
  const REWARDS = [
    { at: 5, label: 'Stamp Collector badge' },
    { at: 10, label: 'Road warrior jacket for your license' },
    { at: 25, label: 'Secret shiny: a plate only stamps can unlock' },
  ];
  const INKS = ['#C8312B', '#1D3F8A', '#2E7D4F', '#7A3E9D', '#B8650E', '#1F5E93', '#8A2B2B'];
  const NAMES = {};

  let geo = null;          // state outlines, loaded the first time they're needed
  let here = null;         // the state you're in right now (memory only, never saved)
  let lastError = '';
  let timer = null;

  const pp = () => { const s = P().save; s.passport = s.passport || { on: false, stamps: {} }; s.passport.stamps = s.passport.stamps || {}; return s.passport; };
  const stamps = () => (P() && P().save.passport && P().save.passport.stamps) || {};
  const count = () => Object.keys(stamps()).length;

  async function loadGeo() {
    if (geo) return geo;
    const r = await fetch('states-geo.json');
    const g = await r.json();
    geo = Object.entries(g).map(([st, rings]) => {
      let x0 = 180, x1 = -180, y0 = 90, y1 = -90;
      for (const ring of rings) for (const [x, y] of ring) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return { st, rings, box: [x0, y0, x1, y1] };
    });
    return geo;
  }
  // Which state is this point in? Even-odd ray test over the state's outline. Returns 'MA' or null.
  function stateAt(lat, lon) {
    for (const g of geo) {
      const [x0, y0, x1, y1] = g.box;
      if (lon < x0 || lon > x1 || lat < y0 || lat > y1) continue;
      let inside = false;
      for (const r of g.rings) {
        for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
          const [xi, yi] = r[i], [xj, yj] = r[j];
          if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
        }
      }
      if (inside) return g.st;
    }
    return null;
  }

  function check() {
    if (!P() || !P().save.passport || !P().save.passport.on || document.hidden || !navigator.geolocation) return;
    loadGeo().then(() => {
      navigator.geolocation.getCurrentPosition((pos) => {
        // The only place a location exists: turned into a state code and dropped right here.
        const st = stateAt(pos.coords.latitude, pos.coords.longitude);
        lastError = '';
        const changed = st !== here;
        here = st;
        if (st && !stamps()[st]) stamp(st);
        else if (changed) refresh();
      }, (err) => {
        lastError = err && err.code === 1 ? 'blocked' : 'unavailable';
        refresh();
      }, { enableHighAccuracy: false, maximumAge: 30000, timeout: 20000 });
    }).catch(() => { lastError = 'unavailable'; refresh(); });
  }
  function start() {
    clearInterval(timer);
    check();
    timer = setInterval(check, 60000);
  }

  function refresh() {
    if (/^#\/extras\/passport/.test(location.hash)) { const y = window.scrollY; P().route(); window.scrollTo(0, y); }
  }

  function stamp(st) {
    const p = pp();
    p.stamps[st] = dayKey();
    P().persist();
    const n = count();
    if (n >= 25) P().unlockSecret(SECRET);
    refresh();
    newStampCard(st, n);
    if (window.Trip && window.Trip.confetti) window.Trip.confetti();
    if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
  }

  function stateName(st) {
    if (!NAMES[st] && P().catalog) for (const s of P().catalog.states) NAMES[s.id] = s.name;
    return NAMES[st] || st;
  }

  // One rubber stamp, drawn a little crooked. Three styles, ink smudged by an SVG filter.
  function stampSvg(st, date, i, big) {
    const col = INKS[i % INKS.length];
    const name = stateName(st).toUpperCase();
    const d = new Date(`${date}T12:00:00`);
    const when = `${d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()} ${d.getDate()} ${d.getFullYear()}`;
    const shape = big ? 0 : i % 3;
    const font = 'font-family="Barlow Condensed, Arial Narrow, sans-serif"';
    const fit = (len, max, per) => `textLength="${Math.min(max, len * per)}" lengthAdjust="spacingAndGlyphs"`;
    let w, h, body;
    if (shape === 0) {
      w = 120; h = 120;
      body = `<circle cx="60" cy="60" r="55" fill="none" stroke="${col}" stroke-width="4"/><circle cx="60" cy="60" r="46" fill="none" stroke="${col}" stroke-width="1.6"/>
        <text x="60" y="45" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1.5" fill="${col}">STATE LINE</text>
        <text x="60" y="72" text-anchor="middle" font-size="28" font-weight="800" fill="${col}">${esc(st)}</text>
        <text x="60" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="${col}">${when}</text>`;
    } else if (shape === 1) {
      w = 150; h = 96;
      body = `<rect x="4" y="4" width="142" height="88" rx="6" fill="none" stroke="${col}" stroke-width="4"/><rect x="11" y="11" width="128" height="74" rx="3" fill="none" stroke="${col}" stroke-width="1.4" stroke-dasharray="4 3"/>
        <text x="75" y="35" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="2" fill="${col}">ENTERED</text>
        <text x="75" y="60" text-anchor="middle" font-size="19" font-weight="800" fill="${col}" ${fit(name.length, 118, 10.5)}>${esc(name)}</text>
        <text x="75" y="77" text-anchor="middle" font-size="10" font-weight="700" fill="${col}">${when}</text>`;
    } else {
      w = 150; h = 104;
      body = `<ellipse cx="75" cy="52" rx="70" ry="47" fill="none" stroke="${col}" stroke-width="4"/>
        <text x="75" y="37" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="2" fill="${col}">WELCOME TO</text>
        <text x="75" y="60" text-anchor="middle" font-size="18" font-weight="800" fill="${col}" ${fit(name.length, 112, 10)}>${esc(name)}</text>
        <text x="75" y="77" text-anchor="middle" font-size="10" font-weight="700" fill="${col}">${when}</text>`;
    }
    return { w, h, svg: `<svg viewBox="0 0 ${w} ${h}" width="${big ? 200 : w}" height="${big ? 200 : h}" ${font} aria-label="${esc(stateName(st))} stamp, ${esc(when)}"><g filter="url(#pp-ink)" opacity=".9">${body}</g></svg>` };
  }
  const INK_FILTER = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="pp-ink"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.35"/><feComposite in="SourceGraphic" operator="in"/></filter></svg>';

  function newStampCard(st, n) {
    document.querySelectorAll('.pp-new').forEach((x) => x.remove());
    const next = REWARDS.find((r) => r.at > n);
    const got = REWARDS.find((r) => r.at === n);
    const el = document.createElement('div');
    el.className = 'pp-new';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', `New stamp: ${stateName(st)}`);
    el.innerHTML = `${INK_FILTER}<div class="pp-new-card"><span class="kick">NEW STAMP</span><h2>Welcome to ${esc(stateName(st))}</h2>
      <span class="pp-big">${stampSvg(st, stamps()[st], 0, true).svg}</span>
      <p>That&rsquo;s ${n} state${n === 1 ? '' : 's'} in your Passport.${got ? ` <b>${esc(got.label)} unlocked!</b>` : next ? ` ${next.at - n} more for the ${esc(next.label.replace(/^Secret shiny.*/, 'secret shiny'))}.` : ''}</p>
      <button class="btn primary" type="button">Nice</button></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('button')) el.remove(); });
    document.body.appendChild(el);
  }

  // Stamps scattered on passport pages, two to a row, each a little crooked.
  function book() {
    const list = Object.entries(stamps()).sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : a[0].localeCompare(b[0])));
    const rows = Math.max(2, Math.ceil((list.length + 1) / 2));
    const items = list.map(([st, date], i) => {
      const s = stampSvg(st, date, i);
      const col = i % 2, row = Math.floor(i / 2);
      const jx = ((i * 37) % 23) - 8, jy = ((i * 53) % 19) - 6, rot = ((i * 29) % 25) - 12;
      return `<span class="pp-stamp" style="left:calc(${col * 50}% + ${8 + jx}px);top:${18 + row * 118 + jy}px;transform:rotate(${rot}deg)">${s.svg}</span>`;
    }).join('');
    const ni = list.length, ncol = ni % 2, nrow = Math.floor(ni / 2);
    const slot = ni < TOTAL ? `<span class="pp-slot" style="left:calc(${ncol * 50}% + 14px);top:${22 + nrow * 118}px">Your next<br>state line</span>` : '';
    return `<div class="pp-book" style="height:${rows * 118 + 34}px">${items}${slot}<span class="pp-pg">${list.length ? `${list.length} STAMP${list.length === 1 ? '' : 'S'}` : 'BLANK PAGE'}</span></div>`;
  }

  function mapSvg() {
    const GRID = P().GRID;
    const C = 26, G = 3;
    const s = stamps();
    const order = Object.entries(s).sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : a[0].localeCompare(b[0]))).map(([st]) => st);
    const tiles = Object.entries(GRID).map(([code, [c, r]]) => {
      const x = c * (C + G), y = r * (C + G);
      const on = Boolean(s[code]);
      const col = on ? INKS[order.indexOf(code) % INKS.length] : '#fff';
      return `<g><rect x="${x}" y="${y}" width="${C}" height="${C}" rx="4" fill="${col}" stroke="#1F2A44" stroke-width="${on ? 2 : 1.4}"${on ? '' : ' stroke-dasharray="3 2"'}/><text x="${x + C / 2}" y="${y + C / 2 + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="${on ? '#fff' : '#8A93A6'}" font-family="Barlow Condensed, Arial Narrow, sans-serif">${code}</text></g>`;
    }).join('');
    return `<svg class="pp-map" viewBox="0 0 ${12 * (C + G)} ${8 * (C + G)}" role="img" aria-label="Map of stamped states">${tiles}</svg>`;
  }

  function html() {
    const p = pp();
    const n = count();
    const next = REWARDS.find((r) => r.at > n);
    const status = !p.on ? '' : lastError === 'blocked'
      ? '<div class="pp-now warn"><span>Location is blocked for Platedex.</span></div><p class="pp-help">To fix it on iPhone: Settings &rsaquo; Privacy &amp; Security &rsaquo; Location Services &rsaquo; Safari Websites &rsaquo; While Using. Then open Platedex again.</p>'
      : `<div class="pp-now"><span>${here ? `Right now: ${esc(stateName(here))}` : lastError ? 'Can&rsquo;t tell where you are right now' : 'Checking which state you&rsquo;re in&hellip;'}</span>${here && stamps()[here] ? '<em>&#10003; Stamped</em>' : ''}</div>`;
    return `${INK_FILTER}
      <p class="pp-lede">A secret list you can&rsquo;t check off by hand. Cross a state line with Platedex open, and your Passport stamps itself.</p>
      <div class="card pp-card">
        <button type="button" class="pp-on" data-pp-toggle aria-pressed="${p.on}"><span class="switch${p.on ? ' on' : ''}" aria-hidden="true"><i></i></span>
          <span><b>Passport is ${p.on ? 'on' : 'off'}</b><small>While Platedex is open, your phone checks which state you&rsquo;re in. Only the <strong>state name</strong> is saved. Never where you are.</small></span></button>
        ${status}
      </div>
      ${book()}
      <div class="pp-count"><span>${n} of ${TOTAL} stamped</span><span>${next ? `Next: ${next.at} states` : 'All rewards earned'}</span></div>
      ${mapSvg()}
      <h2 class="section-title">Passport rewards</h2>
      <div class="pp-rewards">${REWARDS.map((r) => `<div class="${n >= r.at ? 'got' : ''}"><b>${r.at} states</b>${esc(r.label)}${n >= r.at ? '<i>&#10003; Earned</i>' : ''}</div>`).join('')}</div>
      <p class="pp-fine">Stamps only come from your phone being there, so there&rsquo;s nothing to tap. It only works while Platedex is open on screen. Passengers, keep it open near the border.</p>`;
  }

  // The switch. Turning it on asks the phone for location permission (only then).
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-pp-toggle]');
    if (!t) return;
    const p = pp();
    p.on = !p.on;
    if (!p.on) { here = null; lastError = ''; clearInterval(timer); }
    P().persist();
    refresh();
    if (p.on) start();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });

  function menuItems() {
    const n = count();
    return [['passport', '#/extras/passport', 'Passport', `${n} of ${TOTAL} stamped${P().save.passport && P().save.passport.on ? '' : ' · off'}`]];
  }

  // Start checking once the app is up, if the player turned the Passport on.
  const boot = () => {
    if (!window.Platedex || !window.Platedex.catalog) { setTimeout(boot, 200); return; }
    if (P().save.passport && P().save.passport.on) start();
    if (count() >= 25) P().unlockSecret(SECRET);
  };
  boot();

  window.Passport = { html, menuItems, count, stamps, stateAt: (a, b) => (geo ? stateAt(a, b) : null), loadGeo, _stamp: stamp };
})();
