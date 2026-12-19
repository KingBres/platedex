/* Platedex crew seasons: a fairer leaderboard.
   - Plates score by rarity (common 1, uncommon 3, rare 8, shiny 20), once per plate per season.
   - Only your 5 best-scoring plates each day count, so one huge day can't run away with it.
   - Each Mon-Sun week is its own race: 1st/2nd/3rd in your crew earn 5/3/1 season points.
   - 8 weeks make a season. Most season points wins (most shinies breaks a tie): trophy + Champ cap.
   - Only the race resets. Plates, shinies, levels, badges and gear are never touched.
   Scores are worked out on each phone from its spot log (plate + time, never location), so undoing
   a spot takes its points back. Each player's weekly totals ride along on their profile. */
(() => {
  'use strict';

  const P = () => window.Platedex;
  const esc = (s) => P().esc(s);
  const EPOCH = new Date(2026, 11, 21); // Season 1 starts Monday Dec 21, 2026
  const WEEKS = 8;
  const DAY = 864e5;
  const PTS = { common: 1, uncommon: 3, rare: 8, shiny: 20 };
  const PAY = [5, 3, 1];
  const DAILY = 5;
  const CHAMPS_KEY = 'platedex.champs';
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  // Whole weeks since Season 1 began (rounded so daylight saving can't shift a day).
  const weekIndex = (d) => Math.floor(Math.round((midnight(d) - EPOCH) / DAY) / 7);
  function seasonOf(d = new Date()) {
    const w = weekIndex(d);
    return w < 0 ? null : { n: Math.floor(w / WEEKS) + 1, week: (w % WEEKS) + 1 };
  }
  function seasonStart(n) { const x = new Date(EPOCH); x.setDate(x.getDate() + (n - 1) * WEEKS * 7); return x; }
  function seasonEnd(n) { const x = seasonStart(n + 1); x.setDate(x.getDate() - 1); return x; } // last Sunday
  // New England road seasons, named for the month a season starts in.
  // One name per month, so two seasons in a row never share a name.
  const NAMES = ['Snow Day', 'Frost Heave', 'Mud', 'Pothole', 'Black Fly', 'Road Trip', 'Beach Traffic', 'Construction', 'Back to School', 'Leaf Peeper', 'Black Ice', 'Snowplow'];
  const seasonName = (n) => `${NAMES[seasonStart(n).getMonth()]} Season`;
  const short = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  // My weekly scores for season n, from the spot log: { "1": { p: points, c: plates, s: shinies }, ... }
  function myWeeks(n) {
    const { save, plateIndex } = P();
    const from = seasonStart(n), to = seasonStart(n + 1);
    const firsts = {};
    for (const e of save.log || []) {
      const t = new Date(e.t);
      if (!(t >= from && t < to) || !save.collected[e.p] || !plateIndex[e.p]) continue;
      if (!firsts[e.p] || t < firsts[e.p]) firsts[e.p] = t;
    }
    const days = {};
    for (const [id, t] of Object.entries(firsts)) {
      const r = plateIndex[id].plate.rarity;
      (days[dayKey(t)] = days[dayKey(t)] || []).push({ v: PTS[r] || 1, shiny: r === 'shiny', wk: (weekIndex(t) % WEEKS) + 1 });
    }
    const w = {};
    for (const list of Object.values(days)) {
      list.sort((a, b) => b.v - a.v);
      list.slice(0, DAILY).forEach((x) => {
        const o = (w[x.wk] = w[x.wk] || { p: 0, c: 0, s: 0 });
        o.p += x.v; o.c += 1; if (x.shiny) o.s += 1;
      });
    }
    return w;
  }

  const champs = () => { try { return JSON.parse(localStorage.getItem(CHAMPS_KEY)) || []; } catch (_) { return []; } };
  function addChamps(list) {
    const all = [...new Set([...champs(), ...(list || []).map(Number).filter(Boolean)])].sort((a, b) => a - b);
    localStorage.setItem(CHAMPS_KEY, JSON.stringify(all));
    return all;
  }

  // What goes on my profile: this season and last season, plus seasons I've won.
  function payload(prev) {
    const s = seasonOf();
    const out = { champs: addChamps(prev && prev.champs) };
    if (!s) return out;
    out[s.n] = myWeeks(s.n);
    if (s.n > 1) out[s.n - 1] = myWeeks(s.n - 1);
    return out;
  }

  // Standings for season n among the people on my board. weeksDone = how many weeks are final.
  function standings(profiles, n, weeksDone, meId, mine) {
    const weekOf = (p, wk) => ((p.id === meId ? mine : ((p.season || {})[n])) || {})[wk] || null;
    const rows = profiles.map((p) => ({ id: p.id, total: 0, places: [], plates: 0, shinies: 0 }));
    for (let wk = 1; wk <= WEEKS; wk++) {
      const scores = profiles.map((p) => weekOf(p, wk));
      rows.forEach((r, i) => { const x = scores[i]; if (x) { r.plates += x.c || 0; r.shinies += x.s || 0; } });
      if (wk > weeksDone) continue;
      rows.forEach((r, i) => {
        const pts = scores[i] ? scores[i].p || 0 : 0;
        const place = pts > 0 ? 1 + scores.filter((x) => x && x.p > pts).length : 0;
        r.places.push(place);
        if (place >= 1 && place <= 3) r.total += PAY[place - 1];
      });
    }
    return Object.fromEntries(rows.map((r) => [r.id, r]));
  }

  function champOf(profiles, n, meId) {
    const st = standings(profiles, n, WEEKS, meId, meId ? myWeeks(n) : null);
    const list = profiles.map((p) => ({ p, s: st[p.id] })).filter((x) => x.s.total > 0)
      .sort((a, b) => b.s.total - a.s.total || b.s.shinies - a.s.shinies || b.s.plates - a.s.plates);
    return { list, st };
  }

  // Season 1 logo: a plow truck bursting out of a road-badge. Drawn rough on purpose.
  let logoN = 0;
  function plowLogo(size, n) {
    const INK = '#1F2A44', S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const id = `pl${++logoN}`;
    const flake = (x, y, r) => `<g transform="translate(${x} ${y})" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M0 ${-r}V${r}M${-r * .87} ${-r / 2}L${r * .87} ${r / 2}M${-r * .87} ${r / 2}L${r * .87} ${-r / 2}"/></g>`;
    return `<svg class="season-logo" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="Snowplow Season ${n} logo">
    <defs><clipPath id="${id}c"><circle cx="100" cy="100" r="63"/></clipPath>
      <path id="${id}t" d="M28 100 A72 72 0 0 1 172 100"/><path id="${id}b" d="M27 100 A73 73 0 0 0 173 100"/></defs>
    <circle cx="100" cy="100" r="96" fill="${INK}"/>
    <circle cx="100" cy="100" r="91" fill="none" stroke="#F2C230" stroke-width="1.8" stroke-dasharray="7 5"/>
    <text font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="19" letter-spacing="2.4" fill="#F4F4F0" text-anchor="middle"><textPath href="#${id}t" startOffset="50%">SNOWPLOW SEASON</textPath></text>
    <text font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="14.5" letter-spacing="3" fill="#F2C230" text-anchor="middle" dominant-baseline="hanging"><textPath href="#${id}b" startOffset="50%">&#9733; SEASON ${n} &#9733;</textPath></text>
    <circle cx="100" cy="100" r="64" fill="#BFD6EA" stroke="#F4F4F0" stroke-width="3"/>
    <g clip-path="url(#${id}c)">
      <path d="M30 70 Q60 58 92 66 T160 60 L175 30 L25 30Z" fill="#D8E6F3"/>
      <path d="M28 104 L52 86 L70 100 L94 78 L118 98 L140 84 L172 106 L172 120 L28 120Z" fill="#8FA9C4" ${S} stroke-width="2.4"/>
      <path d="M86 86 L94 78 L101 86 L96 84 L92 88Z M134 88 L140 84 L146 89 L141 88Z" fill="#fff"/>
      <path d="M26 128 Q46 121 66 127 Q92 133 112 126 Q140 119 176 128 L176 176 L26 176Z" fill="#fff" ${S} stroke-width="2.4"/>
      <path d="M40 152 Q70 146 100 150 Q130 154 162 148" fill="none" stroke="#C9D7E6" stroke-width="3" stroke-dasharray="10 8"/>
      ${flake(58, 58, 4)}${flake(146, 50, 3.4)}${flake(122, 68, 2.6)}${flake(70, 76, 2.4)}
    </g>
    <!-- truck -->
    <g>
      <rect x="114" y="97" width="44" height="30" rx="2" fill="#F2C230" ${S} transform="rotate(-1 136 112)"/>
      <path d="M118 104 H154 M118 112 H154 M118 120 H154" stroke="${INK}" stroke-width="1.6" opacity=".45"/>
      <path d="M78 127 L80 99 Q81 92 88 92 L106 92 Q113 92 114 99 L116 127 Z" fill="#C8312B" ${S}/>
      <path d="M85 108 L86 98 Q86 96 89 96 L103 96 Q106 96 107 99 L109 108 Z" fill="#DCEBF7" ${S} stroke-width="2.2"/>
      <path d="M89 104 L96 97" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="72" y="116" width="10" height="10" rx="1.5" fill="#7C8796" ${S} stroke-width="2.2"/>
      <rect x="93" y="84" width="12" height="7" rx="2" fill="#F2C230" ${S} stroke-width="2.2"/>
      <path d="M90 80 L86 76 M99 79 V74 M108 80 L112 76" stroke="#F2C230" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M46 99 Q56 104 58 116 Q58 127 52 134 L66 131 L70 124 L70 106 L62 101 Z" fill="#F2C230" ${S}/>
      <path d="M70 112 L80 114 M70 120 L78 121" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <rect x="57" y="111" width="12" height="7" rx="1" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
      <text x="63" y="116.6" font-family="Overpass Mono, monospace" font-weight="700" font-size="5.6" fill="${INK}" text-anchor="middle">S${n}</text>
      <circle cx="94" cy="130" r="10" fill="${INK}"/><circle cx="94" cy="130" r="4" fill="#A9ADB3"/>
      <circle cx="144" cy="130" r="10" fill="${INK}"/><circle cx="144" cy="130" r="4" fill="#A9ADB3"/>
      <circle cx="44" cy="96" r="6" fill="#fff" ${S} stroke-width="2.2"/><circle cx="37" cy="104" r="4.4" fill="#fff" ${S} stroke-width="2"/><circle cx="50" cy="88" r="4" fill="#fff" ${S} stroke-width="2"/>
      <circle cx="30" cy="110" r="3.4" fill="#fff" ${S} stroke-width="2"/><circle cx="38" cy="78" r="2.6" fill="#fff" ${S} stroke-width="1.8"/><circle cx="27" cy="96" r="2.2" fill="#fff" ${S} stroke-width="1.6"/>
    </g>
  </svg>`;
  }
  const logo = (n, size) => (n === 1 ? plowLogo(size, n) : '');

  const trophySvg = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 14 L70 13 L68 44 Q66 60 50 62 Q33 60 31 45 Z" fill="#F2C230" stroke="#1F2A44" stroke-width="3.5" stroke-linejoin="round"/><path d="M31 22 Q14 21 17 35 Q20 46 33 47" fill="none" stroke="#1F2A44" stroke-width="3.5"/><path d="M69 21 Q86 22 83 35 Q80 47 67 47" fill="none" stroke="#1F2A44" stroke-width="3.5"/><path d="M45 62 L44 74 L56 75 L55 62" fill="#F2C230" stroke="#1F2A44" stroke-width="3.5" stroke-linejoin="round"/><path d="M33 75 L67 74 L69 87 L31 88 Z" fill="#C8312B" stroke="#1F2A44" stroke-width="3.5" stroke-linejoin="round"/><path d="M40 21 Q41 38 47 50" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><text x="50" y="44" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="20" fill="#1F2A44">1</text></svg>`;

  // Everything the Crew screen needs. profiles: the board's profiles; me: my id.
  function view(profiles, me) {
    const s = seasonOf();
    const hint = P().hint ? P().hint('season') : '';
    if (!s) {
      const start = seasonStart(1);
      return {
        active: false,
        card: `<div class="card ss-card">${hint}<div class="ss-head">${logo(1, 76)}<div><span class="ss-kicker">Coming up</span><h2 class="ss-name">Season 1 starts ${esc(start.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }))}</h2></div></div><p class="lvl-hint" style="margin-top:8px">A fairer leaderboard: rarer plates score more, every week is a fresh race, and 8 weeks crowns a champ. Your plates never reset.</p></div>`,
        rows: {}, week: '', champ: '',
      };
    }
    const mine = myWeeks(s.n);
    const st = standings(profiles, s.n, s.week - 1, me, mine);
    const left = WEEKS - s.week;
    const pastChamps = profiles.flatMap((p) => ((p.id === me ? champs() : ((p.season || {}).champs || [])).map((n) => ({ n: Number(n), name: p.name })))).sort((a, b) => b.n - a.n);
    const card = `
      <div class="card ss-card">${hint}
        <div class="ss-head">${logo(s.n, 76)}<div>
        <span class="ss-kicker">Season ${s.n} &middot; week ${s.week} of ${WEEKS}</span>
        <h2 class="ss-name">${esc(seasonName(s.n))}</h2>
        <div class="ss-dates">${esc(short(seasonStart(s.n)))} &ndash; ${esc(short(seasonEnd(s.n)))} &middot; ${left === 0 ? 'Last week!' : `${left} week${left === 1 ? '' : 's'} left`}</div></div></div>
        <div class="ss-weeks" aria-hidden="true">${Array.from({ length: WEEKS }, (_, i) => `<i class="${i + 1 < s.week ? 'done' : (i + 1 === s.week ? 'now' : '')}"></i>`).join('')}</div>
        <div class="ss-meta">Winner gets the trophy + Champ cap</div>
        ${pastChamps.length ? `<div class="ss-champs">${pastChamps.slice(0, 4).map((c) => `<span>${trophySvg(20)}S${c.n} ${esc(c.name)}</span>`).join('')}</div>` : ''}
      </div>`;

    // This week, live.
    const wk = profiles.map((p) => ({ p, x: (p.id === me ? mine : ((p.season || {})[s.n] || {}))[s.week] || { p: 0, c: 0, s: 0 } }))
      .sort((a, b) => b.x.p - a.x.p || b.x.s - a.x.s || a.p.name.localeCompare(b.p.name));
    const placeOf = (pts) => (pts > 0 ? 1 + wk.filter((y) => y.x.p > pts).length : 0);
    const myPts = (wk.find((y) => y.p.id === me) || { x: { p: 0 } }).x.p;
    const topPts = wk.length ? wk[0].x.p : 0;
    const gap = topPts - myPts;
    const tip = wk.length < 2 ? '' : (myPts && myPts === topPts ? 'You&rsquo;re in front. Hold it till Sunday.'
      : (gap > 0 ? `You&rsquo;re ${gap} behind 1st.${gap < 8 ? ' One rare plate (8) takes it.' : (gap < 20 ? ' One shiny (20) takes it.' : '')}` : ''));
    const week = `
      <h2 class="section-title">This week</h2>
      <p class="lvl-hint" style="margin:-4px 0 10px">Rarity points for plates new this season. Ends Sunday at midnight.</p>
      <ul class="wk">${wk.map((y) => {
        const pl = placeOf(y.x.p);
        return `<li class="${y.p.id === me ? 'me' : ''}"><span class="medal m${pl >= 1 && pl <= 3 ? pl : 0}">${pl || '&ndash;'}</span><span class="wk-who"><b>${esc(y.p.name)}${y.p.id === me ? ' (you)' : ''}</b><small>${y.x.c} plate${y.x.c === 1 ? '' : 's'}${y.x.s ? ` &middot; ${y.x.s} shiny!` : ''}</small></span><span class="pts">${y.x.p}<small>pts</small></span><span class="earn${pl >= 1 && pl <= 3 ? '' : ' zero'}">${pl >= 1 && pl <= 3 ? `+${PAY[pl - 1]}` : '&ndash;'}</span></li>`;
      }).join('')}</ul>
      ${tip ? `<p class="lvl-hint" style="margin-top:10px">${tip}</p>` : ''}`;

    // Last season's champ, shown during the first week of the next one.
    let champ = '';
    if (s.n > 1 && s.week === 1) {
      const { list } = champOf(profiles, s.n - 1, me);
      if (list.length) {
        const w = list[0].p;
        if (w.id === me && list.length > 1 && !champs().includes(s.n - 1)) { addChamps([s.n - 1]); if (window.Crew && window.Crew.onSeason) window.Crew.onSeason(); }
        champ = `
          <div class="champ"><div class="rays"></div>
            <div class="kick">${esc(seasonName(s.n - 1))} is over</div>
            ${trophySvg(72)}
            <h2>${w.id === me ? 'You win!' : `${esc(w.name)} wins!`}</h2>
            <div class="champ-av">${window.Avatar.render(Object.assign({}, w.avatar || {}, { hat: 'champcap' }), { size: 84, title: w.name })}</div>
            <p>${list[0].s.places.filter((x) => x === 1).length} weekly win${list[0].s.places.filter((x) => x === 1).length === 1 ? '' : 's'} &middot; ${list[0].s.total} season points. ${w.id === me ? 'The trophy and Champ cap are yours. Wear it from Edit look.' : 'Everyone starts at zero again.'}</p>
            <ol class="final">${list.slice(0, 5).map((x, i) => `<li${x.p.id === me ? ' class="me"' : ''}><span>${i + 1}</span><b>${esc(x.p.name)}</b><em>${x.s.total}</em></li>`).join('')}</ol>
          </div>`;
      }
    }

    const rows = {};
    for (const p of profiles) {
      const r = st[p.id];
      const wins = r.places.map((pl, i) => `<i class="${['x', 'g', 's', 'b'][pl] || 'x'}">W${i + 1}${pl >= 1 && pl <= 3 ? ` ${['1st', '2nd', '3rd'][pl - 1]}` : ''}</i>`).join('');
      const live = (p.id === me ? mine : ((p.season || {})[s.n] || {}))[s.week];
      rows[p.id] = { pts: r.total, plates: r.plates, shinies: r.shinies, live: live ? live.p : 0, wins: wins ? `<span class="wins">${wins}</span>` : '' };
    }
    return { active: true, card, rows, week, champ };
  }

  window.Race = { logo, WEEKS, seasonOf, seasonStart, seasonName, myWeeks, payload, view, champs, addChamps, isChamp: () => champs().length > 0, PTS, PAY };
})();
