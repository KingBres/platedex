/* Platedex badges: road-sign shaped achievements, worked out from the plates you've spotted.
   Nothing is stored: badges are recomputed from your checklist every time, so adding badges
   (or states) later never needs a database change.
   Secret badges (secret: true) show as a "?" sign with a riddle until found. They read the spot log
   on this phone too, and once found they're kept in save.secretBadges (backed up) so they never vanish. */
window.Badges = (() => {
  const WEST_COAST = ['CA', 'OR', 'WA'];
  const EAST_COAST = ['ME', 'NH', 'MA', 'RI', 'CT', 'NY', 'NJ', 'DE', 'MD', 'VA', 'NC', 'SC', 'GA', 'FL'];

  // shape: interstate | usroute | circle | diamond | rect | marker
  const LIST = [
    { id: 'first', name: 'On the Road', how: 'Spot your first plate', shape: 'usroute', mark: '1', test: (s) => s.plates >= 1 },
    { id: 'p25', name: 'Mile Marker 25', how: 'Spot 25 plates', shape: 'marker', mark: '25', test: (s) => s.plates >= 25 },
    { id: 'p100', name: 'Century Run', how: 'Spot 100 plates', shape: 'marker', mark: '100', test: (s) => s.plates >= 100 },
    { id: 'st10', name: 'Road Tripper', how: 'Spot plates from 10 states', shape: 'interstate', mark: '10', test: (s) => s.states >= 10 },
    { id: 'st25', name: 'Interstate', how: 'Spot plates from 25 states', shape: 'interstate', mark: '25', test: (s) => s.states >= 25 },
    { id: 'st51', name: 'All 50 + DC', how: 'Spot a plate from every state and DC', shape: 'interstate', mark: '51', test: (s) => s.states >= 51 },
    { id: 'coasts', name: 'Sea to Shining Sea', how: 'Spot a West Coast and an East Coast plate', shape: 'rect', mark: '↔', test: (s) => s.west && s.east },
    { id: 'far', name: 'Long Haul', how: 'Spot a plate from Alaska or Hawaii', shape: 'diamond', mark: 'AK HI', test: (s) => s.far },
    { id: 'ne', name: 'Yankee Sweep', how: 'Spot a plate from each of the 6 New England states', shape: 'circle', mark: 'NE', test: (s) => s.neStates >= 6 },
    { id: 'home', name: 'Home Turf', how: 'Spot every Massachusetts plate', shape: 'usroute', mark: 'MA', test: (s) => s.fullStates.includes('MA') },
    { id: 'full3', name: 'Completionist', how: 'Spot every plate in 3 states', shape: 'circle', mark: '3', test: (s) => s.fullStates.length >= 3 },
    { id: 'region', name: 'Regional Champ', how: 'Spot a plate from every state in one region', shape: 'rect', mark: '★', test: (s) => s.fullRegion },
    { id: 'spec10', name: 'Good Cause', how: 'Spot 10 specialty plates', shape: 'diamond', mark: '10', test: (s) => s.specialty >= 10 },
    { id: 'rare5', name: 'Antique Dealer', how: 'Spot 5 rare plates', shape: 'diamond', mark: '5', test: (s) => s.rare >= 5 },
    { id: 'shiny1', name: 'Shiny Hunter', how: 'Find a shiny', shape: 'circle', mark: '★', test: (s) => s.shinies >= 1 },
    { id: 'shiny5', name: 'Chrome Collector', how: 'Find 5 shinies', shape: 'circle', mark: '5★', test: (s) => s.shinies >= 5 },
    { id: 'pp5', name: 'Stamp Collector', how: 'Get 5 Passport stamps', shape: 'rect', mark: '5', test: (s) => s.stamps >= 5 },
    // Secret badges. "how" stays hidden until found; "clue" is all anyone sees before that.
    { id: 'x-owl', secret: true, name: 'Night Owl', clue: 'Some plates only come out after dark.', how: 'Spotted a plate between midnight and 4 AM', cheer: 'Go to bed!', test: (s) => s.night },
    { id: 'x-cat', secret: true, name: 'Black Cat', clue: 'Unlucky for some.', how: 'Spotted a plate on a Friday the 13th', cheer: 'Knock on wood.', test: (s) => s.fri13 },
    { id: 'x-holiday', secret: true, name: 'Holiday Hauler', clue: 'Some days nobody should be working.', how: 'Spotted a plate on Thanksgiving, Christmas or New Year\u2019s Day', cheer: 'Even on a holiday. Respect.', test: (s) => s.holiday },
    { id: 'x-hattrick', secret: true, name: 'Hat Trick', clue: 'Three of the good stuff before bedtime.', how: 'Found 3 shinies in one day', cheer: 'What a day on the road!', test: (s) => s.shinyDay >= 3 },
    { id: 'x-dejavu', secret: true, name: 'D\u00e9j\u00e0 Vu', clue: 'Haven\u2019t I seen you before? And before that?', how: 'Saw the same plate again 5 times in one day', cheer: 'Is that car following you?', test: (s) => s.againDay >= 5 },
    { id: 'x-speed', secret: true, name: 'Speed Trap', clue: 'Slow down, you\u2019re spotting too fast!', how: 'Spotted 10 new plates in 10 minutes on a road trip', cheer: 'License and registration, please.', test: (s) => s.burst >= 10 },
    { id: 'x-oops', secret: true, name: 'Butterfingers', clue: 'Everybody slips up.', how: 'Took back 5 spots with Undo or Oops', cheer: 'Happens to the best of us.', test: (s) => s.oops >= 5 },
    { id: 'x-diplomat', secret: true, name: 'Diplomatic Immunity', clue: 'The plate that isn\u2019t on any list.', how: 'Spotted the secret Diplomat plate', cheer: 'Very official.', test: (s) => s.diplomat },
    { id: 'x-corners', secret: true, name: 'Four Corners', clue: 'Where four states shake hands.', how: 'Spotted Colorado, Utah, Arizona and New Mexico', cheer: 'One foot in each!', test: (s) => s.corners },
    { id: 'x-mteam', secret: true, name: 'The M Team', clue: 'Mmmmm\u2026', how: 'Spotted all 8 states that start with M', cheer: 'Mmm, that\u2019s good spotting.', test: (s) => s.mteam },
  ];
  // Secrets are mixed in among the road badges on the shelf, not kept in their own corner.
  const SHELF = ['first', 'x-owl', 'p25', 'p100', 'x-speed', 'st10', 'st25', 'x-corners', 'st51', 'coasts', 'x-mteam', 'far', 'ne', 'x-holiday', 'home',
    'full3', 'x-dejavu', 'region', 'spec10', 'x-oops', 'rare5', 'shiny1', 'x-hattrick', 'shiny5', 'x-cat', 'pp5', 'x-diplomat'];
  const ORDERED = [...SHELF.map((id) => LIST.find((b) => b.id === id)).filter(Boolean), ...LIST.filter((b) => !SHELF.includes(b.id))];

  const SV = () => (window.Platedex && window.Platedex.save) || {};
  const pad = (n) => String(n).padStart(2, '0');
  const dayOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  // Thanksgiving: the 4th Thursday of November.
  const holiday = (d) => {
    const m = d.getMonth() + 1; const day = d.getDate();
    if ((m === 12 && day === 25) || (m === 1 && day === 1)) return true;
    return m === 11 && d.getDay() === 4 && day >= 22 && day <= 28;
  };

  function stats(collected, plateIndex, catalog) {
    const ids = Object.keys(collected || {}).filter((id) => plateIndex[id]);
    const states = new Set(ids.map((id) => plateIndex[id].state.id));
    const fullStates = catalog.states.filter((st) => st.plates.length && st.plates.every((p) => collected[p.id])).map((st) => st.id);
    const byRegion = {};
    catalog.states.forEach((st) => { (byRegion[st.region] = byRegion[st.region] || []).push(st.id); });
    const of = (r) => ids.filter((id) => plateIndex[id].plate.rarity === r).length;
    return {
      plates: ids.length,
      states: states.size,
      fullStates,
      neStates: [...states].filter((id) => (byRegion['New England'] || []).includes(id)).length,
      fullRegion: Object.values(byRegion).some((list) => list.every((id) => states.has(id))),
      west: WEST_COAST.some((id) => states.has(id)),
      east: EAST_COAST.some((id) => states.has(id)),
      far: states.has('AK') || states.has('HI'),
      specialty: ids.filter((id) => plateIndex[id].plate.specialty).length,
      rare: of('rare'),
      shinies: of('shiny'),
      stamps: window.Passport ? window.Passport.count() : 0,
      ...secretStats(ids, states, collected, plateIndex),
    };
  }

  // Everything the secret badges need, from the plates you have and the spot log (times only, never places).
  function secretStats(ids, states, collected, plateIndex) {
    const sv = SV();
    const log = (Array.isArray(sv.log) ? sv.log : []).filter((e) => e && e.t && plateIndex[e.p] && collected[e.p]);
    const out = { night: false, fri13: false, holiday: false, shinyDay: 0, againDay: 0, burst: 0 };
    const again = {};
    for (const e of log) {
      const d = new Date(e.t);
      if (Number.isNaN(d.getTime())) continue;
      if (d.getHours() < 4) out.night = true;
      if (d.getDay() === 5 && d.getDate() === 13) out.fri13 = true;
      if (holiday(d)) out.holiday = true;
      if (e.k === 'again') { const k = `${e.p}|${dayOf(d)}`; again[k] = (again[k] || 0) + 1; out.againDay = Math.max(out.againDay, again[k]); }
    }
    const shinyDays = {};
    for (const id of ids) {
      if (plateIndex[id].plate.rarity !== 'shiny') continue;
      const d = new Date(collected[id]);
      if (Number.isNaN(d.getTime())) continue;
      const k = dayOf(d); shinyDays[k] = (shinyDays[k] || 0) + 1;
      out.shinyDay = Math.max(out.shinyDay, shinyDays[k]);
    }
    // Speed trap: new plates logged during a road trip, 10 inside any 10-minute window.
    const trips = [...(Array.isArray(sv.trips) ? sv.trips : []), ...(sv.trip ? [{ ...sv.trip, end: new Date().toISOString() }] : [])];
    const inTrip = (t) => trips.some((x) => x && x.start && t >= x.start && t <= (x.end || x.start));
    const news = log.filter((e) => e.k === 'new' && inTrip(e.t)).map((e) => Date.parse(e.t)).sort((a, b) => a - b);
    for (let i = 0, j = 0; j < news.length; j++) {
      while (news[j] - news[i] > 10 * 60 * 1000) i++;
      out.burst = Math.max(out.burst, j - i + 1);
    }
    out.oops = Number(sv.oops) || 0;
    out.diplomat = Boolean(collected['dc-diplomat']);
    out.corners = ['CO', 'UT', 'AZ', 'NM'].every((st) => states.has(st));
    out.mteam = ['ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT'].every((st) => states.has(st));
    return out;
  }

  // Road badges come and go with your plates. Secret ones stay once found (save.secretBadges).
  const earned = (collected, plateIndex, catalog) => {
    const s = stats(collected, plateIndex, catalog);
    const kept = SV().secretBadges || {};
    return LIST.filter((b) => (b.secret && kept[b.id]) || b.test(s)).map((b) => b.id);
  };

  // Record secrets found since last time. Returns the newly found badges (for the big reveal).
  function claimSecrets(collected, plateIndex, catalog) {
    const sv = SV();
    if (!sv.collected) return [];
    const got = new Set(earned(collected, plateIndex, catalog));
    const kept = sv.secretBadges || {};
    const fresh = LIST.filter((b) => b.secret && got.has(b.id) && !kept[b.id]);
    if (!fresh.length) return [];
    sv.secretBadges = { ...kept };
    const now = new Date().toISOString();
    for (const b of fresh) sv.secretBadges[b.id] = now;
    return fresh;
  }

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Secret signs: rough, hand-drawn, each its own shape.
  const F = 'Barlow Condensed, Arial Narrow, sans-serif';
  const ART = {
    'x-owl': `<path d="M5 6 L43 5 L44 43 L4 44 Z" fill="#1B2550" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M30 11 A12 12 0 1 0 36 33 A9.5 9.5 0 1 1 30 11 Z" fill="#F2C230" stroke="#1F2A44" stroke-width="1.4"/>
      <circle cx="12" cy="13" r="1.3" fill="#fff"/><circle cx="17" cy="36" r="1" fill="#fff"/><circle cx="38" cy="38" r="1.2" fill="#fff"/>`,
    'x-cat': `<path d="M7 44 L8 15 L13 4 L20 12 H28 L35 3 L40 15 L41 44 Z" fill="#1A1A1A" stroke="#1F2A44" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="17" cy="21" rx="3.4" ry="4.2" fill="#F2C230"/><ellipse cx="31" cy="21" rx="3.4" ry="4.2" fill="#F2C230"/>
      <path d="M17 18 V24 M31 18 V24" stroke="#1A1A1A" stroke-width="1.6"/>
      <text x="24" y="40" text-anchor="middle" font-family="${F}" font-weight="800" font-size="12" fill="#fff">13</text>`,
    'x-holiday': `<path d="M5 13 L43 12 L44 44 L4 43 Z" fill="#C8202A" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M24 12.5 V43.5 M4.5 27 H43.5" stroke="#F2C230" stroke-width="5"/>
      <path d="M24 12 C16 2 9 8 15 12 Z M24 12 C32 2 39 8 33 12 Z" fill="#F2C230" stroke="#1F2A44" stroke-width="1.6" stroke-linejoin="round"/>`,
    'x-hattrick': `<circle cx="24" cy="24" r="20" fill="#1F4FB8" stroke="#1F2A44" stroke-width="2.4"/>
      <text x="24" y="20" text-anchor="middle" font-size="13" fill="#F2C230">&#9733;</text>
      <text x="14" y="35" text-anchor="middle" font-size="13" fill="#F2C230">&#9733;</text>
      <text x="34" y="35" text-anchor="middle" font-size="13" fill="#F2C230">&#9733;</text>`,
    'x-dejavu': `<path d="M4 9 L44 10 L43 40 L5 39 Z" fill="#2E7D4F" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M33 16 A11 9 0 1 0 36 26" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M30 13 L36 15 L33 20" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="23" y="30" text-anchor="middle" font-family="${F}" font-weight="800" font-size="13" fill="#fff">+5</text>`,
    'x-speed': `<path d="M9 3 L39 4 L40 45 L8 44 Z" fill="#fff" stroke="#1F2A44" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="24" y="13" text-anchor="middle" font-family="${F}" font-weight="800" font-size="7" fill="#1F2A44">SPEED</text>
      <text x="24" y="20" text-anchor="middle" font-family="${F}" font-weight="800" font-size="7" fill="#1F2A44">LIMIT</text>
      <text x="24" y="39" text-anchor="middle" font-family="${F}" font-weight="800" font-size="19" fill="#1F2A44">10</text>
      <path d="M11 42 L37 22" stroke="#C8202A" stroke-width="3" stroke-linecap="round"/>`,
    'x-oops': `<path d="M24 3 L45 24 L24 45 L3 24 Z" fill="#F2C230" stroke="#1F2A44" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="24" y="29" text-anchor="middle" font-family="${F}" font-weight="800" font-size="12" fill="#1F2A44">OOPS</text>`,
    'x-diplomat': `<path d="M3 11 L45 10 L44 38 L4 39 Z" fill="#fff" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M4 11 L44.5 10.5 L44.3 16 L4 16.5 Z" fill="#1F4FB8"/>
      <text x="24" y="35" text-anchor="middle" font-family="${F}" font-weight="800" font-size="20" fill="#C8202A">D</text>`,
    'x-corners': `<path d="M5 5 H24 V24 H5 Z" fill="#C8202A"/><path d="M24 5 H43 V24 H24 Z" fill="#1F4FB8"/><path d="M5 24 H24 V43 H5 Z" fill="#F7A21E"/><path d="M24 24 H43 V43 H24 Z" fill="#2E7D4F"/>
      <path d="M5 5 L43 5.5 L42.5 43 L5.5 42.5 Z" fill="none" stroke="#1F2A44" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="24" cy="24" r="5" fill="#fff" stroke="#1F2A44" stroke-width="2"/>`,
    'x-mteam': `<path d="M4 8 L44 24 L4 40 Z" fill="#7B3FA0" stroke="#1F2A44" stroke-width="2.4" stroke-linejoin="round"/>
      <text x="18" y="30" text-anchor="middle" font-family="${F}" font-weight="800" font-size="17" fill="#fff">M</text>`,
  };
  const MYSTERY = `<path d="M24 4 L44 24 L24 44 L4 24 Z" fill="#2B2F38" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round" stroke-dasharray="3 2.5"/>
      <text x="24" y="31.5" text-anchor="middle" font-family="${F}" font-weight="800" font-size="21" fill="#F2C230">?</text>`;

  // A small road sign. Earned signs are in full color; locked ones are a gray outline.
  function sign(b, on) {
    if (b.secret) return `<svg class="badge-sign" viewBox="0 0 48 48" aria-hidden="true">${on ? ART[b.id] : MYSTERY}</svg>`;
    const ink = on ? '#1F2A44' : '#9AA3B0';
    const txt = (fill, size, y = 31) => `<text x="24" y="${y}" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="${size}" fill="${fill}">${esc(b.mark)}</text>`;
    const size = b.mark.length > 3 ? 10 : b.mark.length > 2 ? 13 : 17;
    let body;
    switch (b.shape) {
      case 'interstate':
        body = `<path d="M6 8 Q24 2 42 8 Q44 30 24 46 Q4 30 6 8 Z" fill="${on ? '#1F4FB8' : '#fff'}" stroke="${ink}" stroke-width="2"/>
          <path d="M6.6 14 H41.4" stroke="${on ? '#C8202A' : ink}" stroke-width="5"/>${txt(on ? '#fff' : ink, size, 34)}`; break;
      case 'usroute':
        body = `<path d="M8 6 H40 Q42 14 38 18 Q44 30 24 46 Q4 30 10 18 Q6 14 8 6 Z" fill="#fff" stroke="${ink}" stroke-width="2.4"/>${txt(ink, size)}`; break;
      case 'circle':
        body = `<circle cx="24" cy="24" r="19" fill="${on ? '#F2C230' : '#fff'}" stroke="${ink}" stroke-width="2.4"/>${txt(ink, size, 30)}`; break;
      case 'diamond':
        body = `<path d="M24 3 L45 24 L24 45 L3 24 Z" fill="${on ? '#F7A21E' : '#fff'}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>${txt(ink, size, 30)}`; break;
      case 'marker':
        body = `<rect x="13" y="4" width="22" height="40" rx="3" fill="${on ? '#2E7D4F' : '#fff'}" stroke="${ink}" stroke-width="2"/><text x="24" y="15" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="7" fill="${on ? '#fff' : ink}">MILE</text>${txt(on ? '#fff' : ink, b.mark.length > 2 ? 11 : 15, 33)}`; break;
      default:
        body = `<rect x="3" y="10" width="42" height="28" rx="4" fill="${on ? '#2E7D4F' : '#fff'}" stroke="${ink}" stroke-width="2.2"/>${txt(on ? '#fff' : ink, size, 30)}`;
    }
    return `<svg class="badge-sign" viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
  }

  // The badge shelf for the home screen (a fold-up section like the regions).
  function shelf(collected, plateIndex, catalog, open) {
    const got = new Set(earned(collected, plateIndex, catalog));
    return `
      <details class="region badges" data-region="Badges"${open ? ' open' : ''}>
        <summary class="section-title"><span>Badges</span><span class="region-count">${got.size}/${LIST.length}</span></summary>
        <div class="badge-grid">
          ${ORDERED.map((b) => {
            const on = got.has(b.id);
            if (b.secret && !on) return `
            <div class="badge secret">
              ${sign(b, false)}
              <span class="b-name">???</span>
              <span class="b-how">${esc(b.clue)}</span>
            </div>`;
            return `
            <div class="badge${on ? ' on' : ''}${b.secret ? ' secret' : ''}">
              ${sign(b, on)}
              <span class="b-name">${esc(b.name)}</span>
              <span class="b-how">${esc(b.how)}</span>
            </div>`;
          }).join('')}
        </div>
      </details>`;
  }

  const nameOf = (id) => (LIST.find((b) => b.id === id) || {}).name || id;

  // The big reveal when you find a secret (one sheet even if you found a few at once).
  function revealHtml(list) {
    const one = list.length === 1;
    return `
      <div class="rays" aria-hidden="true"></div>
      <div class="kicker">? SECRET BADGE${one ? '' : 'S'} ?</div>
      <div class="secret-signs">${list.map((b) => `<svg viewBox="0 0 48 48" aria-hidden="true">${ART[b.id]}</svg>`).join('')}</div>
      <h2>${list.map((b) => esc(b.name)).join(' + ')}</h2>
      ${list.map((b) => `<p>${esc(b.how)}. ${esc(b.cheer)}</p>`).join('')}
      <button class="btn">Nice</button>`;
  }

  const secretCount = () => LIST.filter((b) => b.secret).length;

  return { LIST, earned, shelf, sign, nameOf, claimSecrets, revealHtml, secretCount };
})();
