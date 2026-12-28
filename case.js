/* Platedex display case: 3 things you're proud of, shown under your name on the Crew tab.
   Pick them on the Profile tab from badges you've earned (secret ones too) and season trophies.
   A new trophy jumps into slot 1 by itself. Empty slots fill with your rarest badges.
   Your picks stay on the phone (and in your backup); the 3 that show ride along on your profile. */
window.Showcase = (() => {
  'use strict';

  const P = () => window.Platedex;
  const esc = (s) => P().esc(s);
  const PICK_KEY = 'platedex.case';
  const SEEN_KEY = 'platedex.caseTrophies';
  const read = (k) => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (_) { return []; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const badgeOf = (id) => (window.Badges ? window.Badges.LIST.find((b) => b.id === id) : null);
  const trophyLabel = (n) => (n === 0 ? 'PRE' : `S${n}`);
  function trophySvg(n) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 14 L70 13 L68 44 Q66 60 50 62 Q33 60 31 45 Z" fill="#F2C230" stroke="#1F2A44" stroke-width="5" stroke-linejoin="round"/><path d="M31 22 Q14 21 17 35 Q20 46 33 47" fill="none" stroke="#1F2A44" stroke-width="5"/><path d="M69 21 Q86 22 83 35 Q80 47 67 47" fill="none" stroke="#1F2A44" stroke-width="5"/><path d="M45 62 L44 74 L56 75 L55 62" fill="#F2C230" stroke="#1F2A44" stroke-width="5" stroke-linejoin="round"/><path d="M40 21 Q41 36 46 46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M28 74 L72 73 L74 92 L26 93 Z" fill="#C8312B" stroke="#1F2A44" stroke-width="5" stroke-linejoin="round"/><text x="50" y="88.5" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="17" fill="#fff">${trophyLabel(n)}</text></svg>`;
  }

  // Ids look like "b:shiny1" (badge) or "t:0" (season trophy, 0 = Preseason).
  function info(id) {
    const [kind, key] = String(id).split(':');
    if (kind === 't' && /^\d+$/.test(key)) {
      const n = Number(key);
      const season = window.Race ? window.Race.seasonName(n) : (n === 0 ? 'Preseason' : `Season ${n}`);
      return { icon: trophySvg(n), name: `${n === 0 ? 'Preseason' : `Season ${n}`} champ`, how: `Won the ${season} in their crew.`, trophy: true };
    }
    const b = kind === 'b' ? badgeOf(key) : null;
    if (!b) return null;
    return { icon: window.Badges.sign(b, true), name: b.name, how: b.how || b.clue || '' };
  }

  // Everything I could show, best first: trophies (newest first), secret badges, then the hardest road badges.
  function owned() {
    const { save, plateIndex, catalog } = P();
    const trophies = (window.Race ? window.Race.champs() : []).slice().sort((a, b) => b - a).map((n) => `t:${n}`);
    const got = window.Badges && catalog ? window.Badges.earned(save.collected, plateIndex, catalog) : [];
    const order = window.Badges ? window.Badges.LIST.map((b) => b.id) : [];
    const secret = got.filter((id) => id.startsWith('x-'));
    const road = got.filter((id) => !id.startsWith('x-')).sort((a, b) => order.indexOf(b) - order.indexOf(a));
    return [...trophies, ...secret.map((id) => `b:${id}`), ...road.map((id) => `b:${id}`)];
  }

  // The 3 that show. New trophies go to the front once, then you can move them out.
  function effective() {
    const have = owned();
    let picks = read(PICK_KEY).filter((id) => have.includes(id));
    const seen = read(SEEN_KEY);
    const fresh = have.filter((id) => id.startsWith('t:') && !seen.includes(id));
    if (fresh.length) {
      picks = [...fresh, ...picks.filter((id) => !fresh.includes(id))].slice(0, 3);
      write(SEEN_KEY, [...seen, ...fresh]);
      if (read(PICK_KEY).length) write(PICK_KEY, picks);
    }
    const out = picks.slice(0, 3);
    for (const id of have) { if (out.length >= 3) break; if (!out.includes(id)) out.push(id); }
    return out;
  }

  // Tapping something puts it in slot 1; the rest shift over and the last one comes off the shelf.
  function toggle(id) {
    write(PICK_KEY, [id, ...effective().filter((x) => x !== id)].slice(0, 3));
  }

  // Under a name on the Crew tab.
  function rowHtml(list) {
    const items = (Array.isArray(list) ? list : []).map((id) => [id, info(id)]).filter((x) => x[1]).slice(0, 3);
    if (!items.length) return '';
    return `<span class="dc">${items.map(([id, x]) => `<button type="button" class="dc-slot${x.trophy ? ' gold' : ''}" data-case="${esc(id)}" aria-label="${esc(x.name)}">${x.icon}</button>`).join('')}</span>`;
  }

  let pickerOpen = false; // stays open while you're picking
  // The Profile tab: the case itself and everything you could put in it.
  function cardHtml(name) {
    const show = effective();
    const all = owned();
    const slots = [0, 1, 2].map((i) => {
      const x = show[i] ? info(show[i]) : null;
      return x ? `<div class="dc-it"><div class="dc-ic">${x.icon}</div><b>${esc(x.name)}</b></div>` : '<div class="dc-it empty"><div class="dc-ic"></div><b>Empty</b></div>';
    }).join('');
    return `<div class="card dc-card">
      <div class="dc-case"><div class="dc-shelf">${slots}</div><div class="dc-lbl">${esc(name)}&rsquo;s display case</div></div>
      ${all.length ? `<details class="dc-change"${pickerOpen ? ' open' : ''}><summary>Change what&rsquo;s in it</summary><p class="lvl-hint" style="margin-top:8px">Tap one to put it in slot 1. Friends see these 3 under your name on the Crew tab.</p>
      <div class="dc-pick">${all.map((id) => { const x = info(id); const k = show.indexOf(id); return x ? `<button type="button" class="${k >= 0 ? 'on' : ''}" ${k >= 0 ? `data-n="${k + 1}"` : ''} data-case-pick="${esc(id)}" aria-pressed="${k >= 0}" aria-label="${esc(x.name)}">${x.icon}</button>` : ''; }).join('')}</div></details>`
        : '<p class="lvl-hint" style="margin-top:12px">Earn badges and season trophies to fill your case.</p>'}
    </div>`;
  }

  document.addEventListener('click', (e) => {
    const slot = e.target.closest('[data-case]');
    if (slot) { const x = info(slot.dataset.case); if (x) P().toastMsg(`${x.name}${x.how ? `: ${x.how}` : ''}`); return; }
    const pick = e.target.closest('[data-case-pick]');
    if (pick) {
      pickerOpen = true;
      toggle(pick.dataset.casePick);
      if (window.Crew && window.Crew.onSeason) window.Crew.onSeason();
      P().route();
    }
  });

  return { owned, effective, rowHtml, cardHtml, info, PICK_KEY };
})();
