/* Platedex avatars: flat "license photo" portraits in the Road Atlas style.
   An avatar is a small object like { skin: 2, head: 'round', hair: 'part', ... }.
   Some gear is locked until you hit plate milestones (honor system, like the rest). */
(() => {
  'use strict';

  const INK = '#1F2A44';
  const SKIN = ['#F6D7BE', '#EBC09B', '#D49A6A', '#B07A4F', '#8A5734', '#5E3A22'];
  const HAIR_COLORS = { black: '#1E1A1A', brown: '#5B3A22', blonde: '#E2B754', red: '#B4462A', gray: '#A9ADB3', blue: '#3D6FD1' };
  const SHIRT_COLORS = { red: '#C8312B', navy: '#1F2A44', yellow: '#F2C230', green: '#2E7D4F', sky: '#6FA8DC', white: '#F4F4F0' };

  // Each option: [value, label, unlockId?]
  const OPTIONS = {
    head: [['round', 'Round'], ['oval', 'Oval'], ['square', 'Square'], ['long', 'Long']],
    hair: [['bald', 'Bald'], ['buzz', 'Buzz'], ['part', 'Side part'], ['curly', 'Curly'], ['long', 'Long'], ['bun', 'Bun']],
    glasses: [['none', 'None'], ['round', 'Round'], ['square', 'Square'], ['aviators', 'Aviators', 'p10'], ['gold', 'Gold shades', 's3'], ['goggles', 'Snow goggles', 'w7'], ['ny27', '2027 glasses', 'ny27']],
    facial: [['none', 'None'], ['stubble', 'Stubble'], ['mustache', 'Mustache'], ['goatee', 'Goatee'], ['beard', 'Full beard']],
    shirt: [['tee', 'Tee'], ['polo', 'Polo'], ['hoodie', 'Hoodie'], ['flannel', 'Flannel', 'ne'], ['varsity', 'Varsity jacket', 'p20'],
      ['platetee', 'Plate tee', 'p35'], ['racing', 'Racing jacket', 'p50'], ['shiny', 'Shiny bomber', 's1'], ['seasonjacket', 'Season champ jacket', 'award'], ['sweater', 'Ugly sweater', 'w12'], ['roadjacket', 'Road warrior jacket', 'pp10'], ['findertee', 'Finder tee', 'finder']],
    hat: [['none', 'None'], ['beanie', 'Beanie'], ['trucker', 'Road trip cap', 'p5'], ['bucket', 'Bucket hat', 'state'], ['crown', 'Crown', 'award'], ['clubcap', 'Club cap', 'award'], ['champcap', 'Champ cap', 'champ'], ['earmuffs', 'Earmuffs', 'w3']],
  };

  // Milestones. `test` gets stats: { plates, shinies, neStates, fullState, founder }
  const UNLOCKS = {
    p5: { label: 'Spot 5 plates', test: (s) => s.plates >= 5 },
    p10: { label: 'Spot 10 plates', test: (s) => s.plates >= 10 },
    p20: { label: 'Spot 20 plates', test: (s) => s.plates >= 20 },
    p35: { label: 'Spot 35 plates', test: (s) => s.plates >= 35 },
    p50: { label: 'Spot 50 plates', test: (s) => s.plates >= 50 },
    s1: { label: 'Find a shiny', test: (s) => s.shinies >= 1 },
    s3: { label: 'Find 3 shinies', test: (s) => s.shinies >= 3 },
    ne: { label: 'Spot a plate from each of the 6 New England states', test: (s) => s.neStates >= 6 },
    state: { label: 'Spot every plate in one state', test: (s) => s.fullState },
    w3: { label: 'Catch 3 snowflakes in the Snow Day Rally', test: (s) => s.flakes >= 3 },
    w7: { label: 'Catch 7 snowflakes in the Snow Day Rally', test: (s) => s.flakes >= 7 },
    w12: { label: 'Catch 12 snowflakes in the Snow Day Rally', test: (s) => s.flakes >= 12 },
    pp10: { label: 'Get 10 Passport stamps', test: (s) => s.stamps >= 10 },
    finder: { label: 'Suggest a plate that gets added to the game', test: (s) => s.finder },
    ny27: { label: 'New Year\u2019s gift: open Platedex before 2027', test: (s) => s.ny27 },
    champ: { label: 'Win a crew season', test: (s) => s.champ },
    award: { label: 'Awarded by King Bres', test: () => false },
  };

  function stats(collected, plateIndex, catalog, founder) {
    const ids = Object.keys(collected || {}).filter((id) => plateIndex[id]);
    const ne = new Set(ids.map((id) => plateIndex[id].state).filter((st) => st.region === 'New England').map((st) => st.id));
    const fullState = (catalog ? catalog.states : []).some((st) => st.plates.length && st.plates.every((p) => collected[p.id]));
    return {
      plates: ids.length,
      shinies: ids.filter((id) => plateIndex[id].plate.rarity === 'shiny').length,
      neStates: ne.size, fullState, founder: Boolean(founder),
      stamps: window.Passport ? window.Passport.count() : 0,
      finder: Boolean(window.Crew && window.Crew.isFinder),
      ny27: Boolean(window.Platedex && window.Platedex.save.gifts && window.Platedex.save.gifts.ny27),
      champ: Boolean(window.Race && window.Race.isChamp()),
      flakes: window.Season && window.Season.flakes ? Math.max(window.Season.flakes(), ((window.Platedex && window.Platedex.save.rally) || []).length) : 0,
    };
  }
  const unlocked = (st) => Object.keys(UNLOCKS).filter((k) => UNLOCKS[k].test(st));
  // Gear names that need a given unlock
  const gearFor = (key) => Object.values(OPTIONS).flat().filter((o) => o[2] === key).map((o) => o[1]);

  function random() {
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const free = (k) => OPTIONS[k].filter((o) => !o[2]).map((o) => o[0]);
    return {
      skin: Math.floor(Math.random() * SKIN.length), head: pick(free('head')), hair: pick(['buzz', 'part', 'curly', 'long', 'bun']),
      hairColor: pick(['black', 'brown', 'blonde', 'red']), glasses: Math.random() < 0.3 ? pick(['round', 'square']) : 'none',
      facial: 'none', shirt: pick(['tee', 'polo', 'hoodie']), shirtColor: pick(Object.keys(SHIRT_COLORS)), hat: 'none',
    };
  }
  const DEFAULT = { skin: 1, head: 'round', hair: 'part', hairColor: 'brown', glasses: 'none', facial: 'none', shirt: 'tee', shirtColor: 'red', hat: 'none' };
  const clean = (a) => {
    const o = Object.assign({}, DEFAULT, a || {});
    if (!SKIN[o.skin]) o.skin = DEFAULT.skin;
    for (const k of Object.keys(OPTIONS)) if (!OPTIONS[k].some((x) => x[0] === o[k])) o[k] = DEFAULT[k];
    if (!HAIR_COLORS[o.hairColor]) o.hairColor = DEFAULT.hairColor;
    if (!SHIRT_COLORS[o.shirtColor]) o.shirtColor = DEFAULT.shirtColor;
    return o;
  };

  // ---------- Drawing (viewBox 0 0 100 100) ----------
  const HEADS = { // half width, top, bottom
    round: { w: 19, t: 23, b: 65 }, oval: { w: 16.5, t: 21, b: 66 }, square: { w: 19, t: 23, b: 64 }, long: { w: 16.5, t: 19, b: 67 },
  };
  let uid = 0;
  const S = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;

  function headShape(h, fill) {
    const { w, t, b } = HEADS[h];
    if (h === 'square') return `<rect x="${50 - w}" y="${t}" width="${w * 2}" height="${b - t}" rx="9" fill="${fill}" ${S}/>`;
    if (h === 'long') return `<rect x="${50 - w}" y="${t}" width="${w * 2}" height="${b - t}" rx="15" fill="${fill}" ${S}/>`;
    return `<ellipse cx="50" cy="${(t + b) / 2}" rx="${w}" ry="${(b - t) / 2}" fill="${fill}" ${S}/>`;
  }

  function hairBack(a, H, col) {
    if (a.hair !== 'long') return '';
    const { w, t } = H;
    return `<path d="M${50 - w - 4} ${t + 14} Q${50 - w - 6} ${t - 3} 50 ${t - 3} Q${50 + w + 6} ${t - 3} ${50 + w + 4} ${t + 14} L${50 + w + 6} 80 L${50 - w - 6} 80 Z" fill="${col}" ${S}/>`;
  }

  function hairTop(a, H, col) {
    const { w, t } = H;
    const L = 50 - w, R = 50 + w;
    const cap = (depth) => `M${L - 0.5} ${t + depth} Q${L - 1} ${t - 3} 50 ${t - 3} Q${R + 1} ${t - 3} ${R + 0.5} ${t + depth} Q${R - 4} ${t + 6} 50 ${t + 6} Q${L + 4} ${t + 6} ${L - 0.5} ${t + depth} Z`;
    switch (a.hair) {
      case 'buzz': return `<path d="${cap(10)}" fill="${col}" opacity=".85" ${S}/>`;
      case 'part': return `<path d="M${L - 1} ${t + 15} Q${L - 2} ${t - 4} 52 ${t - 4} Q${R + 2} ${t - 3} ${R + 1} ${t + 14} Q${R - 3} ${t + 6} ${50 + 4} ${t + 5} Q${L + 10} ${t + 9} ${L - 1} ${t + 15} Z" fill="${col}" ${S}/><path d="M${50 + 4} ${t + 5} Q${50 - 2} ${t + 1} ${50 - 3} ${t - 3}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
      case 'curly': {
        let c = '';
        for (let i = 0; i <= 6; i++) {
          const ang = Math.PI * (1 - i / 6);
          c += `<circle cx="${(50 + Math.cos(ang) * (w + 1)).toFixed(1)}" cy="${(t + 9 - Math.sin(ang) * 11).toFixed(1)}" r="6" fill="${col}" ${S}/>`;
        }
        return c + `<path d="${cap(9)}" fill="${col}"/>`;
      }
      case 'long': return `<path d="${cap(16)}" fill="${col}" ${S}/>`;
      case 'bun': return `<circle cx="50" cy="${t - 6}" r="7" fill="${col}" ${S}/><path d="${cap(12)}" fill="${col}" ${S}/>`;
      default: return '';
    }
  }

  function face(a, H, hairCol) {
    const { b } = H;
    const ey = 45;
    let f = `<circle cx="43" cy="${ey}" r="1.9" fill="${INK}"/><circle cx="57" cy="${ey}" r="1.9" fill="${INK}"/>`;
    f += `<path d="M50 ${ey + 2} L48.5 ${ey + 7} L51 ${ey + 7}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const mouthY = Math.min(b - 8, 57);
    switch (a.facial) {
      case 'stubble': f += `<path d="M${50 - 14} ${mouthY - 5} Q${50 - 13} ${b + 1} 50 ${b + 1} Q${50 + 13} ${b + 1} ${50 + 14} ${mouthY - 5} Q50 ${mouthY + 1} ${50 - 14} ${mouthY - 5} Z" fill="${hairCol}" opacity=".28"/>`; break;
      case 'beard': f += `<path d="M${50 - 15} ${mouthY - 9} Q${50 - 15} ${b + 6} 50 ${b + 6} Q${50 + 15} ${b + 6} ${50 + 15} ${mouthY - 9} Q${50 + 9} ${mouthY - 2} 50 ${mouthY - 3} Q${50 - 9} ${mouthY - 2} ${50 - 15} ${mouthY - 9} Z" fill="${hairCol}" ${S}/>`; break;
      case 'goatee': f += `<path d="M45 ${b - 4} Q50 ${b + 4} 55 ${b - 4} Q50 ${b - 1} 45 ${b - 4} Z" fill="${hairCol}" ${S}/>`; break;
      default: break;
    }
    f += `<path d="M45 ${mouthY} Q50 ${mouthY + 4} 55 ${mouthY}" fill="none" stroke="${a.facial === 'beard' ? '#fff' : INK}" stroke-width="1.8" stroke-linecap="round"/>`;
    if (a.facial === 'mustache' || a.facial === 'goatee') f += `<path d="M42.5 ${mouthY - 1.5} Q46 ${mouthY - 6} 50 ${mouthY - 3} Q54 ${mouthY - 6} 57.5 ${mouthY - 1.5} Q50 ${mouthY - 3} 42.5 ${mouthY - 1.5} Z" fill="${hairCol}" ${S} stroke-width="1.6"/>`;
    return f;
  }

  function glasses(a) {
    const y = 45;
    switch (a.glasses) {
      case 'round': return `<g fill="rgba(255,255,255,.25)" ${S} stroke-width="2"><circle cx="42.5" cy="${y}" r="5.2"/><circle cx="57.5" cy="${y}" r="5.2"/></g><path d="M47.7 ${y} Q50 ${y - 2} 52.3 ${y}" fill="none" stroke="${INK}" stroke-width="2"/>`;
      case 'square': return `<g fill="rgba(255,255,255,.25)" ${S} stroke-width="2"><rect x="36" y="${y - 4.5}" width="12" height="9" rx="2"/><rect x="52" y="${y - 4.5}" width="12" height="9" rx="2"/></g><path d="M48 ${y - 1} L52 ${y - 1}" stroke="${INK}" stroke-width="2"/>`;
      case 'aviators':
      case 'gold': {
        const rim = a.glasses === 'gold' ? '#D9A521' : INK;
        const lens = a.glasses === 'gold' ? '#3B2C10' : '#2B3550';
        const one = (cx, flip) => `<path d="M${cx - 6 * flip} ${y - 4} L${cx + 6 * flip} ${y - 4} Q${cx + 7 * flip} ${y + 6} ${cx} ${y + 6} Q${cx - 6.5 * flip} ${y + 5} ${cx - 6 * flip} ${y - 4} Z" fill="${lens}" stroke="${rim}" stroke-width="1.8" stroke-linejoin="round"/>`;
        return one(42.5, 1) + one(57.5, -1) + `<path d="M48.5 ${y - 3} L51.5 ${y - 3}" stroke="${rim}" stroke-width="2"/><path d="M38.5 ${y - 2} l2.5 2" stroke="rgba(255,255,255,.6)" stroke-width="1.4" stroke-linecap="round"/>`;
      }
      case 'goggles': return `<path d="M${33} ${y - 2} Q${31} ${y - 1} ${30} ${y + 1}" stroke="#2E7D4F" stroke-width="3" fill="none"/><path d="M${67} ${y - 2} Q${69} ${y - 1} ${70} ${y + 1}" stroke="#2E7D4F" stroke-width="3" fill="none"/><path d="M34 ${y - 6} Q50 ${y - 9} 66 ${y - 6} Q68 ${y + 5} 58 ${y + 6} Q54 ${y + 6} 52 ${y + 2} Q50 ${y} 48 ${y + 2} Q46 ${y + 6} 42 ${y + 6} Q32 ${y + 5} 34 ${y - 6} Z" fill="#F2A33A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M38 ${y - 3} Q44 ${y - 5} 48 ${y - 3}" stroke="rgba(255,255,255,.75)" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      case 'ny27': {
        // Party-store New Year's glasses: "2027" in glittery gold, the 0 and the 2 are the lenses.
        // Drawn a little crooked on purpose, like they came out of a cracker.
        const G = '#E8B92A';
        const o = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
        const glit = [[38, 40], [45.5, 39.5], [55, 40.2], [61.5, 41], [37.6, 49], [63, 48.5]].map(([x, yy]) => `<circle cx="${x}" cy="${yy}" r=".75" fill="#fff"/>`).join('');
        return `<path d="M36.5 ${y - 1} L31 ${y - 3}" stroke="${INK}" stroke-width="2"/><path d="M63.5 ${y - 1} L69 ${y - 3}" stroke="${INK}" stroke-width="2"/>`
          // the "0": left lens
          + `<g transform="rotate(-4 42.5 ${y})"><path d="M35.9 ${y} a6.6 7.4 0 1 0 13.2 0 a6.6 7.4 0 1 0 -13.2 0 Z M38.6 ${y} a3.9 4.6 0 1 0 7.8 0 a3.9 4.6 0 1 0 -7.8 0 Z" fill="${G}" fill-rule="evenodd" ${o}/><ellipse cx="42.5" cy="${y}" rx="3.9" ry="4.6" fill="rgba(255,255,255,.22)"/></g>`
          // the second "2": its loop is the right lens
          + `<g transform="rotate(3 57.5 ${y})"><path d="M50.8 ${y - 3.2} Q51.2 ${y - 8.6} 57.5 ${y - 8.4} Q64.4 ${y - 8} 64 ${y - 1.4} Q63.5 ${y + 3.5} 55.8 ${y + 5.2} L64.6 ${y + 5.2} L64.6 ${y + 8.8} L50.2 ${y + 8.8} L50.2 ${y + 5.6} Q50.6 ${y + 3.6} 52.4 ${y + 2.6} Q50.8 ${y + 0.2} 50.8 ${y - 3.2} Z M53.6 ${y - 1.4} a3.9 4.4 0 1 0 7.8 0 a3.9 4.4 0 1 0 -7.8 0 Z" fill="${G}" fill-rule="evenodd" ${o}/><ellipse cx="57.5" cy="${y - 1.4}" rx="3.9" ry="4.4" fill="rgba(255,255,255,.22)"/></g>`
          // the first "2" and the "7", leaning out on the sides
          + `<text x="31.5" y="${y + 3.6}" text-anchor="middle" transform="rotate(-10 31.5 ${y})" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="12.5" fill="${G}" stroke="${INK}" stroke-width="1.1" paint-order="stroke">2</text>`
          + `<text x="69" y="${y + 3.8}" text-anchor="middle" transform="rotate(9 69 ${y})" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="12.5" fill="${G}" stroke="${INK}" stroke-width="1.1" paint-order="stroke">7</text>`
          + glit + `<path d="M39.6 ${y - 4.2} l1.6 1.8" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>`;
      }
      default: return '';
    }
  }

  function body(a, id) {
    const col = SHIRT_COLORS[a.shirtColor];
    const shape = 'M12 101 Q13 80 34 75 L66 75 Q87 80 88 101 Z';
    const clip = `<clipPath id="b${id}"><path d="${shape}"/></clipPath>`;
    let fill = col, extra = '';
    const light = a.shirtColor === 'white' || a.shirtColor === 'yellow';
    const trim = light ? INK : '#fff';
    switch (a.shirt) {
      case 'polo':
        extra = `<path d="M41 75 L50 85 L45 89 L38 77 Z M59 75 L50 85 L55 89 L62 77 Z" fill="${col}" ${S} stroke-width="2"/><path d="M50 85 L50 95" stroke="${INK}" stroke-width="1.8"/><circle cx="50" cy="90" r="1" fill="${INK}"/>`; break;
      case 'hoodie':
        extra = `<path d="M33 76 Q50 92 67 76" fill="none" ${S}/><path d="M45 83 L44 94 M55 83 L56 94" stroke="${trim}" stroke-width="1.8" stroke-linecap="round"/>`; break;
      case 'flannel': {
        let lines = '';
        for (let x = 8; x < 95; x += 9) lines += `<path d="M${x} 70 L${x} 101" stroke="${INK}" stroke-width="2.4" opacity=".35"/>`;
        for (let y = 79; y < 101; y += 8) lines += `<path d="M5 ${y} L95 ${y}" stroke="${INK}" stroke-width="2.4" opacity=".35"/>`;
        extra = `<g clip-path="url(#b${id})">${lines}</g><path d="M42 75 L50 86 L58 75" fill="none" ${S} stroke-width="2"/>`; break;
      }
      case 'varsity':
        extra = `<g clip-path="url(#b${id})"><path d="M5 70 L30 70 L27 101 L5 101 Z M95 70 L70 70 L73 101 L95 101 Z" fill="#F4F4F0"/></g><path d="M30 77 L27 101 M70 77 L73 101" stroke="${INK}" stroke-width="2"/><path d="M40 75 Q50 82 60 75" fill="none" stroke="${trim}" stroke-width="3"/><text x="38" y="97" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="15" fill="${trim}" stroke="${light ? 'none' : INK}" stroke-width=".6">P</text>`; break;
      case 'platetee':
        extra = `<path d="M40 75 Q50 81 60 75" fill="none" ${S} stroke-width="2"/><rect x="38" y="85" width="24" height="12" rx="2" fill="#fff" ${S} stroke-width="1.6"/><text x="50" y="94.5" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="7" fill="#C8312B">DEX 1</text>`; break;
      case 'racing': {
        let ch = '';
        for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) ch += `<rect x="${44 + j * 6}" y="${75 + i * 4.5}" width="6" height="4.5" fill="${trim}"/>`;
        extra = `<g clip-path="url(#b${id})">${ch}</g><path d="M38 75 L38 101 M62 75 L62 101" stroke="${trim}" stroke-width="2.5"/>`; break;
      }
      case 'seasonjacket':
        fill = '#1F2A44';
        extra = `<g clip-path="url(#b${id})"><path d="M20 70 L34 70 L80 101 L64 101 Z" fill="#E0B02A"/></g><path d="M40 75 Q50 83 60 75" fill="none" stroke="#E0B02A" stroke-width="3"/><g fill="#E0B02A"><path d="M66 82 l1.6 3.4 l3.7 .4 l-2.8 2.5 l.8 3.6 l-3.3 -1.9 l-3.3 1.9 l.8 -3.6 l-2.8 -2.5 l3.7 -.4 Z"/></g>`; break;
      case 'findertee':
        // A tee with a magnifying glass over a little plate: you found one.
        extra = `<path d="M40 75 Q50 81 60 75" fill="none" ${S} stroke-width="2"/><rect x="36" y="85" width="22" height="11" rx="2" fill="#fff" ${S} stroke-width="1.5"/><path d="M40 90.5 h6 M48 90.5 h6" stroke="${INK}" stroke-width="1.6"/><circle cx="58" cy="86" r="6" fill="rgba(255,255,255,.55)" stroke="#F2C230" stroke-width="2.4"/><path d="M62.5 90.5 L68 96" stroke="#F2C230" stroke-width="3" stroke-linecap="round"/>`; break;
      case 'roadjacket':
        // Denim jacket covered in sewn-on state patches.
        fill = '#3F5F8F';
        extra = `<path d="M40 75 L50 90 L60 75" fill="none" stroke="#E7D7A8" stroke-width="2.6"/><path d="M50 90 L50 101" stroke="${INK}" stroke-width="1.8"/><rect x="23" y="84" width="11" height="9" rx="1.5" fill="#C8312B" ${S} stroke-width="1.4" transform="rotate(-8 28 88)"/><circle cx="68" cy="86" r="5" fill="#F2C230" ${S} stroke-width="1.4"/><path d="M62 94 l5 -3 l5 3 l-2 5 h-6 Z" fill="#2E7D4F" ${S} stroke-width="1.4"/><path d="M27 97 h8" stroke="#E7D7A8" stroke-width="1.6" stroke-dasharray="2 1.5"/>`; break;
      case 'sweater': {
        // Knitted on purpose: zigzag bands, a lopsided tree and dots that don't quite line up.
        let zz = '';
        for (let x = 6; x < 96; x += 6) zz += `L${x + 3} 84 L${x + 6} 80 `;
        let dots = '';
        for (let i = 0; i < 9; i++) dots += `<circle cx="${14 + i * 9 + (i % 2) * 2}" cy="${93 + (i % 3)}" r="1.4" fill="#fff"/>`;
        extra = `<g clip-path="url(#b${id})"><path d="M6 80 ${zz}" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M6 87 L94 87" stroke="#2E7D4F" stroke-width="2.4"/>${dots}</g><path d="M50 76 L44 88 L56 88 Z" fill="#2E7D4F" ${S} stroke-width="1.6"/><circle cx="50" cy="75.5" r="1.8" fill="#F2C230"/><path d="M40 75 Q50 80 60 75" fill="none" stroke="#fff" stroke-width="2.6"/>`; break;
      }
      case 'shiny':
        fill = '#E7B92E';
        extra = `<path d="M40 75 Q50 83 60 75" fill="none" stroke="${INK}" stroke-width="3"/><g fill="#fff"><path d="M28 88 l1.5 -4 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 Z"/><path d="M67 92 l1 -3 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 Z"/><path d="M58 83 l.8 -2 l.8 2 l2 .8 l-2 .8 l-.8 2 l-.8 -2 l-2 -.8 Z"/></g>`; break;
      default:
        extra = `<path d="M40 75 Q50 82 60 75" fill="none" ${S} stroke-width="2"/>`;
    }
    const hood = a.shirt === 'hoodie' ? `<path d="M28 82 Q26 66 38 66 L62 66 Q74 66 72 82 Z" fill="${col}" ${S}/>` : '';
    return { clip, back: hood, front: `<path d="${shape}" fill="${fill}" ${S}/>${extra}` };
  }

  function hat(a, H) {
    const { w, t } = H;
    const L = 50 - w - 2, R = 50 + w + 2;
    switch (a.hat) {
      // Winter beanie: yarn tassel on top, ear flaps with braided tassels (KingBres's pick, Dec 19)
      case 'beanie': return `<path d="M${L - 4} ${t+10} L${L - 4} ${t+24} Q${L + 1} ${t+31} ${L + 6} ${t+24} L${L + 6} ${t+10} Z" fill="#C8312B" ${S}/><path d="M${L + 1} ${t+30} V${t+39}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M${L + 1} ${t+30} V${t+39}" stroke="#F2C230" stroke-width="1.8" stroke-dasharray="2 1.4"/><path d="M${L + 1} ${t+39} l-3 6 M${L + 1} ${t+39} l0 7 M${L + 1} ${t+39} l3 6" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><path d="M${L + 1} ${t+39} l-3 6 M${L + 1} ${t+39} l0 7 M${L + 1} ${t+39} l3 6" stroke="#F2C230" stroke-width="1.4" stroke-linecap="round"/>` + `<path d="M${R + 4} ${t+10} L${R + 4} ${t+24} Q${R - 1} ${t+31} ${R - 6} ${t+24} L${R - 6} ${t+10} Z" fill="#C8312B" ${S}/><path d="M${R - 1} ${t+30} V${t+39}" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M${R - 1} ${t+30} V${t+39}" stroke="#F2C230" stroke-width="1.8" stroke-dasharray="2 1.4"/><path d="M${R - 1} ${t+39} l-3 6 M${R - 1} ${t+39} l0 7 M${R - 1} ${t+39} l3 6" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><path d="M${R - 1} ${t+39} l-3 6 M${R - 1} ${t+39} l0 7 M${R - 1} ${t+39} l3 6" stroke="#F2C230" stroke-width="1.4" stroke-linecap="round"/>` + `<path d="M${L} ${t + 11} Q${L} ${t - 9} 50 ${t - 9} Q${R} ${t - 9} ${R} ${t + 11} Z" fill="#C8312B" ${S}/><path d="M${L+6} ${t+5} Q${L+8} ${t-4} ${L+12} ${t-6} M50 ${t+5} V${t-8} M${R-6} ${t+5} Q${R-8} ${t-4} ${R-12} ${t-6}" fill="none" stroke="#A3241F" stroke-width="1.4"/><rect x="${L - 1}" y="${t + 6}" width="${R - L + 2}" height="8" rx="3" fill="#F2C230" ${S}/>` + `<g stroke="${INK}" stroke-width="1.3" stroke-linecap="round" fill="none"><path d="M50 ${t-10} Q44 ${t-16} 40 ${t-14} M50 ${t-10} Q45 ${t-19} 43 ${t-17} M50 ${t-10} Q49 ${t-20} 48 ${t-19} M50 ${t-10} Q52 ${t-20} 53 ${t-19} M50 ${t-10} Q56 ${t-19} 58 ${t-17} M50 ${t-10} Q56 ${t-16} 60 ${t-14}"/></g><g stroke="#F2C230" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M50 ${t-10} Q44 ${t-16} 40 ${t-14} M50 ${t-10} Q45 ${t-19} 43 ${t-17} M50 ${t-10} Q49 ${t-20} 48 ${t-19} M50 ${t-10} Q52 ${t-20} 53 ${t-19} M50 ${t-10} Q56 ${t-19} 58 ${t-17} M50 ${t-10} Q56 ${t-16} 60 ${t-14}"/></g><rect x="47" y="${t-13}" width="6" height="5" rx="1.5" fill="#C8312B" ${S} stroke-width="1.6"/>`;
      case 'trucker': return `<path d="M${L} ${t + 9} Q${L} ${t - 9} 50 ${t - 9} Q${R} ${t - 9} ${R} ${t + 9} Z" fill="#1F2A44" ${S}/><path d="M${L + 6} ${t + 9} Q${L + 6} ${t - 7} 50 ${t - 7} Q${R - 6} ${t - 7} ${R - 6} ${t + 9} Z" fill="#fff" ${S} stroke-width="1.8"/><text x="50" y="${t + 5}" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="9" fill="#C8312B">P</text><path d="M${L - 3} ${t + 9} Q50 ${t + 5} ${R + 3} ${t + 9} Q${R + 1} ${t + 14} 50 ${t + 12} Q${L - 1} ${t + 14} ${L - 3} ${t + 9} Z" fill="#C8312B" ${S}/>`;
      case 'bucket': return `<path d="M${L + 2} ${t + 8} L${L + 5} ${t - 8} Q50 ${t - 12} ${R - 5} ${t - 8} L${R - 2} ${t + 8} Z" fill="#E9DFC4" ${S}/><path d="M${L - 7} ${t + 13} Q50 ${t + 2} ${R + 7} ${t + 13} Q50 ${t + 9} ${L - 7} ${t + 13} Z" fill="#E9DFC4" ${S}/><path d="M${L + 3} ${t + 3} Q50 ${t - 1} ${R - 3} ${t + 3}" fill="none" stroke="#2E7D4F" stroke-width="2.5"/>`;
      case 'clubcap': return `<path d="M${L} ${t + 9} Q${L} ${t - 9} 50 ${t - 9} Q${R} ${t - 9} ${R} ${t + 9} Z" fill="#2E7D4F" ${S}/><path d="M43 ${t - 4} L57 ${t} L43 ${t + 4} Z" fill="#F2C230" ${S} stroke-width="1.4"/><path d="M43 ${t - 5} V${t + 6}" stroke="${INK}" stroke-width="1.6"/><path d="M${L - 3} ${t + 9} Q50 ${t + 5} ${R + 3} ${t + 9} Q${R + 1} ${t + 14} 50 ${t + 12} Q${L - 1} ${t + 14} ${L - 3} ${t + 9} Z" fill="#1F5A38" ${S}/>`;
      // Checkered-flag cap for a crew season champ.
      case 'champcap': {
        const sq = [];
        for (let x = L - 2; x < R + 2; x += 5) for (let y = t - 10; y < t + 10; y += 5) if (((x - L + 2) / 5 + (y - t + 10) / 5) % 2 === 0) sq.push(`M${x} ${y}h5v5h-5z`);
        return `<clipPath id="cc${L}${t}"><path d="M${L} ${t + 9} Q${L} ${t - 9} 50 ${t - 9} Q${R} ${t - 9} ${R} ${t + 9} Z"/></clipPath><path d="M${L} ${t + 9} Q${L} ${t - 9} 50 ${t - 9} Q${R} ${t - 9} ${R} ${t + 9} Z" fill="#fff"/><path d="${sq.join('')}" fill="${INK}" clip-path="url(#cc${L}${t})"/><path d="M${L} ${t + 9} Q${L} ${t - 9} 50 ${t - 9} Q${R} ${t - 9} ${R} ${t + 9} Z" fill="none" ${S}/><circle cx="50" cy="${t - 9}" r="2.6" fill="#F2C230" ${S} stroke-width="1.4"/><path d="M${L - 3} ${t + 9} Q50 ${t + 5} ${R + 3} ${t + 9} Q${R + 1} ${t + 14} 50 ${t + 12} Q${L - 1} ${t + 14} ${L - 3} ${t + 9} Z" fill="#C8312B" ${S}/>`;
      }
      case 'earmuffs': return `<path d="M${50 - w - 1} ${t + 22} Q${50 - w - 3} ${t - 10} 50 ${t - 10} Q${50 + w + 3} ${t - 10} ${50 + w + 1} ${t + 22}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="${50 - w - 1}" cy="47" rx="7" ry="8.5" fill="#F4F4F0" ${S}/><ellipse cx="${50 + w + 1}" cy="47" rx="7" ry="8.5" fill="#F4F4F0" ${S}/><ellipse cx="${50 - w - 1}" cy="47" rx="3.8" ry="5" fill="#C8312B"/><ellipse cx="${50 + w + 1}" cy="47" rx="3.8" ry="5" fill="#C8312B"/>`;
      case 'crown': return `<path d="M${L + 1} ${t + 6} L${L - 1} ${t - 12} L${L + 9} ${t - 3} L50 ${t - 16} L${R - 9} ${t - 3} L${R + 1} ${t - 12} L${R - 1} ${t + 6} Z" fill="#F2C230" ${S}/><circle cx="50" cy="${t - 1}" r="2.6" fill="#C8312B" ${S} stroke-width="1.4"/><circle cx="${L + 6}" cy="${t + 1}" r="1.8" fill="#6FA8DC"/><circle cx="${R - 6}" cy="${t + 1}" r="1.8" fill="#6FA8DC"/>`;
      default: return '';
    }
  }

  // Returns an <svg> string. opts: { size, bg: false to skip the photo backdrop, title }
  function render(raw, opts = {}) {
    const a = clean(raw);
    const id = `av${++uid}`;
    const H = HEADS[a.head];
    const skin = SKIN[a.skin];
    const hairCol = HAIR_COLORS[a.hairColor];
    const b = body(a, id);
    const ears = `<ellipse cx="${50 - H.w}" cy="47" rx="3.2" ry="4.5" fill="${skin}" ${S} stroke-width="2"/><ellipse cx="${50 + H.w}" cy="47" rx="3.2" ry="4.5" fill="${skin}" ${S} stroke-width="2"/>`;
    const bg = opts.bg === false ? '' : `<rect width="100" height="100" fill="#D8E2EC"/><path d="M0 22 H100 M0 44 H100 M0 66 H100" stroke="#C5D2DF" stroke-width="1.2"/>`;
    const size = opts.size || 64;
    return `<svg class="avatar" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${opts.title ? String(opts.title).replace(/"/g, '&quot;') : 'Avatar'}"><defs>${b.clip}<clipPath id="f${id}"><rect width="100" height="100"/></clipPath></defs><g clip-path="url(#f${id})">${bg}${hairBack(a, H, hairCol)}${b.back}<rect x="44" y="58" width="12" height="20" fill="${skin}" ${S}/>${b.front}${ears}${headShape(a.head, skin)}${face(a, H, hairCol)}${a.hat === 'none' || a.hat === 'earmuffs' ? hairTop(a, H, hairCol) : (a.hair === 'long' || a.hair === 'curly' ? `<path d="M${50 - H.w - 1} ${H.t + 10} L${50 - H.w - 1} ${H.t + 22} L${50 - H.w + 3} ${H.t + 12} Z M${50 + H.w + 1} ${H.t + 10} L${50 + H.w + 1} ${H.t + 22} L${50 + H.w - 3} ${H.t + 12} Z" fill="${hairCol}" ${S} stroke-width="1.6"/>` : '')}${glasses(a)}${hat(a, H)}</g></svg>`;
  }

  window.Avatar = { render, OPTIONS, UNLOCKS, SKIN, HAIR_COLORS, SHIRT_COLORS, stats, unlocked, gearFor, random, clean };
})();
