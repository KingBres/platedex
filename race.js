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

  const trophySvg = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><path d="M30 14 L70 13 L68 44 Q66 60 50 62 Q33 60 31 45 Z" fill="#F2C230" stroke="#1F2A44" stroke-width="3.5" stroke-linejoin="round"/><path d="M31 22 Q14 21 17 35 Q20 46 33 47" fill="none" stroke="#1F2A44" stroke-width="3.5"/><path d="M69 21 Q86 22 83 35 Q80 47 67 47" fill="none" stroke="#1F2A44" stroke-width="3.5"/><path d="M45 62 L44 74 L56 75 L55 62" fill="#F2C230" stroke="#1F2A44" stroke-width="3.5" stroke-linejoin="round"/><path d="M33 75 L67 74 L69 87 L31 88 Z" fill="#C8312B" stroke="#1F2A44" stroke-width="3.5" stroke-linejoin="round"/><path d="M40 21 Q41 38 47 50" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><text x="50" y="44" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="20" fill="#1F2A44">1</text></svg>`;

  // Everything the Crew screen needs. profiles: the board's profiles; me: my id.
  function view(profiles, me) {
    const s = seasonOf();
    const hint = P().hint ? P().hint('season') : '';
    if (!s) {
      const start = seasonStart(1);
      return {
        active: false,
        card: `<div class="card ss-card">${hint}<span class="ss-kicker">Coming up</span><h2 class="ss-name">Season 1 starts ${esc(start.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }))}</h2><p class="lvl-hint" style="margin-top:6px">A fairer leaderboard: rarer plates score more, every week is a fresh race, and 8 weeks crowns a champ. Your plates never reset.</p></div>`,
        rows: {}, week: '', champ: '',
      };
    }
    const mine = myWeeks(s.n);
    const st = standings(profiles, s.n, s.week - 1, me, mine);
    const left = WEEKS - s.week;
    const pastChamps = profiles.flatMap((p) => ((p.id === me ? champs() : ((p.season || {}).champs || [])).map((n) => ({ n: Number(n), name: p.name })))).sort((a, b) => b.n - a.n);
    const card = `
      <div class="card ss-card">${hint}
        <span class="ss-kicker">Season ${s.n} &middot; week ${s.week} of ${WEEKS}</span>
        <h2 class="ss-name">${esc(seasonName(s.n))}</h2>
        <div class="ss-dates">${esc(short(seasonStart(s.n)))} &ndash; ${esc(short(seasonEnd(s.n)))} &middot; ${left === 0 ? 'Last week!' : `${left} week${left === 1 ? '' : 's'} left`}</div>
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

  window.Race = { seasonOf, seasonStart, seasonName, myWeeks, payload, view, champs, addChamps, isChamp: () => champs().length > 0, PTS, PAY };
})();
