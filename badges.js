/* Platedex badges: road-sign shaped achievements, worked out from the plates you've spotted.
   Nothing is stored: badges are recomputed from your checklist every time, so adding badges
   (or states) later never needs a database change. */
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
    { id: 'ne', name: 'Yankee Sweep', how: 'Spot a plate from all 6 New England states', shape: 'circle', mark: 'NE', test: (s) => s.neStates >= 6 },
    { id: 'home', name: 'Home Turf', how: 'Spot every Massachusetts plate', shape: 'usroute', mark: 'MA', test: (s) => s.fullStates.includes('MA') },
    { id: 'full3', name: 'Completionist', how: 'Spot every plate in 3 states', shape: 'circle', mark: '3', test: (s) => s.fullStates.length >= 3 },
    { id: 'region', name: 'Regional Champ', how: 'Spot a plate from every state in one region', shape: 'rect', mark: '★', test: (s) => s.fullRegion },
    { id: 'spec10', name: 'Good Cause', how: 'Spot 10 specialty plates', shape: 'diamond', mark: '10', test: (s) => s.specialty >= 10 },
    { id: 'rare5', name: 'Antique Dealer', how: 'Spot 5 rare plates', shape: 'diamond', mark: '5', test: (s) => s.rare >= 5 },
    { id: 'shiny1', name: 'Shiny Hunter', how: 'Find a shiny', shape: 'circle', mark: '★', test: (s) => s.shinies >= 1 },
    { id: 'shiny5', name: 'Chrome Collector', how: 'Find 5 shinies', shape: 'circle', mark: '5★', test: (s) => s.shinies >= 5 },
    { id: 'pp5', name: 'Stamp Collector', how: 'Get 5 Passport stamps', shape: 'rect', mark: '5', test: (s) => s.stamps >= 5 },
  ];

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
    };
  }

  const earned = (collected, plateIndex, catalog) => {
    const s = stats(collected, plateIndex, catalog);
    return LIST.filter((b) => b.test(s)).map((b) => b.id);
  };

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // A small road sign. Earned signs are in full color; locked ones are a gray outline.
  function sign(b, on) {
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
          ${LIST.map((b) => `
            <div class="badge${got.has(b.id) ? ' on' : ''}">
              ${sign(b, got.has(b.id))}
              <span class="b-name">${esc(b.name)}</span>
              <span class="b-how">${esc(b.how)}</span>
            </div>`).join('')}
        </div>
      </details>`;
  }

  const nameOf = (id) => (LIST.find((b) => b.id === id) || {}).name || id;

  return { LIST, earned, shelf, sign, nameOf };
})();
