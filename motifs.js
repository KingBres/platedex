/* Platedex plate illustrations.
   Simple drawings of each plate's key detail, so you know what to look for.
   They are sketches, not the official artwork.

   Two kinds:
   - SCENES fill the whole plate behind the text (viewBox 0 0 200 100, same shape as a plate).
   - EMBLEMS sit at the left edge of the plate (viewBox 0 0 40 40). */
window.PLATE_MOTIFS = (() => {
  const star = (cx, cy, r, fill) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
    }
    return `<path d="${d}Z" fill="${fill}"/>`;
  };

  const SCENES = {
    // Nauset Light (white tower, red top) on the Cape's cliffs, with the sea
    lighthouse: `
      <rect x="0" y="0" width="200" height="100" fill="#CBE6F4"/>
      <path d="M0 74 Q40 66 80 72 L80 100 L0 100Z" fill="#D8B98A"/>
      <path d="M0 80 Q50 76 200 82 L200 100 L0 100Z" fill="#3E7FB0"/>
      <path d="M0 88 Q60 84 200 90 L200 100 L0 100Z" fill="#2C5F8A"/>
      <path d="M150 24 L162 24 L166 78 L146 78Z" fill="#fff" stroke="#8A9AA8" stroke-width="1"/>
      <path d="M148.5 44 L163.5 44 L164.6 60 L147.4 60Z" fill="#C8312B"/>
      <rect x="147" y="17" width="18" height="8" fill="#22313F"/>
      <path d="M145 17 L156 9 L167 17Z" fill="#C8312B"/>
      <path d="M165 20 L198 12 L198 28Z" fill="#FFF4B0" opacity=".85"/>
      <path d="M120 78 Q150 70 180 74 L190 80 L118 82Z" fill="#B89466"/>`,

    // Right whale fluke (tail) rising out of the ocean
    'whale-tail': `
      <rect x="0" y="0" width="200" height="100" fill="#EAF3F8"/>
      <rect x="0" y="62" width="200" height="38" fill="#2C5F8A"/>
      <path d="M0 64 Q25 58 50 64 T100 64 T150 64 T200 64 L200 70 L0 70Z" fill="#4C8CB5"/>
      <g transform="translate(-92 0)">
        <path d="M160 66 C158 52 156 44 150 36 C140 32 128 30 118 34 C132 38 144 44 152 52 C160 44 172 38 186 34 C176 30 164 32 158 38 C162 46 164 54 164 66Z" fill="#26323F"/>
        <path d="M140 72 q6 -3 12 0 M170 74 q6 -3 12 0" stroke="#EAF3F8" stroke-width="1.5" fill="none"/>
      </g>`,

    // ---- Massachusetts, matched to photos ----
    // Right Whale: pale sky, tall black fluke at the left, two birds, water along the bottom
    'ma-whale': `
      <defs><linearGradient id="mwsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFDDF0"/><stop offset=".75" stop-color="#E6F1F8"/><stop offset="1" stop-color="#F4F8FB"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#mwsky)"/>
      <rect x="0" y="80" width="200" height="20" fill="#D3E6F2"/>
      <path d="M0 82 Q20 78 40 82 T80 82" stroke="#fff" stroke-width="2" fill="none"/>
      <path d="M12 16 C14 30 20 44 30 54 C28 66 30 76 34 86 L44 86 C42 74 42 64 46 56 C54 50 62 48 72 50 C62 42 50 42 42 48 C36 40 26 28 12 16Z" fill="#141414"/>
      <path d="M30 88 q6 -5 12 0 q-6 3 -12 0Z" fill="#fff"/>
      <path d="M48 30 l4 -3 l3 3 M58 40 l3 -2 l3 2" stroke="#2A2A2A" stroke-width="1.4" fill="none"/>`,

    // Cape Cod & Islands: Nauset Light and keeper's house at left, cliffs bottom right
    'ma-cape': `
      <defs><linearGradient id="mcsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8EEF6"/><stop offset="1" stop-color="#CFDCEC"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#mcsky)"/>
      <ellipse cx="120" cy="48" rx="40" ry="14" fill="#fff" opacity=".6"/>
      <path d="M150 100 L158 86 Q172 80 200 78 V100Z" fill="#D9B77A"/>
      <path d="M160 86 l2 -5 M166 84 l1 -6 M172 82 l2 -5 M180 81 l1 -5 M188 80 l2 -5" stroke="#6E7A3A" stroke-width="1.2"/>
      <rect x="14" y="34" width="12" height="44" fill="#F4F1EA"/>
      <rect x="14" y="40" width="12" height="18" fill="#C8312B"/>
      <rect x="12" y="28" width="16" height="7" fill="#1E1E1E"/>
      <path d="M12 28 L20 21 L28 28Z" fill="#1E1E1E"/>
      <rect x="11" y="34" width="18" height="2" fill="#1E1E1E"/>
      <path d="M22 66 L34 56 L46 66 V86 H22Z" fill="#EBD9A0"/>
      <path d="M20 67 L34 54 L48 67" stroke="#2A2A2A" stroke-width="2.4" fill="none"/>
      <rect x="30" y="72" width="5" height="6" fill="#5B6884"/>
      <path d="M0 100 V86 Q10 82 20 88 Q28 86 34 92 L36 100Z" fill="#1E2A1E"/>`,

    // Mass 250: ring of 13 stars around a script 1776, on blue
    'ma-250': `
      <rect width="200" height="100" fill="#0D3E91"/>
      ${Array.from({ length: 13 }, (_, i) => {
        const a = (i / 13) * Math.PI * 2 - Math.PI / 2;
        return star(30 + 21 * Math.cos(a), 54 + 21 * Math.sin(a), 3.6, '#fff');
      }).join('')}
      <text x="30" y="58" font-family="Georgia,serif" font-style="italic" font-size="11" fill="#C9CED8" text-anchor="middle">1776</text>`,

    // Waving stripes for United We Stand
    stripes: `
      <defs>
        <clipPath id="uws-flag"><path d="M6 18 Q26 4 46 18 T86 18 L86 70 Q66 56 46 70 T6 70Z"/></clipPath>
      </defs>
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      <path d="M0 88 Q50 76 100 86 T200 82 V100 H0Z" fill="#1F3F8F"/>
      <path d="M0 84 Q50 72 100 82 T200 78 L200 82 Q150 90 100 86 T0 88Z" fill="#C8312B"/>
      <g transform="translate(4 8) scale(.76)">
      <path d="M6 18 V104" stroke="#5B6884" stroke-width="2.6"/>
      <circle cx="6" cy="16" r="2.6" fill="#E8B12C"/>
      <g clip-path="url(#uws-flag)">
        <rect x="0" y="0" width="90" height="80" fill="#fff"/>
        ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="0" y="${8 + i * 8.6}" width="90" height="4.3" fill="#C8312B"/>`).join('')}
        <rect x="0" y="0" width="44" height="42" fill="#1F3F8F"/>
        ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => star(12 + c * 9 + (r % 2) * 4, 18 + r * 8, 2.4, '#fff')).join('')).join('')}
      </g>
      <path d="M6 18 Q26 8 46 18 T86 18" stroke="rgba(0,0,0,.12)" stroke-width="1" fill="none"/>
      </g>`,

    // 13 stars in a ring with 1776, for the Mass 250 plate
    'ring-1776': `
      <rect x="0" y="0" width="200" height="100" fill="#1D3E8A"/>
      ${Array.from({ length: 13 }, (_, i) => {
        const a = (i / 13) * Math.PI * 2 - Math.PI / 2;
        return star(28 + 17 * Math.cos(a), 50 + 17 * Math.sin(a), 3.4, '#fff');
      }).join('')}
      <text x="28" y="54" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="9.5" fill="#E03A3E" text-anchor="middle">1776</text>
      <rect x="0" y="90" width="200" height="10" fill="#C8312B"/>`,

    // Niagara Falls at left, NYC skyline at right (Excelsior)
    'falls-skyline': `
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      <rect x="0" y="0" width="200" height="5" fill="#E8B12C"/><rect x="0" y="5" width="200" height="4" fill="#1D3E8A"/>
      <path d="M0 74 L22 72 L22 92 L0 92Z" fill="#7FB3D9"/>
      <path d="M4 74 v18 M9 73 v19 M14 73 v19 M19 72 v20" stroke="#fff" stroke-width="1.2"/>
      <path d="M150 92 V80 h6 V70 h5 V80 h4 V62 l3 -6 l3 6 V92 h4 V74 h6 V92 h5 V78 h6 V92Z" fill="#8FA4C4"/>
      <rect x="0" y="92" width="200" height="8" fill="#1D3E8A"/>`,

    // Old Empire State plate: blue bars with a skyline
    'empire-bars': `
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      <rect x="0" y="0" width="200" height="14" fill="#1D3E8A"/>
      <rect x="0" y="80" width="200" height="20" fill="#1D3E8A"/>
      <path d="M12 80 l10 -10 l8 6 l12 -12 l10 16Z M150 80 V70 h5 V64 h4 V58 l2 -4 l2 4 V64 h4 V70 h5 V80Z" fill="#9FB3D1"/>`,

    // Gentle gray waves (RI wave plate) or blue waves (RI ocean plate)
    'waves-gray': `
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      <path d="M0 66 Q25 56 50 66 T100 66 T150 66 T200 66 V100 H0Z" fill="#C9CED6"/>
      <path d="M0 78 Q25 68 50 78 T100 78 T150 78 T200 78 V100 H0Z" fill="#AEB5C0"/>`,
    'waves-blue': `
      <rect x="0" y="0" width="200" height="100" fill="#D6EBF7"/>
      ${[58, 66, 74, 82, 90].map((y, i) => `<path d="M0 ${y} Q25 ${y - 8} 50 ${y} T100 ${y} T150 ${y} T200 ${y}" stroke="${['#7FB6DA', '#5C9CC8', '#3E80B3', '#2A6599', '#1B4A7A'][i]}" stroke-width="3.5" fill="none"/>`).join('')}`,

    // Sailboat with a bar of 13 stars
    sailboat: `
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      <path d="M30 70 L30 30 L52 66Z" fill="#B7BEC8"/><path d="M28 72 L54 72 L50 78 L32 78Z" fill="#9AA3AF"/>
      <rect x="0" y="84" width="200" height="16" fill="#1F3F8F"/>
      ${Array.from({ length: 13 }, (_, i) => star(12 + i * 14.6, 92, 3.2, '#fff')).join('')}`,

    // Mako shark over water
    shark: `
      <rect x="0" y="0" width="200" height="100" fill="#DDEBF4"/>
      <rect x="0" y="60" width="200" height="40" fill="#5D7C93"/>
      <path d="M20 66 C40 54 80 52 110 58 L118 46 L122 58 C135 60 145 63 150 66 L168 56 L162 68 L168 80 L150 70 C120 76 60 78 20 66Z" fill="#3A4F63"/>
      <path d="M22 66 C60 72 110 72 150 68" stroke="#DDEBF4" stroke-width="1.5" fill="none"/>`,

    // Old Man of the Mountain profile against the sky (NH)
    'old-man': `
      <rect x="0" y="0" width="200" height="100" fill="#DCEBF7"/>
      <path d="M0 100 V62 L30 48 L48 56 L70 40 L92 56 L120 50 L150 64 L200 54 V100Z" fill="#9AA59A"/>
      <path d="M8 100 V60 L14 58 L13 52 L18 50 L16 46 L22 44 L20 40 L26 36 L30 40 L32 100Z" fill="#6E786E"/>`,

    // Big red lobster behind the serial (Maine 1987-99)
    lobster: `
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      <g fill="#E04A3A" opacity=".9">
        <ellipse cx="100" cy="56" rx="38" ry="13"/>
        <path d="M136 52 L160 44 L168 56 L160 68 L136 60Z"/>
        <path d="M64 50 L42 34 L28 30 L34 40 L44 42 L62 56Z"/>
        <path d="M64 62 L42 78 L28 82 L34 72 L44 70 L62 56Z"/>
        <path d="M26 26 q-8 4 -6 12 q6 -2 10 -6Z M26 86 q-8 -4 -6 -12 q6 2 10 6Z"/>
      </g>
      <path d="M70 50 q-20 -30 -60 -40 M70 62 q-20 30 -60 40" stroke="#E04A3A" stroke-width="1.2" fill="none"/>`,

    // Gray Liberty Bell behind the serial (PA 2025)
    'liberty-bell': `
      <rect x="0" y="0" width="200" height="100" fill="#F3ECDC"/>
      <g fill="#B9B2A3">
        <rect x="94" y="14" width="12" height="6" rx="2"/>
        <path d="M84 22 Q100 16 116 22 L122 70 Q130 74 130 80 L70 80 Q70 74 78 70Z"/>
      </g>
      <path d="M102 36 l-3 8 l4 6 l-3 10" stroke="#8C8576" stroke-width="1.4" fill="none"/>`,

    // Rising sun, hills, wheat and the Wright Flyer (Ohio 2021)
    sunrise: `
      <rect x="0" y="0" width="200" height="100" fill="#F7D98A"/>
      <circle cx="100" cy="52" r="26" fill="#F6B246"/>
      <path d="M0 52 Q50 40 100 50 T200 46 V100 H0Z" fill="#fff"/>
      <path d="M0 78 Q50 68 100 76 T200 72 V100 H0Z" fill="#E9D49B"/>
      <path d="M0 88 Q60 82 120 88 T200 86 V100 H0Z" fill="#8FB46A"/>
      <rect x="150" y="10" width="20" height="3" fill="#1D2F5C"/><rect x="150" y="16" width="20" height="3" fill="#1D2F5C"/><path d="M152 13v3M168 13v3M170 14h6" stroke="#1D2F5C" stroke-width="1.2"/>
      <rect x="0" y="0" width="0" height="0"/>`,
    'sunrise-backwards': `
      <rect x="0" y="0" width="200" height="100" fill="#F7D98A"/>
      <circle cx="100" cy="52" r="26" fill="#F6B246"/>
      <path d="M0 52 Q50 40 100 50 T200 46 V100 H0Z" fill="#fff"/>
      <path d="M0 78 Q50 68 100 76 T200 72 V100 H0Z" fill="#E9D49B"/>
      <path d="M0 88 Q60 82 120 88 T200 86 V100 H0Z" fill="#8FB46A"/>
      <rect x="150" y="10" width="20" height="3" fill="#1D2F5C"/><rect x="150" y="16" width="20" height="3" fill="#1D2F5C"/><path d="M152 13v3M168 13v3M150 14h-6" stroke="#1D2F5C" stroke-width="1.2"/>
      <text x="141" y="12" font-family="Arial" font-weight="700" font-size="7" fill="#C8312B">&#8634;</text>`,

    // Rolling hills, farm and a biplane (Beautiful Ohio)
    'farm-hills': `
      <rect x="0" y="0" width="200" height="100" fill="#DDEEF8"/>
      <path d="M0 62 Q50 50 100 62 T200 58 V100 H0Z" fill="#A6C98A"/>
      <path d="M0 78 Q60 66 120 78 T200 76 V100 H0Z" fill="#7FA866"/>
      <rect x="22" y="52" width="10" height="9" fill="#B3202A"/><path d="M20 52 l7 -6 l7 6Z" fill="#7A1B1B"/>
      <path d="M150 14 h22 M150 19 h22 M160 14 v5 M172 16 h5" stroke="#1D2F5C" stroke-width="1.6"/>`,

    // Battleship silhouette on the water
    battleship: `
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      <rect x="0" y="74" width="200" height="26" fill="#6C7A89"/>
      <path d="M20 74 L180 74 L170 66 L130 66 L126 56 L112 56 L108 46 L100 46 L96 56 L80 56 L76 66 L30 66Z" fill="#3B4654"/>
      <path d="M60 62 h-14 M140 62 h14" stroke="#3B4654" stroke-width="2"/>`,

    // Tall sailing ship (Flagship Niagara)
    'tall-ship': `
      <rect x="0" y="0" width="200" height="100" fill="#CFE2F5"/>
      <rect x="0" y="70" width="200" height="30" fill="#2C5F8A"/>
      <path d="M130 72 L190 72 L184 80 L136 80Z" fill="#4A3524"/>
      <path d="M150 72 V16 M170 72 V22" stroke="#4A3524" stroke-width="1.6"/>
      <path d="M140 22 h20 l-2 12 h-16Z M140 38 h20 l-2 14 h-16Z M160 28 h20 l-2 12 h-16Z M160 44 h20 l-2 14 h-16Z" fill="#fff"/>`,

    // Sandy shore with a beach umbrella (Shore to Please)
    beach: `
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      <path d="M0 70 Q50 64 100 70 T200 68 V100 H0Z" fill="#7FB6DA"/>
      <path d="M0 82 Q60 76 120 84 T200 80 V100 H0Z" fill="#E9D7A6"/>
      <path d="M160 86 L166 54" stroke="#6B5A3E" stroke-width="1.6"/>
      <path d="M146 58 Q166 40 186 52Z" fill="#C8312B"/><path d="M156 52 Q166 44 176 50" stroke="#fff" stroke-width="2" fill="none"/>`,

    // Yellow-to-white fade (NJ), no picture
    'nj-fade': `<defs><linearGradient id="njf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E27A"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="200" height="100" fill="url(#njf)"/>`,

    // Rising sun burst behind the serial (Ohio Sunburst)
    sunburst: `
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      ${Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI + (i / 8) * Math.PI;
        return `<path d="M100 74 L${(100 + 70 * Math.cos(a)).toFixed(1)} ${(74 + 70 * Math.sin(a)).toFixed(1)}" stroke="#F6C15A" stroke-width="6"/>`;
      }).join('')}
      <circle cx="100" cy="74" r="16" fill="#F6B246"/>
      <rect x="0" y="80" width="200" height="8" fill="#B3202A"/><rect x="0" y="88" width="200" height="12" fill="#1D3E8A"/>`,

    // Ohio Pride: word cloud with a red wing triangle
    'word-cloud': `
      <rect x="0" y="0" width="200" height="100" fill="#fff"/>
      <g font-family="Arial,sans-serif" font-size="7" fill="#B8C4D6">
        <text x="4" y="22">ROCK &amp; ROLL</text><text x="120" y="20">LAKE ERIE</text><text x="8" y="86">BUCKEYES</text>
        <text x="130" y="88">INVENTORS</text><text x="70" y="94">ASTRONAUTS</text><text x="60" y="16">PRESIDENTS</text>
      </g>
      <path d="M150 30 L196 52 L150 74Z" fill="#C8312B" opacity=".85"/>`,
    // ---------- Rhode Island (from licenseplates.cc references, Dec 2026) ----------
    // 2023 "Ocean" plate: pale aqua with a row of curling waves along the bottom, anchor top left
    'ri-2023': `
      <rect width="200" height="100" fill="#E6FAFD"/>
      <path d="M0 70 C8 62 18 62 22 68 C18 66 14 68 16 72 C20 76 28 74 32 68 C40 62 50 62 54 68 C50 66 46 68 48 72 C52 76 60 74 64 68 C72 62 82 62 86 68 C82 66 78 68 80 72 C84 76 92 74 96 68 C104 62 114 62 118 68 C114 66 110 68 112 72 C116 76 124 74 128 68 C136 62 146 62 150 68 C146 66 142 68 144 72 C148 76 156 74 160 68 C168 62 178 62 182 68 C178 66 174 68 176 72 C180 76 188 74 192 68 C196 64 200 64 200 64 L200 100 L0 100 Z" fill="#BDEFF8"/>
      <g fill="none" stroke="#1E2F6E" stroke-width="1.8" stroke-linecap="round"><circle cx="16" cy="7.5" r="1.6"/><path d="M16 9 V20 M12.5 11.5 H19.5 M10.5 16 Q11 20.5 16 20.5 Q21 20.5 21.5 16"/></g>`,

    // 1996 "wave" plate: white with one big gray curling wave, anchor top left
    'ri-1996': `
      <rect width="200" height="100" fill="#FFFFFF"/>
      <path d="M0 100 L0 88 C30 72 60 46 104 36 C134 30 158 34 170 42 C150 40 128 46 124 62 C120 78 140 86 160 80 C178 74 190 64 200 58 L200 100 Z" fill="#BFD4DF"/>
      <g fill="none" stroke="#1E2F6E" stroke-width="1.8" stroke-linecap="round"><circle cx="16" cy="7.5" r="1.6"/><path d="M16 9 V20 M12.5 11.5 H19.5 M10.5 16 Q11 20.5 16 20.5 Q21 20.5 21.5 16"/></g>`,

    // Atlantic Shark Institute: pale blue, a big gray great white swimming across, small sharks in the top corners
    'ri-shark': `
      <defs><linearGradient id="rishk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4FAFD"/><stop offset="1" stop-color="#CFE6F2"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#rishk)"/>
      <path d="M18 58 C40 40 80 34 120 38 C140 40 156 46 168 52 L186 40 L182 56 L192 70 L170 62 C150 70 120 74 90 72 C70 71 52 68 40 66 L30 74 L32 64 C26 62 20 60 18 58 Z" fill="#9AA7B2"/>
      <path d="M96 38 L104 22 L112 39 Z" fill="#8896A2"/>
      <path d="M24 60 C46 66 80 70 112 68 C130 67 150 64 166 60 C150 70 120 74 90 72 C66 71 44 67 24 60 Z" fill="#E8EEF2"/>
      <path d="M64 54 L76 62 L66 62 Z" fill="#8896A2"/><circle cx="34" cy="55" r="1.4" fill="#2B3440"/>
      <g fill="#2B3A55"><path d="M10 9 C16 6 24 6 30 9 L34 6 L33 10 L35 13 L30 11 C24 14 16 13 10 11 Z"/><path d="M190 9 C184 6 176 6 170 9 L166 6 L167 10 L165 13 L170 11 C176 14 184 13 190 11 Z"/></g>`,

    // Plum Beach Lighthouse: sunset sky, the dark "sparkplug" light on its caisson at left, dark band along the bottom
    'ri-plum': `
      <defs><linearGradient id="riplum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9EC3E6"/><stop offset=".5" stop-color="#F3D2B0"/><stop offset=".82" stop-color="#E9895A"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#riplum)"/>
      <rect x="0" y="74" width="200" height="10" fill="#5E7FA6"/>
      <path d="M6 76 q4 -2 8 0 t8 0 M60 79 q4 -2 8 0 t8 0 M140 77 q4 -2 8 0 t8 0" stroke="#C9DAEE" stroke-width="1" fill="none"/>
      <rect x="0" y="84" width="200" height="16" fill="#15233F"/>
      <path d="M10 78 L12 60 L40 60 L42 78 Z" fill="#3A3132"/>
      <rect x="8" y="57" width="36" height="3.5" fill="#2A2223"/>
      <path d="M15 57 L17 34 L35 34 L37 57 Z" fill="#7A2B22"/>
      <path d="M17 44 H35 M16 50 H36" stroke="#5A1E18" stroke-width="1"/>
      <rect x="21" y="39" width="3" height="4" fill="#F6E7B8"/><rect x="28" y="46" width="3" height="4" fill="#F6E7B8"/>
      <rect x="14" y="31" width="24" height="3" fill="#2A2223"/>
      <rect x="20" y="21" width="12" height="10" fill="#2A2223"/><rect x="22" y="23" width="8" height="6" fill="#FFE9A3"/>
      <path d="M19 21 Q26 13 33 21 Z" fill="#2A2223"/>`,

    // Wildlife Rehabilitators: woodland borders with a fox and a raccoon at left, an owl at right, green band at bottom
    'ri-wildlife': `
      <rect width="200" height="100" fill="#F7F4E6"/>
      <rect x="0" y="0" width="200" height="16" fill="#E9D36A"/>
      <path d="M0 0 H24 C20 20 22 50 26 82 H0 Z" fill="#3F6E3A"/>
      <path d="M200 0 H176 C180 20 178 50 174 82 H200 Z" fill="#3F6E3A"/>
      <path d="M6 0 L14 22 L2 22 Z M16 4 L22 26 L10 26 Z M182 2 L190 24 L178 24 Z M194 6 L199 26 L188 26 Z" fill="#2C5229"/>
      <rect x="15" y="20" width="3" height="62" fill="#6B4A2E"/><rect x="184" y="22" width="3" height="60" fill="#6B4A2E"/>
      <path d="M6 80 C6 68 10 62 16 60 L14 54 L18 57 L22 54 L22 61 C28 64 30 72 28 80 Z" fill="#D86A2A"/>
      <path d="M10 70 L16 75 L22 70" stroke="#fff" stroke-width="1.5" fill="none"/>
      <path d="M27 80 C31 81 33 77 32 73" stroke="#D86A2A" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="10" cy="44" rx="5" ry="4.5" fill="#8A8A8A"/><path d="M6 43 h8" stroke="#222" stroke-width="2.2"/>
      <ellipse cx="190" cy="44" rx="6" ry="8" fill="#9A7448"/><circle cx="187.5" cy="41" r="2" fill="#F5D77A"/><circle cx="192.5" cy="41" r="2" fill="#F5D77A"/>
      <circle cx="187.5" cy="41" r=".8" fill="#222"/><circle cx="192.5" cy="41" r=".8" fill="#222"/>
      <rect x="0" y="82" width="200" height="18" fill="#2E6B2F"/>`,

    // Rocky Point: purple-to-orange sunset, the tall white Rocky Point arch at left, gulls at right
    'ri-rocky': `
      <defs><linearGradient id="rirock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D8F0"/><stop offset=".45" stop-color="#C7A3C8"/><stop offset=".8" stop-color="#F08F5A"/><stop offset="1" stop-color="#F6C27A"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#rirock)"/>
      <path d="M8 100 L14 22 Q20 4 26 22 L32 100 L27 100 L22 30 Q20 24 18 30 L13 100 Z" fill="#FFFFFF" stroke="#D8D2E0" stroke-width=".6"/>
      <g stroke="#3A3550" stroke-width="1.3" fill="none" stroke-linecap="round">
        <path d="M160 22 q4 -4 8 0 q4 -4 8 0"/><path d="M178 34 q3 -3 6 0 q3 -3 6 0"/><path d="M150 40 q2.5 -2.5 5 0 q2.5 -2.5 5 0"/>
      </g>
      <rect x="0" y="90" width="200" height="10" fill="#3B3355" opacity=".55"/>`,

    // ---------- New Hampshire (from licenseplates.cc references, Dec 2026) ----------
    // Standard: pale sky with soft clouds, the Old Man of the Mountain granite profile at right over a green slope
    'nh-oldman': `
      <defs><linearGradient id="nhsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9D3EE"/><stop offset=".7" stop-color="#DCEEF8"/><stop offset="1" stop-color="#EAF4F8"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#nhsky)"/>
      <g fill="#fff" opacity=".75"><ellipse cx="40" cy="30" rx="26" ry="7"/><ellipse cx="58" cy="26" rx="16" ry="6"/><ellipse cx="120" cy="22" rx="22" ry="6"/><ellipse cx="30" cy="62" rx="30" ry="8"/><ellipse cx="140" cy="58" rx="18" ry="9"/><ellipse cx="160" cy="70" rx="22" ry="10"/></g>
      <path d="M200 6 L186 8 L182 16 L176 20 L178 26 L172 30 L176 34 L170 40 L174 44 L170 50 L176 56 L172 62 L180 66 L186 74 L200 72 Z" fill="#A9AAA0"/>
      <path d="M186 8 L182 16 L176 20 L178 26 L172 30 L176 34 L170 40 L174 44 L170 50 L176 56 L172 62 L180 66" stroke="#6F7268" stroke-width="1.4" fill="none" stroke-linejoin="round"/>
      <path d="M182 24 l6 -2 M180 38 l7 -1 M182 52 l6 1" stroke="#7E8178" stroke-width="1" fill="none"/>
      <path d="M128 100 C150 86 168 70 200 64 V100 Z" fill="#8CC2A6"/>
      <path d="M150 100 C166 90 180 80 200 78 V100 Z" fill="#6FAE8E"/>`,

    // Conservation "moose plate": lavender mountains, peach-and-white lake, a brown bull moose on a grassy shore at left
    'nh-moose': `
      <defs><linearGradient id="nhlake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE3CF"/><stop offset=".5" stop-color="#F4F4F6"/><stop offset="1" stop-color="#DDE3EE"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#nhlake)"/>
      <rect width="200" height="14" fill="#F7EADF"/>
      <path d="M0 26 L18 18 L34 22 L52 14 L74 22 L96 16 L120 22 L146 14 L170 22 L200 16 V32 H0 Z" fill="#A6A3CC"/>
      <path d="M0 32 H200 V36 H0 Z" fill="#C3C1DE"/>
      <g fill="#F6CFB0" opacity=".8"><ellipse cx="60" cy="46" rx="40" ry="3"/><ellipse cx="150" cy="52" rx="44" ry="3.5"/><ellipse cx="100" cy="64" rx="60" ry="3"/></g>
      <path d="M0 74 C16 70 30 74 40 80 C46 86 44 94 50 100 H0 Z" fill="#3F7A45"/>
      <path d="M2 80 q3 -7 6 0 M10 78 q3 -8 6 0 M20 80 q3 -7 6 0 M30 82 q3 -7 6 0" stroke="#2C5A31" stroke-width="1.4" fill="none"/>
      <g fill="#E9EEF0" stroke="#9AA6AE" stroke-width=".6"><ellipse cx="6" cy="86" rx="6" ry="3"/><ellipse cx="22" cy="90" rx="7" ry="3"/><ellipse cx="38" cy="94" rx="5" ry="2.4"/></g>
      <g fill="#5A3B22">
        <path d="M6 58 C5 50 9 46 16 45 C22 40 30 39 36 42 L42 44 C46 42 50 44 52 48 L58 52 C60 54 59 57 56 57 L50 56 C48 58 46 60 44 60 L42 64 L40 60 C38 62 32 63 28 62 L12 62 C8 62 6 60 6 58 Z"/>
        <path d="M11 60 L10 78 L13.5 78 L15 61 Z M18 61 L18 78 L21.5 78 L21.5 61 Z M31 61 L31 78 L34.5 78 L34.5 61 Z M37 60 L39 78 L42.5 78 L40.5 59 Z"/>
      </g>
      <path d="M20 46 C26 41 32 42 36 44" stroke="#3E2816" stroke-width="1.2" fill="none"/>
      <g fill="#B08F5E">
        <path d="M44 45 C40 44 34 42 32 38 L30 32 L33 35 L33 30 L36 34 L37 29 L39 34 L41 31 L42 37 C44 40 46 42 46 44 Z"/>
        <path d="M50 46 C54 43 60 42 62 38 L65 33 L62 35 L63 30 L60 34 L59 29 L57 34 L55 31 L54 37 C52 40 50 42 49 44 Z"/>
      </g>`,

    // Veteran: white with a waving US flag at left and a row of blue stars under VETERAN
    'nh-vet': `
      <rect width="200" height="100" fill="#fff"/>
      <g fill="#1F3FBF">${[...Array(18)].map((_, i) => `<circle cx="${30 + i * 8.2}" cy="27" r="1.3"/>`).join('')}</g>
      <path d="M12 46 L14 92" stroke="#2C3E70" stroke-width="1.6"/>
      <g transform="translate(14 46)">
        <path d="M0 0 C10 -4 20 6 34 2 L36 26 C22 30 12 20 2 24 Z" fill="#fff" stroke="#B9C0D0" stroke-width=".5"/>
        <path d="M0 3.4 C10 -0.6 20 9.4 34 5.4 M0.4 8 C10 4 20 14 34.4 10 M0.8 12.6 C10.4 8.6 20.4 18.6 34.8 14.6 M1.2 17.2 C10.8 13.2 20.8 23.2 35.2 19.2 M1.6 21.8 C11 17.8 21 27.8 35.6 23.8" stroke="#D8262F" stroke-width="2.2" fill="none"/>
        <path d="M0 0 C6 -2.4 11 0 16 2.4 L16.6 13 C11 10.6 6 8.6 0.8 10.4 Z" fill="#23308A"/>
      </g>`,

    // Older white plate (1987-1998 era): plain white, the round Old Man seal sits in the state name
    'nh-white': `
      <rect width="200" height="100" fill="#fff"/>
      <circle cx="78" cy="14" r="9" fill="#E3F0E8" stroke="#7DB394" stroke-width="1"/>
      <path d="M81 7 L77 9 L76 12 L73 14 L75 16 L73 19 L76 21 L77 22" stroke="#3F8A5E" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`,

    // State Parks: the standard Old Man plate with a green STATE PARKS badge at left
    get 'nh-parks'() { return this['nh-oldman'] + `<g transform="translate(8 34)"><rect width="22" height="34" rx="2" fill="#2F6E4E" stroke="#fff" stroke-width="1"/><rect x="2.5" y="2.5" width="17" height="15" fill="#fff"/><path d="M4 16 L8 8 L10 11 L13 5 L18 16 Z" fill="#2F6E4E"/><path d="M4 16 H18" stroke="#8CC7E6" stroke-width="2"/><text x="11" y="25" font-family="Arial Narrow,Arial,sans-serif" font-weight="700" font-size="6" fill="#fff" text-anchor="middle">STATE</text><text x="11" y="31.5" font-family="Arial Narrow,Arial,sans-serif" font-weight="700" font-size="6" fill="#fff" text-anchor="middle">PARKS</text></g>`; },

    // Moose plate with the STATE PARKS badge at right
    get 'nh-moose-parks'() { return this['nh-moose'] + `<g transform="translate(170 34)"><rect width="22" height="34" rx="2" fill="#2F6E4E" stroke="#fff" stroke-width="1"/><rect x="2.5" y="2.5" width="17" height="15" fill="#fff"/><path d="M4 16 L8 8 L10 11 L13 5 L18 16 Z" fill="#2F6E4E"/><path d="M4 16 H18" stroke="#8CC7E6" stroke-width="2"/><text x="11" y="25" font-family="Arial Narrow,Arial,sans-serif" font-weight="700" font-size="6" fill="#fff" text-anchor="middle">STATE</text><text x="11" y="31.5" font-family="Arial Narrow,Arial,sans-serif" font-weight="700" font-size="6" fill="#fff" text-anchor="middle">PARKS</text></g>`; },

    // ---------- Connecticut (from licenseplates.cc references, Dec 2026) ----------
    // Standard: blue fading to pale gray, little state outline top left
    'ct-std': `
      <defs><linearGradient id="ctstd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FAEDD"/><stop offset=".55" stop-color="#DCE8F4"/><stop offset="1" stop-color="#C9D3DF"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#ctstd)"/>
      <path d="M10 9 L29 8 L30 16 L26 16 L21 18.5 L15 20 L11 19.5 Z" fill="#1E3170"/>`,

    // Preserve the Sound: Saybrook Breakwater Light on rocks, water, marsh grass at right
    'ct-sound': `
      <defs><linearGradient id="ctsnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6DB6E6"/><stop offset=".7" stop-color="#E4F2FB"/><stop offset="1" stop-color="#E4F2FB"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#ctsnd)"/>
      <rect x="0" y="80" width="200" height="20" fill="#4E9FDA"/>
      <path d="M6 87 q5 -3 10 0 t10 0 M40 92 q5 -3 10 0 t10 0 M120 88 q5 -3 10 0 t10 0" stroke="#fff" stroke-width="1.3" fill="none" opacity=".8"/>
      <path d="M8 82 Q14 72 24 74 Q34 70 44 76 Q52 78 56 82 Z" fill="#3A3F45"/>
      <path d="M22 75 L24 38 L38 38 L40 75 Z" fill="#fff" stroke="#22262B" stroke-width="1.2"/>
      <path d="M23.4 48 H38.6 M23 60 H39" stroke="#C9CDD2" stroke-width="1"/>
      <rect x="20" y="34" width="22" height="4" fill="#22262B"/>
      <path d="M20 34 v-3 h22 v3" stroke="#22262B" stroke-width="1" fill="none"/>
      <rect x="25" y="20" width="12" height="11" fill="#22262B"/><rect x="27" y="22" width="8" height="7" fill="#F5E6A8"/>
      <path d="M24 20 Q31 12 38 20 Z" fill="#22262B"/><path d="M31 11 v3" stroke="#22262B" stroke-width="1.2"/>
      <rect x="29" y="62" width="4" height="7" fill="#22262B"/>
      <g stroke="#3E8E4A" stroke-width="1.6" fill="none" stroke-linecap="round">
        <path d="M172 92 Q170 70 164 52"/><path d="M178 92 Q178 66 174 44"/><path d="M184 92 Q186 70 192 52"/><path d="M188 92 Q194 76 198 66"/><path d="M168 92 Q164 80 156 70"/><path d="M181 92 Q181 72 184 56"/>
      </g>`,

    // United We Stand: sky fading to white, navy band along the bottom with flag-filled US maps
    'ct-uws': `
      <defs><linearGradient id="ctuws" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA7DD"/><stop offset=".72" stop-color="#FFFFFF"/></linearGradient>
        <pattern id="ctflag" width="20" height="2.4" patternUnits="userSpaceOnUse"><rect width="20" height="1.2" fill="#C8202A"/><rect y="1.2" width="20" height="1.2" fill="#fff"/></pattern></defs>
      <rect width="200" height="100" fill="url(#ctuws)"/>
      <rect x="0" y="80" width="200" height="20" fill="#16306E"/>
      <g id="ctusa"><path d="M6 84 L30 83 L33 86 L31 92 L27 95 L24 93 L14 94 L9 91 Z" fill="url(#ctflag)"/><rect x="6" y="83.5" width="9" height="4.5" fill="#1D3E91"/></g>
      <use href="#ctusa" x="160"/>`,

    // Caring for Pets: golden dog and orange cat sitting at left on green grass
    'ct-pets': `
      <defs><linearGradient id="ctpet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA7DD"/><stop offset=".7" stop-color="#FFFFFF"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#ctpet)"/>
      <path d="M0 80 L8 77 L16 79 L26 76 L40 78 L60 76 L90 78 L130 76 L170 78 L200 76 L200 96 L0 96 Z" fill="#22B14C"/>
      <path d="M9 80 C7 66 9 54 14 46 C15 42 17 40 20 39 L28 39 C31 44 33 54 33 66 L33 80 Z" fill="#E7BE6C" stroke="#9C7A3C" stroke-width="1"/>
      <path d="M13 80 V66 M19 80 V64" stroke="#9C7A3C" stroke-width="1"/>
      <ellipse cx="22" cy="30" rx="8" ry="8.5" fill="#E7BE6C" stroke="#9C7A3C" stroke-width="1"/>
      <ellipse cx="30" cy="33" rx="5.5" ry="3.8" fill="#F0CF86" stroke="#9C7A3C" stroke-width="1"/>
      <ellipse cx="34.6" cy="31.8" rx="1.8" ry="1.4" fill="#222"/>
      <path d="M17 24 C12 25 11 33 14 39 C17 38 18 32 18 27 Z" fill="#CF9C45" stroke="#9C7A3C" stroke-width="1"/>
      <circle cx="25" cy="27.5" r="1.2" fill="#222"/>
      <path d="M29 36.5 Q31 38.5 33 36.6" stroke="#7A3B2B" stroke-width=".9" fill="none"/>
      <path d="M17 40 Q23 43.5 29 40" stroke="#C0392B" stroke-width="2" fill="none"/>
      <path d="M28 80 C26 70 27 62 31 57 L30 50 L34 53.5 L39 53.5 L42 49.5 L42.5 57 C45.5 62 45.5 70 44 80 Z" fill="#F08A24" stroke="#A85A12" stroke-width="1"/>
      <path d="M33 66 L40 66 M32.5 71 L41 71" stroke="#fff" stroke-width="1.5"/>
      <circle cx="34.2" cy="58.5" r=".9" fill="#222"/><circle cx="39.4" cy="58.5" r=".9" fill="#222"/><path d="M36.2 61 l.6 .7 l.6 -.7" stroke="#222" stroke-width=".6" fill="none"/>
      <circle cx="8" cy="84" r="3.2" fill="#E03A2F"/><path d="M5 84 h6" stroke="#fff" stroke-width=".9"/>`,

    // Veteran: waving US flag on a pole at left, sky fading to white
    'ct-vet': `
      <defs><linearGradient id="ctvet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA7DD"/><stop offset=".72" stop-color="#FFFFFF"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#ctvet)"/>
      <rect x="9" y="22" width="2" height="66" fill="#6A6F76"/>
      <g>
        <path d="M11 24 C20 21 28 28 40 25 L40 52 C28 55 20 48 11 51 Z" fill="#fff"/>
        <g stroke="#C8202A" stroke-width="2.4" fill="none">
          <path d="M11 25.5 C20 22.5 28 29.5 40 26.5"/><path d="M11 31 C20 28 28 35 40 32"/><path d="M11 36.5 C20 33.5 28 40.5 40 37.5"/>
          <path d="M11 42 C20 39 28 46 40 43"/><path d="M11 47.5 C20 44.5 28 51.5 40 48.5"/>
        </g>
        <path d="M11 24 C15 22.6 19 23.2 23 24.6 L23 38 C19 36.6 15 36 11 37.4 Z" fill="#1D3E91"/>
      </g>`,

    // The Pizza State: standard look with a pepperoni slice at right
    'ct-pizza': `
      <defs><linearGradient id="ctpz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FAEDD"/><stop offset=".55" stop-color="#DCE8F4"/><stop offset="1" stop-color="#C9D3DF"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#ctpz)"/>
      <path d="M10 9 L29 8 L30 16 L26 16 L21 18.5 L15 20 L11 19.5 Z" fill="#1E3170"/>
      <path d="M152 26 L194 26 L173 80 Z" fill="#F6C543" stroke="#B9852A" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M150 22 Q172 16 196 22 L194 28 Q172 23 152 28 Z" fill="#D9924A" stroke="#9C5F25" stroke-width="1.2"/>
      <g fill="#C8312B"><circle cx="163" cy="36" r="4"/><circle cx="181" cy="37" r="4"/><circle cx="172" cy="51" r="3.6"/><circle cx="174" cy="66" r="2.6"/></g>
      <path d="M160 44 q2 4 0 8 M186 44 q-2 4 -1 7" stroke="#F9DE86" stroke-width="1.4" fill="none"/>`,

  };

  const EMBLEMS = {
    moose: `<path d="M8 30 V22 L6 16 L12 14 L14 20 H26 L30 14 L34 15 L32 22 V30 M14 26 V34 M26 26 V34" stroke="#1E4D2B" stroke-width="2.4" fill="none" stroke-linejoin="round"/>
      <path d="M6 16 L2 8 L6 10 L8 4 L10 10 L12 6 L12 14 M30 14 L32 6 L34 10 L36 4 L37 12 L39 9 L34 15" stroke="#1E4D2B" stroke-width="1.8" fill="none"/>
      <ellipse cx="20" cy="22" rx="10" ry="6" fill="#1E4D2B"/>`,
    tent: `<path d="M20 6 L36 34 H4Z" fill="#1E4D2B"/><path d="M20 18 L26 34 H14Z" fill="#DCEBF7"/>`,
    'moose-parks': `<ellipse cx="20" cy="20" rx="11" ry="7" fill="#1E4D2B"/><path d="M10 14 L4 6 M30 14 L36 6 M12 24v10 M28 24v10" stroke="#1E4D2B" stroke-width="2.4"/><path d="M28 34 L38 18" stroke="#3D7A47" stroke-width="2"/>`,
    maple: `<path d="M20 4 L23 12 L30 9 L27 17 L35 18 L28 24 L31 30 L22 27 L21 36 H19 L18 27 L9 30 L12 24 L5 18 L13 17 L10 9 L17 12Z" fill="#fff"/>`,
    falcon: `<path d="M4 22 Q12 10 22 14 Q28 8 36 10 Q30 14 30 18 Q26 26 16 28 Q10 28 4 22Z" fill="#3F4F5E"/><circle cx="31" cy="12" r="1.4" fill="#fff"/><path d="M33 12 l4 1 l-4 1Z" fill="#E8B12C"/>`,
    catamount: `<path d="M4 30 Q6 20 14 18 L28 18 L32 12 L35 13 L36 19 Q38 24 34 26 L32 30 M10 30 V24 M28 30 V25" stroke="#8A7356" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M4 30 Q0 22 6 16" stroke="#8A7356" stroke-width="2" fill="none"/>`,
    chickadee: `<ellipse cx="18" cy="22" rx="12" ry="9" fill="#E9E4DA"/><path d="M8 18 Q12 8 22 10 Q28 12 28 18Z" fill="#111"/><circle cx="23" cy="16" r="1.3" fill="#fff"/><path d="M28 17 l5 1 l-5 1Z" fill="#111"/><path d="M6 24 L0 30" stroke="#111" stroke-width="2.5"/><path d="M14 31 v5 M20 31 v5" stroke="#6B5A3E" stroke-width="1.4"/>`,
    'pine-star': `<path d="M14 4 L22 16 H18 L25 26 H20 L27 34 H1 L8 26 H3 L10 16 H6Z" fill="#1E5B3A"/><rect x="12.5" y="33" width="3" height="5" fill="#6B5A3E"/>${star(32, 10, 6, '#1D3E8A')}`,
    star: star(20, 20, 15, '#1D3E8A'),
    baseball: `<circle cx="20" cy="20" r="15" fill="#fff" stroke="#888" stroke-width="1.2"/><path d="M10 9 Q16 20 10 31 M30 9 Q24 20 30 31" stroke="#C8312B" stroke-width="1.6" fill="none" stroke-dasharray="2 1.5"/>`,
    football: `<ellipse cx="20" cy="20" rx="16" ry="10" fill="#7A4A26" transform="rotate(-30 20 20)"/><path d="M14 24 L26 16 M16 18 l2 3 M19 16 l2 3 M22 14 l2 3" stroke="#fff" stroke-width="1.4" transform="rotate(0 20 20)"/>`,
    maltese: `<path d="M20 20 L12 4 H28Z M20 20 L36 12 V28Z M20 20 L28 36 H12Z M20 20 L4 28 V12Z" fill="#C8312B"/><circle cx="20" cy="20" r="5" fill="#fff" stroke="#C8312B" stroke-width="1.5"/>`,
    bluebird: `<path d="M4 24 Q8 12 20 12 Q28 12 32 16 L38 16 L32 20 Q30 28 20 30 Q10 30 4 24Z" fill="#3E6FB8"/><path d="M14 24 Q20 30 28 24" fill="#E8925A"/><circle cx="27" cy="16" r="1.3" fill="#fff"/>`,
    owl: `<ellipse cx="20" cy="22" rx="11" ry="13" fill="#6B5A3E"/><path d="M10 12 L13 6 L16 11 M30 12 L27 6 L24 11" fill="#6B5A3E" stroke="#6B5A3E" stroke-width="2"/><circle cx="15.5" cy="18" r="4" fill="#F2C230"/><circle cx="24.5" cy="18" r="4" fill="#F2C230"/><circle cx="15.5" cy="18" r="1.6" fill="#111"/><circle cx="24.5" cy="18" r="1.6" fill="#111"/><path d="M18.5 22 L20 25 L21.5 22Z" fill="#E8B12C"/><path d="M2 36 H38" stroke="#4A3524" stroke-width="2.4"/>`,
    duck: `<path d="M6 26 Q8 18 18 20 L22 14 Q24 8 30 10 Q34 12 32 16 L37 17 L32 19 Q30 22 28 24 Q26 32 14 32 Q6 32 6 26Z" fill="#2F6B4F"/><circle cx="29" cy="13" r="1.2" fill="#fff"/>`,
    deer: `<path d="M10 34 V22 Q14 18 24 18 L28 12 L32 13 L31 20 Q30 24 28 24 V34 M14 24 V34" stroke="#6B5A3E" stroke-width="2.6" fill="none"/><path d="M28 12 L26 4 M28 12 L32 5 M30 8 L34 6" stroke="#6B5A3E" stroke-width="1.6"/>`,
    ribbon: `<path d="M20 6 Q12 6 14 16 L8 34 L14 32 L20 22 L26 32 L32 34 L26 16 Q28 6 20 6Z M20 10 Q16 10 17 15 L20 20 L23 15 Q24 10 20 10Z" fill="#7A4FA0" fill-rule="evenodd"/>`,
    badge: `<path d="M20 4 L34 10 V20 Q34 30 20 36 Q6 30 6 20 V10Z" fill="#1D3E8A"/>${star(20, 19, 7, '#F2C230')}`,
    'state-outline': `<path d="M6 12 L30 10 L34 14 L32 28 L10 30 L6 22Z" fill="none" stroke="#1D2F5C" stroke-width="2.2" stroke-linejoin="round"/>`,
    'wing-triangle': `<path d="M6 8 L36 20 L6 32Z" fill="#C8312B"/>`,
    flyer: `<path d="M4 14 h32 M4 22 h32 M8 14 v8 M32 14 v8 M36 18 h4" stroke="#1D2F5C" stroke-width="2"/>`,
    'flyer-backwards': `<path d="M4 14 h32 M4 22 h32 M8 14 v8 M32 14 v8 M4 18 h-4" stroke="#1D2F5C" stroke-width="2"/>`,
    // Red Sox: round red badge with a pair of socks (simplified, no lettering)
    'sox-badge': `<circle cx="20" cy="20" r="18" fill="#fff" stroke="#C8312B" stroke-width="2.4"/><circle cx="20" cy="20" r="12.5" fill="none" stroke="#C8312B" stroke-width="1.2"/><path d="M13 11 h6 v10 q0 4 -4 6 h-5 q-2 0 -2 -2 q0 -2 3 -3 l2 -2Z" fill="#C8312B"/><path d="M21 12 h6 v10 q0 4 -4 6 h-5 q-2 0 -2 -2 q0 -2 3 -3 l2 -2Z" fill="#B0272F"/><path d="M13 13 h6 M21 14 h6" stroke="#fff" stroke-width="1"/>`,
    sock: `<path d="M14 4 H26 V22 Q26 30 18 34 L8 34 Q4 34 4 30 Q4 26 10 24 L14 20Z" fill="#BD3039"/><path d="M14 8 H26 M14 11 H26" stroke="#fff" stroke-width="1.4"/>`,
  };

  return { SCENES, EMBLEMS };
})();
