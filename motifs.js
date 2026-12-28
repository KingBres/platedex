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
      <path transform="translate(-2 24) scale(.7)" d="M12 16 C14 30 20 44 30 54 C28 66 30 76 34 86 L44 86 C42 74 42 64 46 56 C54 50 62 48 72 50 C62 42 50 42 42 48 C36 40 26 28 12 16Z" fill="#141414"/>
      <path d="M30 88 q6 -5 12 0 q-6 3 -12 0Z" fill="#fff" transform="translate(-6 0)"/>
      <path transform="translate(-2 24) scale(.7)" d="M48 30 l4 -3 l3 3 M58 40 l3 -2 l3 2" stroke="#2A2A2A" stroke-width="1.4" fill="none"/>`,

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
      <g transform="translate(100 54) rotate(90) scale(.5 .62) translate(-94 -56)"><g fill="#E04A3A" opacity=".55">
        <ellipse cx="100" cy="56" rx="38" ry="13"/>
        <path d="M136 52 L160 44 L168 56 L160 68 L136 60Z"/>
        <path d="M64 50 L42 34 L28 30 L34 40 L44 42 L62 56Z"/>
        <path d="M64 62 L42 78 L28 82 L34 72 L44 70 L62 56Z"/>
        <path d="M26 26 q-8 4 -6 12 q6 -2 10 -6Z M26 86 q-8 -4 -6 -12 q6 2 10 6Z"/>
      </g>
      <path d="M70 50 q-20 -30 -60 -40 M70 62 q-20 30 -60 40" stroke="#E04A3A" stroke-width="1.6" fill="none"/></g>`,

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
      <g transform="translate(51 26) scale(.47 .56)"><path d="M18 58 C40 40 80 34 120 38 C140 40 156 46 168 52 L186 40 L182 56 L192 70 L170 62 C150 70 120 74 90 72 C70 71 52 68 40 66 L30 74 L32 64 C26 62 20 60 18 58 Z" fill="#9AA7B2"/>
      <path d="M96 38 L104 22 L112 39 Z" fill="#8896A2"/>
      <path d="M24 60 C46 66 80 70 112 68 C130 67 150 64 166 60 C150 70 120 74 90 72 C66 71 44 67 24 60 Z" fill="#E8EEF2"/>
      <path d="M64 54 L76 62 L66 62 Z" fill="#8896A2"/><circle cx="34" cy="55" r="1.4" fill="#2B3440"/></g>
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
      <circle cx="73" cy="14" r="7.5" fill="#E3F0E8" stroke="#7DB394" stroke-width="1"/>
      <path d="M75.5 8 L72.5 9.5 L72 12 L69.5 13.5 L71 15 L69.5 17.5 L72 19 L72.5 20.5" stroke="#3F8A5E" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`,

    // ---------- Vermont (from licenseplates.cc references, Dec 2026) ----------
    // Standard: green plate, thin white inner frame, a little white pine top left
    'vt-std': `
      <rect width="200" height="100" fill="#1F6B3A"/>
      <rect x="5" y="5" width="190" height="90" rx="4" fill="none" stroke="#fff" stroke-width="1.6"/>
      <path d="M16 8 L21 15 H18.5 L23 21 H19.5 L24 27 H8 L12.5 21 H9 L13.5 15 H11 Z" fill="#fff"/><rect x="15" y="27" width="2" height="3" fill="#fff"/>`,

    // Conservation plates: tan sky band, green mountain ridge, big green panel, blue band, animal at left
    'vt-deer': `
      <defs><linearGradient id="vtband" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C9A0"/><stop offset="1" stop-color="#FBF1E4"/></linearGradient></defs>
      <rect width="200" height="100" fill="#fff"/>
      <rect width="200" height="27" fill="url(#vtband)"/>
      <path transform="translate(0 5)" d="M0 27 L0 22 L14 19 L26 21 L40 17 L58 20 L72 18 L92 21 L110 16 L128 20 L146 17 L162 20 L180 18 L200 20 V27 Z" fill="#1F6B3A"/>
      <rect x="3" y="30" width="194" height="44" rx="3" fill="#1F6B3A"/>
      <rect x="0" y="74" width="200" height="26" fill="#1F55B8"/>
      <path d="M10 78 L12 62 C10 56 12 50 16 46 L14 40 C10 38 8 36 10 34 C14 36 16 36 18 36 L22 36 C24 36 26 36 30 34 C32 36 30 38 26 40 L24 46 C28 50 30 56 28 62 L30 78 Z" fill="#7A5634"/>
      <path d="M16 54 Q20 60 24 54 L24 66 Q20 70 16 66 Z" fill="#F3EEE4"/>
      <ellipse cx="20" cy="47" rx="3" ry="2.2" fill="#2A1C10"/>
      <circle cx="17" cy="42" r="1" fill="#111"/><circle cx="23" cy="42" r="1" fill="#111"/>
      <path d="M16 36 C12 30 8 26 6 20 M10 28 L5 26 M12 31 L8 32 M8 24 L10 18 M24 36 C28 30 32 26 34 20 M30 28 L35 26 M28 31 L32 32 M32 24 L30 18" stroke="#D8C7A4" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,

    'vt-loon': `
      <defs><linearGradient id="vtband" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C9A0"/><stop offset="1" stop-color="#FBF1E4"/></linearGradient></defs>
      <rect width="200" height="100" fill="#fff"/>
      <rect width="200" height="27" fill="url(#vtband)"/>
      <path transform="translate(0 5)" d="M0 27 L0 22 L14 19 L26 21 L40 17 L58 20 L72 18 L92 21 L110 16 L128 20 L146 17 L162 20 L180 18 L200 20 V27 Z" fill="#1F6B3A"/>
      <rect x="3" y="30" width="194" height="44" rx="3" fill="#1F6B3A"/>
      <rect x="0" y="74" width="200" height="26" fill="#1F55B8"/>
      <path d="M8 78 C6 66 10 56 18 52 C16 46 18 38 24 36 C30 34 36 38 38 42 L54 46 L38 48 C36 52 34 56 36 60 C40 66 42 72 40 78 Z" fill="#1A1E1F"/>
      <path d="M38 42 L54 46 L38 47 Z" fill="#2E3436"/>
      <circle cx="30" cy="41" r="1.4" fill="#C8202A"/>
      <path d="M20 54 l2 3 l2 -3 l2 3 l2 -3 l2 3" stroke="#fff" stroke-width="1.1" fill="none"/>
      <g fill="#fff"><circle cx="14" cy="66" r=".9"/><circle cx="18" cy="68" r=".9"/><circle cx="22" cy="66" r=".9"/><circle cx="16" cy="72" r=".9"/><circle cx="20" cy="74" r=".9"/><circle cx="24" cy="71" r=".9"/><circle cx="12" cy="74" r=".9"/></g>
      <path d="M16 60 Q24 58 32 62 Q28 70 30 78 H24 Q22 68 16 64 Z" fill="#E9ECEB"/>`,

    'vt-catamount': `
      <defs><linearGradient id="vtband" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2C9A0"/><stop offset="1" stop-color="#FBF1E4"/></linearGradient></defs>
      <rect width="200" height="100" fill="#fff"/>
      <rect width="200" height="27" fill="url(#vtband)"/>
      <path transform="translate(0 5)" d="M0 27 L0 22 L14 19 L26 21 L40 17 L58 20 L72 18 L92 21 L110 16 L128 20 L146 17 L162 20 L180 18 L200 20 V27 Z" fill="#1F6B3A"/>
      <rect x="3" y="30" width="194" height="44" rx="3" fill="#1F6B3A"/>
      <rect x="0" y="74" width="200" height="26" fill="#1F55B8"/>
      <path d="M6 78 C4 66 6 56 10 50 C8 44 10 38 14 34 L13 27 L18 31 C22 30 26 30 30 31 L35 27 L34 34 C38 38 40 44 38 50 C42 56 44 66 42 78 Z" fill="#B8865A"/>
      <path d="M17 46 Q24 52 31 46 Q30 54 24 56 Q18 54 17 46 Z" fill="#F0E2CC"/>
      <path d="M22 46 h4 l-2 2.4 z" fill="#3A2416"/>
      <path d="M17 40 l4 1.5 M31 40 l-4 1.5" stroke="#2A1C10" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M8 76 Q20 72 30 76 Q36 72 44 76" stroke="#8C603C" stroke-width="2" fill="none"/>`,

    // Champlain 400 special edition (2008-09): green top band, red stripe, logo at left, green box at right, blue band
    'vt-champlain': `
      <rect width="200" height="100" fill="#fff"/>
      <rect width="200" height="15" fill="#1F7A45"/><rect y="15" width="200" height="2.5" fill="#C8202A"/>
      <rect y="80" width="200" height="2.5" fill="#C8202A"/><rect y="82.5" width="200" height="17.5" fill="#1F55B8"/>
      <rect x="88" y="22" width="106" height="54" rx="3" fill="#1F7A45"/>
      <g font-family="Georgia,serif" font-weight="700" fill="#C8202A" font-size="14"><text x="4" y="34">4</text><text x="4" y="52">0</text><text x="4" y="70">0</text></g>
      <rect x="15" y="28" width="22" height="30" fill="#5AA0D8"/><path d="M15 50 L22 42 L28 47 L37 38 V58 H15 Z" fill="#3E8A4A"/><path d="M17 58 V52 h4 v6 M27 58 V50 h5 v8" fill="#C8202A"/>
      <g font-family="Arial,sans-serif" font-weight="700" font-size="6.6"><text x="39" y="36" fill="#1F55B8">VERMONT</text><text x="39" y="45" fill="#1F7A45">CELEBRATES</text><text x="39" y="54" fill="#1F55B8">CHAMPLAIN</text></g>`,

    // ---------- Maine (from licenseplates.cc references, Dec 2026) ----------
    // 2025 standard: white, navy border, the 1901 flag's blue star and green pine at left
    'me-2025': `
      <rect width="200" height="100" fill="#fff"/>
      <path d="M14 6 l2.4 5 5.4 .6 -4 3.6 1.2 5.4 -5 -2.8 -5 2.8 1.2 -5.4 -4 -3.6 5.4 -.6Z" fill="#1D2F6E"/>
      <path d="M22 28 L30 42 H26 L33 54 H28 L36 68 H30 L37 80 H7 L14 68 H8 L16 54 H11 L18 42 H14 Z" fill="#1E6A35"/>
      <rect x="20.5" y="80" width="3" height="10" fill="#5A4026"/>`,

    // Chickadee (1999-2024): white with a black-capped chickadee on a pine bough with a cone
    'me-chickadee': `
      <rect width="200" height="100" fill="#fff"/>
      <path d="M2 60 C14 56 26 58 40 70" stroke="#5A4026" stroke-width="2" fill="none"/>
      <g stroke="#3C7A45" stroke-width="1" fill="none">${[...Array(16)].map((_, i) => { const x = 4 + i * 2.2, y = 60 + i * .5; return `<path d="M${x} ${y} l-5 -8 M${x} ${y} l6 -7 M${x} ${y} l-6 7 M${x} ${y} l5 8"/>`; }).join('')}</g>
      <g fill="#B07A3E" stroke="#6E4824" stroke-width=".6">${[...Array(5)].map((_, r) => [...Array(3)].map((__, c) => `<ellipse cx="${20 + c * 4 - (r % 2) * 2}" cy="${70 + r * 4.5}" rx="2.4" ry="2"/>`).join('')).join('')}</g>
      <path d="M14 46 C12 38 16 28 24 26 C30 26 34 30 34 34 L40 35 L34 37 C32 44 26 48 20 48 Z" fill="#E9E4DA" stroke="#8A8478" stroke-width=".6"/>
      <path d="M22 26 C28 24 34 28 34 34 L22 34 Z" fill="#111"/>
      <path d="M26 38 L34 37 C33 41 30 43 26 42 Z" fill="#111"/>
      <path d="M14 46 C10 40 6 34 4 26 C10 30 14 36 18 40 Z" fill="#6E7378"/>
      <circle cx="29" cy="32" r="1.2" fill="#fff"/><path d="M18 48 l-2 10 M22 48 l0 10" stroke="#3A3A3A" stroke-width="1"/>`,

    // Loon "A Natural Treasure": reeds and pale hills on top, pale water, a loon swimming at bottom left
    'me-loon': `
      <rect width="200" height="100" fill="#fff"/>
      <path d="M0 30 C30 22 60 26 80 20 C110 12 150 14 200 22 V34 H0 Z" fill="#BFE3EC"/>
      <g stroke="#2E8A4A" stroke-width="1.4">${[...Array(22)].map((_, i) => `<path d="M${4 + i * 2.6} 36 l${(i % 3) - 1} -${10 + (i * 7) % 12}"/>`).join('')}${[...Array(16)].map((_, i) => `<path d="M${150 + i * 3} 34 l${(i % 3) - 1} -${8 + (i * 5) % 10}"/>`).join('')}</g>
      <rect y="34" width="200" height="54" fill="#E8F6F9"/>
      <path d="M0 74 C10 70 30 70 50 76" stroke="#9CCFE0" stroke-width="2" fill="none"/>
      <path d="M8 78 C8 70 18 66 34 68 L42 66 C40 60 44 56 50 56 C56 56 58 60 58 62 L68 64 L58 65 C56 68 52 70 50 72 C54 78 46 84 30 84 C18 84 8 84 8 78 Z" fill="#141819"/>
      <circle cx="53" cy="60" r="1.2" fill="#C8202A"/>
      <g fill="#fff">${[...Array(12)].map((_, i) => `<rect x="${14 + (i % 6) * 4}" y="${72 + Math.floor(i / 6) * 4}" width="1.6" height="1.6"/>`).join('')}</g>
      <path d="M44 68 l2 2 l2 -2 l2 2" stroke="#fff" stroke-width="1" fill="none"/>`,

    // Support Local Agriculture: orange-to-yellow sky, parent and child silhouettes on a green hill, farm at right
    'me-ag': `
      <defs><linearGradient id="meag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F07A1A"/><stop offset=".6" stop-color="#F8C21E"/><stop offset="1" stop-color="#FBE94A"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#meag)"/>
      <path d="M0 100 V64 C14 60 30 64 44 74 C70 82 120 74 160 70 C176 68 190 70 200 72 V100 Z" fill="#1F8A3A"/>
      <rect y="84" width="200" height="16" fill="#111"/>
      <g fill="#111"><circle cx="18" cy="38" r="3.2"/><path d="M14 42 h8 l2 14 h-2 l-1 18 h-2.4 l-.6 -12 l-.6 12 h-2.4 l-1 -18 h-2 Z"/>
      <circle cx="30" cy="52" r="2.4"/><path d="M27 55 h6 l1 9 h-1.4 l-.6 10 h-1.6 l-.4 -7 l-.4 7 h-1.6 l-.6 -10 h-1.4 Z"/><path d="M22 52 L27 57" stroke="#111" stroke-width="1.4"/></g>
      <path d="M170 70 V60 L176 54 L182 60 V70 Z M184 70 V56 h4 v14 Z" fill="#111"/>`,

    // Lighthouse Trust: a waving US flag across the plate, a white lighthouse at left
    'me-light': `
      <rect width="200" height="100" fill="#fff"/>
      <g opacity=".55">${[...Array(7)].map((_, i) => `<path d="M30 ${22 + i * 10} C80 ${16 + i * 10} 130 ${30 + i * 10} 200 ${20 + i * 10} V${25 + i * 10} C130 ${35 + i * 10} 80 ${21 + i * 10} 30 ${27 + i * 10} Z" fill="#D8262F"/>`).join('')}</g>
      <path d="M0 0 H70 V44 C40 42 20 46 0 50 Z" fill="#5B7BC0" opacity=".6"/>
      <g fill="#fff" opacity=".9">${[...Array(12)].map((_, i) => `<circle cx="${6 + (i % 6) * 11}" cy="${8 + Math.floor(i / 6) * 14 + (i % 2) * 5}" r="1.4"/>`).join('')}</g>
      <path d="M14 96 L18 30 L32 30 L36 96 Z" fill="#F4F2EC" stroke="#9A968C" stroke-width=".8"/>
      <rect x="15" y="26" width="20" height="4" fill="#2A2A2A"/><rect x="18.5" y="15" width="13" height="11" fill="#2A2A2A"/><rect x="20.5" y="17" width="9" height="7" fill="#FFE9A3"/>
      <path d="M17.5 15 Q25 7 32.5 15 Z" fill="#2A2A2A"/>
      <rect x="22" y="50" width="4" height="6" fill="#2A2A2A"/>`,

    // ---------- New York (from licenseplates.cc references, Dec 2026) ----------
    // Excelsior (2020): white, gold rules beside NEW YORK, Niagara Falls at bottom left, NYC skyline and Liberty at right
    'ny-excelsior': `
      <rect width="200" height="100" fill="#fff"/>
      <path d="M4 9 H58 M4 13 H58 M142 9 H196 M142 13 H196" stroke="#E7A93A" stroke-width="1.6"/>
      <path d="M0 100 V80 C6 78 10 74 14 76 L16 100 Z" fill="#1E3B6E"/>
      <g stroke="#9CC8E6" stroke-width="1.4">${[...Array(7)].map((_, i) => `<path d="M${15 + i * 2} 78 V96"/>`).join('')}</g>
      <path d="M14 90 C24 86 40 88 60 94 V100 H0 V94 Z" fill="#CFE2F0"/>
      <path d="M30 94 C34 88 44 88 52 92 C60 88 70 90 74 96 H30 Z" fill="#1E3B6E" opacity=".85"/>
      <path d="M132 96 V88 h4 v-6 h3 v6 h3 v-10 h4 v10 h3 v-4 h4 v4 h2 V96 Z M164 96 V84 h3 v-6 h1 v-4 h1 v4 h1 v6 h3 V96 Z M174 96 V86 h4 v-8 h3 v8 h3 v4 h4 V96 Z" fill="#1E3B6E"/>
      <path d="M151 96 V86 L150 82 L152 78 L153 72 L152 70 L155 70 L156 74 L158 78 L157 82 L156 86 V96 Z" fill="#1E3B6E"/><path d="M155 70 L156 64" stroke="#1E3B6E" stroke-width="1.2"/>
      <path d="M0 96 H200" stroke="#7FA9D0" stroke-width="1"/>`,

    // Empire Gold (2010): navy band on top with a gold curve, golden yellow body
    'ny-gold': `
      <rect width="200" height="100" fill="#F7B825"/>
      <rect width="200" height="22" fill="#14285C"/><path d="M0 22 Q100 28 200 22" stroke="#E7B43A" stroke-width="1.4" fill="none"/><rect y="94" width="200" height="6" fill="#14285C"/>`,

    // The Empire State (2001): white, navy top band with Niagara Falls and the NYC skyline, navy bottom band
    'ny-2001': `
      <defs><linearGradient id="ny01" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FA6D8"/><stop offset="1" stop-color="#1E3577"/></linearGradient></defs>
      <rect width="200" height="100" fill="#fff"/>
      <rect width="200" height="24" fill="url(#ny01)"/>
      <path d="M0 24 V14 C8 10 14 12 18 16 L22 24 Z" fill="#EAF2FA" opacity=".85"/>
      <path d="M150 24 V16 h5 v-4 h4 v6 h4 v-8 h2 v-6 h1 v-3 h1 v3 h1 v6 h2 v8 h4 v-3 h5 v6 h5 v-4 h6 v8 Z" fill="#14285C"/>
      <rect y="80" width="200" height="20" fill="#14285C"/>`,

    // Statue of Liberty plate (1986-2000): white with red stripes top and bottom and a red Statue of Liberty
    'ny-liberty': `
      <rect width="200" height="100" fill="#fff"/>
      <rect y="3" width="200" height="2.6" fill="#D8262F"/><rect y="93" width="200" height="2.6" fill="#D8262F"/>
      <g transform="translate(-78 0)" fill="none" stroke="#D8262F" stroke-width="1.6" stroke-linejoin="round" opacity=".9">
        <path d="M92 14 L94 8 L96 13 M96 13 L98 4 L101 4 L100 12"/>
        <path d="M100 24 C96 26 94 32 95 40 C96 52 94 66 92 84 H112 C110 66 108 52 108 40 C108 32 106 26 104 24 Z"/>
        <path d="M100 24 C98 20 99 16 102 16 C105 16 106 20 104 24 M98 17 L96 14 M102 15 V12 M106 17 L108 14"/>
        <path d="M104 26 L110 32 L108 44 M96 44 C100 50 104 54 108 56 M97 60 L107 62 M95 72 L110 74"/>
        <path d="M88 84 H116 V90 H88 Z"/>
      </g>`,

    // Volunteer Firefighter: navy band, white body, red Maltese cross at left
    'ny-vff': `
      <rect width="200" height="100" fill="#fff"/>
      <rect width="200" height="22" fill="#14285C"/><path d="M0 22 Q100 28 200 22" stroke="#E7B43A" stroke-width="1.4" fill="none"/><rect y="94" width="200" height="6" fill="#14285C"/>
      <g transform="translate(30 56)">
        <path d="M0 -22 C6 -22 8 -18 10 -12 C14 -16 20 -14 22 0 C20 14 14 16 10 12 C8 18 6 22 0 22 C-6 22 -8 18 -10 12 C-14 16 -20 14 -22 0 C-20 -14 -14 -16 -10 -12 C-8 -18 -6 -22 0 -22 Z" fill="#D8262F" stroke="#111" stroke-width="1.2"/>
        <circle r="10" fill="#F2C230" stroke="#111" stroke-width="1"/>
        <path d="M0 -6 L5 2 H-5 Z M-6 4 H6 V6 H-6 Z" fill="#111"/>
        <text x="-15" y="3.5" font-family="Arial,sans-serif" font-weight="700" font-size="9" fill="#fff" text-anchor="middle">F</text>
        <text x="15" y="3.5" font-family="Arial,sans-serif" font-weight="700" font-size="9" fill="#fff" text-anchor="middle">D</text>
      </g>`,

    // Yankees nod (not the team logo): navy band, white body with navy pinstripes, a baseball and bat at left
    'ny-pinstripes': `
      <rect width="200" height="100" fill="#fff"/>
      <g stroke="#1C2841" stroke-width=".7" opacity=".55">${[...Array(24)].map((_, i) => `<path d="M${4 + i * 8.4} 22 V94"/>`).join('')}</g>
      <rect width="200" height="22" fill="#14285C"/><path d="M0 22 Q100 28 200 22" stroke="#E7B43A" stroke-width="1.4" fill="none"/>
      <rect y="94" width="200" height="6" fill="#14285C"/>
      <path d="M12 82 L40 32" stroke="#B5844E" stroke-width="5" stroke-linecap="round"/><path d="M12 82 L17 73" stroke="#1C2841" stroke-width="5.4" stroke-linecap="round"/>
      <circle cx="30" cy="64" r="11" fill="#fff" stroke="#9AA3B0" stroke-width="1"/>
      <path d="M22 57 Q27 64 22 71 M38 57 Q33 64 38 71" stroke="#D8262F" stroke-width="1.3" fill="none" stroke-dasharray="1.8 1.2"/>`,

    // Conserve Open Space: navy band, pale sky, an eastern bluebird on a flowering dogwood branch at left
    'ny-bluebird': `
      <defs><linearGradient id="nybb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD9F2"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#nybb)"/>
      <rect width="200" height="22" fill="#14285C"/><path d="M0 22 Q100 28 200 22" stroke="#E7B43A" stroke-width="1.4" fill="none"/><rect y="94" width="200" height="6" fill="#14285C"/>
      <path d="M0 94 C14 80 26 70 44 60" stroke="#6B4A2E" stroke-width="3" fill="none"/>
      <g fill="#FFFFFF" stroke="#D6CCD8" stroke-width=".6">${[[8, 40], [16, 74], [4, 62], [24, 86]].map(([x, y]) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x + 4 * Math.cos(a * Math.PI / 180)}" cy="${y + 4 * Math.sin(a * Math.PI / 180)}" rx="3" ry="2.4" transform="rotate(${a} ${x + 4 * Math.cos(a * Math.PI / 180)} ${y + 4 * Math.sin(a * Math.PI / 180)})"/>`).join('')).join('')}</g>
      <g fill="#C9A23A">${[[8, 40], [16, 74], [4, 62], [24, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4"/>`).join('')}</g>
      <path d="M20 60 C22 48 30 40 42 38 C48 36 52 40 52 44 L58 45 L52 47 C50 54 44 58 38 58 L46 70 L34 62 C28 64 22 64 20 60 Z" fill="#2F64C8"/>
      <path d="M38 48 C42 52 46 52 50 48 C48 56 42 58 36 58 Z" fill="#D9793A"/>
      <path d="M24 52 C28 44 34 42 40 44" stroke="#1E4596" stroke-width="1.4" fill="none"/>
      <circle cx="47" cy="42" r="1.2" fill="#111"/>`,

    // ---------- New Jersey (from licenseplates.cc references, Dec 2026) ----------
    // Garden State: cream fading to soft yellow
    'nj-std': `<defs><linearGradient id="njy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBE8"/><stop offset=".45" stop-color="#FCEB9A"/><stop offset="1" stop-color="#F8E07A"/></linearGradient></defs><rect width="200" height="100" fill="url(#njy)"/>`,

    // Shore to Please: red-and-white lighthouse on a sandy point at left, blue water and gulls along the bottom
    'nj-shore': `<defs><linearGradient id="njy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBE8"/><stop offset=".45" stop-color="#FCEB9A"/><stop offset="1" stop-color="#F8E07A"/></linearGradient></defs><rect width="200" height="100" fill="url(#njy)"/>
      <rect y="82" width="200" height="18" fill="#A8D4EE"/>
      <path d="M0 84 C10 78 34 76 50 84 C40 88 20 90 0 90 Z" fill="#F1DDA8"/>
      <path d="M14 80 L17 40 L31 40 L34 80 Z" fill="#fff" stroke="#333" stroke-width=".8"/>
      <path d="M15.8 58 L17 40 L31 40 L32.2 58 Z" fill="#C8202A"/>
      <rect x="15" y="36" width="18" height="4" fill="#222"/><rect x="18" y="27" width="12" height="9" fill="#222"/><rect x="20" y="29" width="8" height="5" fill="#FFE9A3"/><path d="M17 27 Q24 19 31 27 Z" fill="#C8202A"/>
      <g stroke="#222" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M44 92 q3 -3 6 0 q3 -3 6 0"/><path d="M176 90 q3 -3 6 0 q3 -3 6 0"/><path d="M160 86 l3 6 l2 -7"/></g>`,

    // Liberty State Park: the Statue of Liberty and a row of flags at left, Ellis Island's red hall at right
    'nj-liberty': `<defs><linearGradient id="njy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBE8"/><stop offset=".45" stop-color="#FCEB9A"/><stop offset="1" stop-color="#F8E07A"/></linearGradient></defs><rect width="200" height="100" fill="url(#njy)"/>
      <path d="M0 86 C40 80 120 82 200 86 V100 H0 Z" fill="#8CC08A"/>
      <path d="M8 86 L14 70 H40 L46 86 Z" fill="#C67A5A"/><rect x="18" y="62" width="18" height="8" fill="#B5694A"/>
      <path d="M24 62 L25 38 L29 38 L30 62 Z" fill="#6FAF9A"/><path d="M26 38 L27 30 L28 38 Z M27 30 l-1 -6 l2 0 Z" fill="#6FAF9A"/><path d="M29 40 L33 30 L34 31 L30 41 Z" fill="#6FAF9A"/><circle cx="33.5" cy="28.5" r="1.6" fill="#F2C230"/>
      <g stroke="#555" stroke-width=".8">${[50, 62, 74].map((x) => `<path d="M${x} 86 V54"/>`).join('')}</g>
      <g>${[50, 62, 74].map((x) => `<rect x="${x}" y="54" width="9" height="6" fill="#fff"/><path d="M${x} 55 h9 M${x} 57 h9 M${x} 59 h9" stroke="#C8202A" stroke-width=".9"/><rect x="${x}" y="54" width="4" height="3" fill="#23308A"/>`).join('')}</g>
      <path d="M160 86 V72 h6 v-6 h4 v6 h14 v-6 h4 v6 h6 V86 Z" fill="#A6442E"/><path d="M166 66 l2 -5 l2 5 M184 66 l2 -5 l2 5" fill="#6FAF9A"/>`,

    // America 250 "Crossroads of the Revolution": sepia river crossing, a boat with a standing figure and a flag
    'nj-250': `
      <defs><linearGradient id="nj250" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9E4D6"/><stop offset=".6" stop-color="#D7DCE0"/><stop offset="1" stop-color="#9AA3A8"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#nj250)"/>
      <g fill="#4A4A4A">${[...Array(4)].map((_, i) => `<path transform="translate(${8 + i * 7} 7)" d="M0 -2.6 l.8 1.8 2 .2 -1.5 1.3 .4 2 -1.7 -1 -1.7 1 .4 -2 -1.5 -1.3 2 -.2Z"/>`).join('')}${[...Array(4)].map((_, i) => `<path transform="translate(${171 + i * 7} 7)" d="M0 -2.6 l.8 1.8 2 .2 -1.5 1.3 .4 2 -1.7 -1 -1.7 1 .4 -2 -1.5 -1.3 2 -.2Z"/>`).join('')}</g>
      <path d="M0 70 C40 66 80 72 130 68 C160 66 180 70 200 68 V100 H0 Z" fill="#7E8A90"/>
      <path d="M2 72 L60 70 L54 80 L8 80 Z" fill="#5A4636"/>
      <path d="M26 70 L26 40 M26 41 C34 38 40 44 48 41 L48 52 C40 55 34 49 26 52" stroke="#3A3A3A" stroke-width="1" fill="#C9C0AE"/>
      <path d="M34 70 V58 l2 -4 h4 l2 4 V70 Z" fill="#3A3A3A"/><circle cx="38" cy="51" r="2.6" fill="#3A3A3A"/>
      <g fill="#3A3A3A"><path d="M12 72 V62 h6 V72 Z"/><circle cx="15" cy="60" r="2.2"/><path d="M46 72 V64 h6 V72 Z"/><circle cx="49" cy="62" r="2.2"/></g>
      <path d="M8 66 L2 78 M54 68 L60 80" stroke="#3A3A3A" stroke-width="1.2"/>
      <g fill="#F2F2EE" opacity=".8"><path d="M70 74 l10 -2 l6 2 l-8 2Z M110 78 l12 -2 l6 2 l-10 2Z M150 72 l8 -2 l6 2 l-8 2Z"/></g>`,

    // Buff "N.J." plate (1959-1979): plain buff with black lettering
    'nj-buff': `<rect width="200" height="100" fill="#EED9A2"/><rect x="3" y="3" width="194" height="94" rx="4" fill="none" stroke="#1A1A1A" stroke-width="1.6"/>`,

    // ---------- Pennsylvania (from licenseplates.cc references, Dec 2026) ----------
    // visitPA (2004-now): white, navy top band with a keystone outline, yellow band along the bottom
    'pa-visit': `
      <rect width="200" height="100" fill="#fff"/>
      <rect width="200" height="22" fill="#1B3F87"/><rect y="80" width="200" height="20" fill="#F7C51E"/>
      <path d="M8 7 h14 l1.6 2.6 h-1.6 v4 h-12.4 v-4 h-1.6 Z" fill="none" stroke="#fff" stroke-width="1.3" transform="translate(0 1)"/>`,

    // Let Freedom Ring (America 250): white with a big soft gray Liberty Bell in the middle
    'pa-bell': `
      <rect width="200" height="100" fill="#fff"/>
      <g transform="translate(-62 10) scale(.85)"><g fill="#D9D6CE" stroke="#B5B0A4" stroke-width=".8">
        <rect x="94" y="16" width="12" height="5" rx="1.5"/>
        <path d="M86 26 C86 20 92 21 100 21 C108 21 114 20 114 26 C114 40 116 58 124 72 C124 76 76 76 76 72 C84 58 86 40 86 26 Z"/>
      </g>
      <path d="M98 40 L101 50 L98 58 L101 68" stroke="#8C877C" stroke-width="1" fill="none"/>
      <path d="M78 70 H122" stroke="#B5B0A4" stroke-width="1"/></g>`,

    // Conserve Wild Resources: golden sky fading to white, a saw-whet owl at right on pine boughs
    'pa-owl': `
      <defs><linearGradient id="paowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5B91E"/><stop offset=".55" stop-color="#FFF6D6"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#paowl)"/>
      <g stroke="#2E7A3A" stroke-width="1.3">${[...Array(60)].map((_, i) => { const x = 20 + i * 3, y = 92 - Math.sin(i / 6) * 4; return `<path d="M${x} ${y} l-3 -6 M${x} ${y} l3 -6"/>`; }).join('')}</g>
      <path d="M20 92 C80 84 140 96 200 86" stroke="#5A4026" stroke-width="2" fill="none"/>
      <path d="M168 88 C160 80 160 58 166 48 C164 40 168 32 178 30 C188 30 194 38 192 48 C198 58 198 80 190 88 Z" fill="#8A5E3A"/>
      <g fill="#F4EBDC"><circle cx="173" cy="42" r="6"/><circle cx="186" cy="42" r="6"/></g>
      <g fill="#F2C230"><circle cx="173" cy="42" r="3.4"/><circle cx="186" cy="42" r="3.4"/></g>
      <g fill="#111"><circle cx="173" cy="42" r="1.8"/><circle cx="186" cy="42" r="1.8"/></g>
      <path d="M178 46 l1.5 4 l1.5 -4 Z" fill="#2A2A2A"/>
      <g fill="#F4EBDC" opacity=".8">${[...Array(10)].map((_, i) => `<ellipse cx="${170 + (i % 4) * 5}" cy="${58 + Math.floor(i / 4) * 7}" rx="1.4" ry="2.4"/>`).join('')}</g>`,

    // Save Wild Animals: a tiger lying in deep green jungle
    'pa-tiger': `
      <defs><radialGradient id="pajg" cx=".3" cy=".4" r=".8"><stop offset="0" stop-color="#5E9A5A"/><stop offset="1" stop-color="#1E4A2A"/></radialGradient></defs>
      <rect width="200" height="100" fill="url(#pajg)"/>
      <g fill="#2E6A3A" opacity=".8">${[...Array(14)].map((_, i) => `<ellipse cx="${(i * 37) % 200}" cy="${(i * 23) % 70 + 10}" rx="10" ry="4" transform="rotate(${(i * 47) % 180} ${(i * 37) % 200} ${(i * 23) % 70 + 10})"/>`).join('')}</g>
      <path d="M96 100 C100 86 120 76 146 76 L160 72 C160 56 168 44 180 44 C192 44 200 52 200 60 V100 Z" fill="#E07A2A"/>
      <path d="M186 50 L180 40 L178 50 Z M196 50 L200 42 V52 Z" fill="#E07A2A"/>
      <path d="M176 64 C182 70 192 70 198 64 C196 74 190 78 186 78 C180 78 176 72 176 64 Z" fill="#F6EFE4"/>
      <g fill="#F2C230"><circle cx="181" cy="56" r="2"/><circle cx="193" cy="56" r="2"/></g>
      <g fill="#111"><circle cx="181" cy="56" r=".9"/><circle cx="193" cy="56" r=".9"/><path d="M185 64 h4 l-2 2.4 Z"/></g>
      <g stroke="#1A1A1A" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M110 86 q6 -6 4 -14 M124 82 q6 -6 4 -12 M138 80 q6 -6 4 -10 M152 78 q4 -6 2 -10 M168 50 q4 2 6 0 M186 48 v4 M176 46 q2 4 0 6 M198 48 q-2 4 0 6"/></g>`,

    // WWW.STATE.PA.US (1999-2004): blue sky fading down, yellow fading up, a tiny keystone in the middle
    'pa-www': `
      <defs><linearGradient id="pawww" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B3F87"/><stop offset=".25" stop-color="#9CC0E6"/><stop offset=".4" stop-color="#fff"/><stop offset=".72" stop-color="#fff"/><stop offset=".9" stop-color="#FBE48A"/><stop offset="1" stop-color="#F4B81A"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#pawww)"/>
      <path transform="translate(-120 -61) scale(2.2)" d="M97 50 h6 l1 2 h-1 v3 h-6 v-3 h-1 Z" fill="#1B3F87"/>`,

    // Keystone State (1987-1999): deep blue with a thin yellow inner border
    'pa-1987': `<rect width="200" height="100" fill="#1D3C9C"/><rect x="5" y="5" width="190" height="90" rx="4" fill="none" stroke="#F7C51E" stroke-width="2"/>`,

    // ---------- Ohio (from licenseplates.cc references, Dec 2026) ----------
    // Sunrise in Ohio (2021-now): blue sky into a yellow sunrise over green fields, a city, a barn, and the Wright Flyer up top
    'oh-sunrise': `
      <defs><linearGradient id="ohsr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FC6EE"/><stop offset=".5" stop-color="#E8F3F8"/><stop offset=".75" stop-color="#FCE58A"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#ohsr)"/>
      <circle cx="100" cy="82" r="18" fill="#F9CF3A"/>
      <g stroke="#F9CF3A" stroke-width="2" opacity=".7">${[...Array(9)].map((_, i) => { const a = Math.PI * (0.1 + i * 0.1); return `<path d="M${100 - Math.cos(a) * 22} ${82 - Math.sin(a) * 22} L${100 - Math.cos(a) * 34} ${82 - Math.sin(a) * 34}"/>`; }).join('')}</g>
      <path d="M0 100 V84 C40 78 70 82 100 84 C140 80 170 78 200 82 V100 Z" fill="#5FA84A"/>
      <g stroke="#E3C04A" stroke-width="1.2">${[...Array(10)].map((_, i) => `<path d="M${110 + i * 9} 100 L${140 + i * 6} 84"/>`).join('')}</g>
      <path d="M6 84 V74 h5 v-6 h4 v6 h3 v-12 h5 v12 h4 v-4 h5 v8 h4 v-10 h3 V84 Z" fill="#3E5A78" opacity=".85"/>
      <path d="M172 84 V74 L178 68 L184 74 V84 Z" fill="#B5352B"/>
      <g transform="translate(14 14)" stroke="#2A2A2A" stroke-width="1" fill="none"><path d="M0 0 H22 M0 5 H22"/><path d="M3 0 V5 M19 0 V5 M11 0 V5"/><path d="M22 2.5 H26"/></g>`,

    // Ohio Pride (2013-2021): a cloud of pale gray Ohio words, red banner on top
    'oh-pride': `
      <rect width="200" height="100" fill="#fff"/>
      <g font-family="Arial Narrow,Arial,sans-serif" font-weight="700" fill="#D6D6D6"><text x="-4" y="28" font-size="6">THE BUCKEYE STATE</text><text x="59.16" y="28" font-size="9">HEART OF IT ALL</text><text x="141.45999999999998" y="28" font-size="9">LAKE ERIE</text><text x="192.43999999999997" y="28" font-size="6">8 U.S. PRESIDENTS</text><text x="-4" y="36" font-size="7">INVENTORS</text><text x="36.54" y="36" font-size="9">HEARTLAND</text><text x="87.52" y="36" font-size="8">ROCK & ROLL</text><text x="142.56" y="36" font-size="9">CARDINAL</text><text x="188.32" y="36" font-size="5">PUT-IN-BAY</text><text x="-4" y="44" font-size="9">RIVER</text><text x="26.099999999999998" y="44" font-size="5">BEAUTIFUL OHIO</text><text x="70.69999999999999" y="44" font-size="8">GLACIAL GROOVES</text><text x="144.29999999999998" y="44" font-size="7">STEEL</text><text x="168.59999999999997" y="44" font-size="9">FIELDS</text><text x="-4" y="52" font-size="6">CITY</text><text x="13.919999999999998" y="52" font-size="6">ASTRONAUTS</text><text x="52.72" y="52" font-size="8">OHIO PRIDE</text><text x="103.12" y="52" font-size="9">BALANCE</text><text x="143.66" y="52" font-size="9">LADYBUG</text><text x="184.2" y="52" font-size="8">HOCKING HILLS</text><text x="-4" y="60" font-size="8">RED CARNATION</text><text x="60.31999999999999" y="60" font-size="6">DISCOVEROHIO.COM</text><text x="119.99999999999999" y="60" font-size="6">AMERICA'S</text><text x="155.32" y="60" font-size="6">STATE</text><text x="176.72" y="60" font-size="9">BASEBALL</text><text x="-4" y="68" font-size="8">THE BUCKEYE STATE</text><text x="78.88" y="68" font-size="5">HEART OF IT ALL</text><text x="126.38" y="68" font-size="5">LAKE ERIE</text><text x="156.48" y="68" font-size="6">8 U.S. PRESIDENTS</text><text x="-4" y="76" font-size="9">INVENTORS</text><text x="46.98" y="76" font-size="5">HEARTLAND</text><text x="77.08" y="76" font-size="7">ROCK & ROLL</text><text x="125.74" y="76" font-size="5">CARDINAL</text><text x="152.94" y="76" font-size="7">PUT-IN-BAY</text><text x="197.54" y="76" font-size="8">RIVER</text><text x="-4" y="84" font-size="9">BEAUTIFUL OHIO</text><text x="73.08" y="84" font-size="8">GLACIAL GROOVES</text><text x="146.68" y="84" font-size="8">STEEL</text><text x="173.88" y="84" font-size="8">FIELDS</text><text x="-4" y="92" font-size="9">CITY</text><text x="20.88" y="92" font-size="8">ASTRONAUTS</text><text x="71.28" y="92" font-size="6">OHIO PRIDE</text><text x="110.08" y="92" font-size="7">BALANCE</text><text x="142.5" y="92" font-size="5">LADYBUG</text><text x="166.8" y="92" font-size="5">HOCKING HILLS</text></g>
      <path d="M0 0 H200 V16 L100 26 L0 16 Z" fill="#C8202A"/>
      <rect x="2" y="2" width="196" height="96" rx="4" fill="none" stroke="#C8202A" stroke-width="1.6"/>`,

    // Beautiful Ohio (2009-2013): blue sky, a big white cloud, sun rays over green hills, skyline, barn, tree, and a biplane
    'oh-beautiful': `
      <defs><linearGradient id="ohbt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F86D8"/><stop offset=".5" stop-color="#BFE0F6"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#ohbt)"/>
      <path d="M0 62 C20 40 60 42 80 50 C100 40 140 44 150 56 C120 66 60 70 0 72 Z" fill="#fff"/>
      <g transform="translate(-40 0)" fill="#F8D23A" opacity=".85">${[...Array(6)].map((_, i) => `<path d="M140 92 L${92 + i * 14} 46 L${98 + i * 14} 46 Z"/>`).join('')}</g>
      <path d="M0 100 V88 C40 80 90 86 120 90 C150 82 180 84 200 86 V100 Z" fill="#3E8A3A"/>
      <path d="M10 88 V80 h4 v-4 h4 v4 h3 v-8 h4 v8 h4 v-4 h3 v6 Z M40 86 h40 v2 h-40 Z" fill="#555"/>
      <path transform="translate(-32 0)" d="M118 88 V80 L124 75 L130 80 V88 Z" fill="#B5352B"/>
      <path d="M190 90 V62" stroke="#6B4A2E" stroke-width="3"/><circle cx="188" cy="56" r="12" fill="#6FB43A"/><circle cx="198" cy="64" r="8" fill="#5FA032"/>
      <g transform="translate(166 22)" fill="#8A6A3A"><rect width="20" height="2"/><rect y="5" width="20" height="2"/><path d="M4 0 V7 M16 0 V7" stroke="#8A6A3A"/><path d="M20 3 h6" stroke="#8A6A3A" stroke-width="1.6"/></g>`,

    // Sunburst (2004-2009): red top band, white sunburst rising from pale clouds, blue and red stripes below
    'oh-sunburst': `
      <rect width="200" height="100" fill="#fff"/>
      <rect width="200" height="22" fill="#C8202A"/>
      <g stroke="#C9DDF0" stroke-width="2">${[...Array(13)].map((_, i) => { const a = Math.PI * (i / 12); return `<path d="M${100 - Math.cos(a) * 20} ${76 - Math.sin(a) * 20} L${100 - Math.cos(a) * 56} ${76 - Math.sin(a) * 56}"/>`; }).join('')}</g>
      <path d="M80 76 A20 20 0 0 1 120 76 Z" fill="none" stroke="#C9DDF0" stroke-width="2"/>
      <path d="M0 76 C30 70 60 74 100 72 C140 70 170 74 200 72 V80 H0 Z" fill="#E6EEF6"/>
      <rect y="80" width="200" height="3" fill="#C8202A"/><rect y="84" width="200" height="16" fill="#1F3FA8"/>`,

    // Ohio Bicentennial (2003-2004): red band with the years, white body, blue band at bottom, the bicentennial "Ohio" mark at left
    'oh-bicent': `
      <rect width="200" height="100" fill="#fff"/>
      <rect width="200" height="16" fill="#C8202A"/>
            <rect y="80" width="200" height="20" fill="#1F3FA8"/><rect y="78" width="200" height="2" fill="#C8202A"/>
      <text x="8" y="50" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="20" fill="#1F3FA8">Ohio</text>
      <path d="M6 56 C20 50 36 52 50 56" stroke="#C8202A" stroke-width="3" fill="none"/><path d="M6 60 C20 54 36 56 50 60" stroke="#1F3FA8" stroke-width="2" fill="none"/>`,

    // The Heart of It All (1991-1996): white, a small blue Ohio shape in the middle
    'oh-heart': `
      <rect width="200" height="100" fill="#fff"/>
      <path transform="translate(-101 -65) scale(2)" d="M97 58 L104 57 L105 63 L103 66 L98 66 L97 62 Z" fill="#1F3FA8"/>`,

    // ---------- Mid-Atlantic and Southeast batch 1: DE, MD, DC, VA, WV, NC, SC, GA (from licenseplates.cc references, Dec 2026) ----------
    'de-blue': `<rect width="200" height="100" fill="#1B2D5C"/><rect x="3" y="3" width="194" height="94" rx="4" fill="none" stroke="#E9B93A" stroke-width="1.6"/>`,
    'de-seal': `<rect width="200" height="100" fill="#1B2D5C"/><rect x="3" y="3" width="194" height="94" rx="4" fill="none" stroke="#E9B93A" stroke-width="1.6"/>
 <g transform="translate(30 54)"><path d="M-14 -16 h28 v18 q0 12 -14 16 q-14 -4 -14 -16 Z" fill="#F4E3B0" stroke="#E9B93A" stroke-width="1.4"/><path d="M-14 -4 h28" stroke="#3A7AC8" stroke-width="5"/><path d="M-8 6 q8 -6 16 0 v4 h-16 Z" fill="#8A5E3A"/><path d="M-6 -12 l3 -6 l3 6 Z M2 -12 l3 -6 l3 6 Z" fill="#3E7A3A"/>
 <circle cx="-20" cy="-4" r="3" fill="#C9A06A"/><path d="M-23 -1 h6 v16 h-6 Z" fill="#5A6A3A"/><circle cx="20" cy="-4" r="3" fill="#C9A06A"/><path d="M17 -1 h6 v16 h-6 Z" fill="#7A3A2A"/><path d="M-18 20 q18 6 36 0" stroke="#E9B93A" stroke-width="3" fill="none"/></g>`,
    'md-flag': `<rect width="200" height="100" fill="#fff"/>
 <defs><pattern id="mdck" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#F2C230"/><path d="M0 0 h5 v5 h-5 Z M5 5 h5 v5 h-5 Z" fill="#111"/></pattern>
 <pattern id="mdcr" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><path d="M4 0 h4 v4 h4 v4 h-4 v4 h-4 v-4 h-4 v-4 h4 Z" fill="#C8202A"/></pattern></defs>
 <path d="M0 86 C30 80 60 78 90 84 L90 100 H0 Z" fill="url(#mdck)"/><path d="M90 84 C120 90 150 80 200 82 V100 H90 Z" fill="url(#mdcr)"/>
 <path d="M0 86 C30 80 60 78 90 84 C120 90 150 80 200 82" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`,
    'md-www': `<rect width="200" height="100" fill="#fff"/>`,
    'md-bay': `<defs><linearGradient id="mdbay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EC3EC"/><stop offset=".4" stop-color="#D7EEF8"/><stop offset=".45" stop-color="#3E9AD0"/><stop offset="1" stop-color="#1D6FA8"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#mdbay)"/>
 <path d="M0 40 C40 30 80 26 120 34 L200 30" stroke="#E8EEF2" stroke-width="1.4" fill="none"/><path d="M30 44 V24 M90 40 V22" stroke="#E8EEF2" stroke-width="1.6"/><path d="M30 24 L0 40 M30 24 L60 36 M90 22 L60 36 M90 22 L120 34" stroke="#E8EEF2" stroke-width=".8"/>
 <g fill="#5E86B8" stroke="#2A4E7A" stroke-width=".6"><ellipse cx="26" cy="80" rx="12" ry="6"/><path d="M14 78 l-8 -6 M14 82 l-8 4 M38 78 l8 -6 M38 82 l8 4 M18 84 l-4 6 M34 84 l4 6"/><path d="M16 74 q-6 -8 -2 -10 q2 4 6 6 M36 74 q6 -8 2 -10 q-2 4 -6 6" fill="#E0662E"/></g>
 <g stroke="#fff" stroke-width=".8" opacity=".4"><path d="M60 50 l-20 50 M80 50 l-10 50 M100 50 v50 M120 50 l10 50"/></g>`,
    'md-heron': `<defs><linearGradient id="mdhr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#E4F2FA"/><stop offset="1" stop-color="#B5DDF2"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#mdhr)"/>
 <g transform="translate(19 2)" fill="none" stroke="#2F7FC8" stroke-width="1.6" stroke-linecap="round"><path d="M70 24 q8 -4 10 4 q0 8 -8 14 q-8 8 -4 16 q6 8 18 4 q8 -4 6 -12 l-12 -8"/><path d="M80 26 l14 -2"/><path d="M78 62 l-2 18 M84 62 l2 18"/></g>
 <g stroke="#2E7A3A" stroke-width="1.6">${[...Array(10)].map((_, i) => `<path d="M${4 + i * 3} 100 q${(i % 3) - 1} -14 ${(i % 2 ? 6 : -4)} -${20 + (i * 7) % 16}"/>`).join('')}${[...Array(10)].map((_, i) => `<path d="M${168 + i * 3} 100 q${(i % 3) - 1} -14 ${(i % 2 ? 6 : -4)} -${24 + (i * 7) % 20}"/>`).join('')}</g>
 <g fill="#6B4A2E"><rect x="176" y="40" width="3" height="10" rx="1.5"/><rect x="186" y="34" width="3" height="10" rx="1.5"/></g>`,
    'dc-tax': `<rect width="200" height="100" fill="#fff"/><rect y="20" width="200" height="1.8" fill="#C8202A"/><rect y="78" width="200" height="1.8" fill="#C8202A"/>
 <g fill="#C8202A"><path transform="translate(10 32)" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/><path transform="translate(16 32)" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/><path transform="translate(22 32)" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/><rect x="7" y="38" width="18" height="4"/><rect x="7" y="46" width="18" height="4"/></g>`,
    'dc-capital': `<rect width="200" height="100" fill="#fff"/><rect y="22" width="200" height="1.8" fill="#C8202A"/><rect y="76" width="200" height="1.8" fill="#C8202A"/>
 <g fill="#C8202A" opacity=".9"><path transform="translate(92 34)" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/><path transform="translate(100 34)" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/><path transform="translate(108 34)" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/><rect x="89" y="40" width="22" height="4"/><rect x="89" y="48" width="22" height="4"/></g>`,
    'va-std': `<rect width="200" height="100" fill="#fff"/>`,
    'va-scenic': `<defs><linearGradient id="vasc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8D8EE"/><stop offset=".6" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#vasc)"/>
 <path d="M0 74 C20 66 40 70 60 64 C80 58 100 66 120 62 C150 56 170 64 200 60 V80 H0 Z" fill="#A9C9E6"/>
 <path d="M0 80 C50 76 120 82 200 78 V84 H0 Z" fill="#7DC95A"/><path d="M0 84 C60 82 130 86 200 84 V88 H0 Z" fill="#F2E26A"/><path d="M0 88 H200 V92 H0 Z" fill="#8CCBEA"/>`,
    'va-bay': `<rect width="200" height="100" fill="#fff"/>
 <g stroke="#6FBE8A" stroke-width="1.2" fill="none">${[...Array(40)].map((_, i) => `<path d="M${30 + i * 4} 92 q${(i % 3) - 1} -14 ${(i % 2 ? 6 : -5)} -${18 + (i * 7) % 22}"/>`).join('')}</g>
 <g fill="#6FA8D8" stroke="#2A5A8A" stroke-width=".7"><ellipse cx="22" cy="74" rx="14" ry="8"/><path d="M8 72 l-6 -6 M8 76 l-6 4 M36 72 l6 -6 M36 76 l6 4 M12 66 q-4 -10 2 -12 q2 6 6 8 M32 66 q4 -10 -2 -12 q-2 6 -6 8"/></g>
 <ellipse cx="184" cy="88" rx="10" ry="5" fill="#E8E0D0" stroke="#9A907E"/>`,
    'va-cardinal': `<defs><linearGradient id="vacd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#E6F4FB"/><stop offset="1" stop-color="#A8D8EE"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#vacd)"/>
 <path d="M20 22 C50 14 80 18 110 12" stroke="#6B4A2E" stroke-width="2" fill="none"/>
 <g fill="#fff" stroke="#D0C8C0" stroke-width=".6">${[[50, 14], [72, 18], [94, 12]].map(([x, y]) => [0, 90, 180, 270].map((a) => `<ellipse cx="${x + 4 * Math.cos(a * Math.PI / 180)}" cy="${y + 4 * Math.sin(a * Math.PI / 180)}" rx="3.4" ry="2.6" transform="rotate(${a} ${x + 4 * Math.cos(a * Math.PI / 180)} ${y + 4 * Math.sin(a * Math.PI / 180)})"/>`).join('')).join('')}</g>
 <path d="M10 46 C10 34 18 26 28 26 L32 18 L36 28 C40 32 40 40 36 46 L46 50 L34 52 C30 62 20 66 12 62 L4 72 L8 58 Z" fill="#C8202A"/><path d="M28 32 l6 2 l-4 4 Z" fill="#111"/><path d="M34 34 l5 1 l-4 3 Z" fill="#E8922A"/>`,
    'wv-std': `<rect width="200" height="100" fill="#fff"/><rect width="200" height="24" fill="#1B2D6E"/><rect y="24" width="200" height="2.4" fill="#E9B93A"/>
 <g stroke="#1B2D6E" stroke-width="1.4"><path d="M0 86 H44 M156 86 H200 M0 90 H44 M156 90 H200"/></g><g stroke="#E9B93A" stroke-width="1.4"><path d="M0 88 H44 M156 88 H200"/></g>`,
    'wv-bear': `<defs><linearGradient id="wvbr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF2EE"/><stop offset=".5" stop-color="#C9D6C4"/><stop offset="1" stop-color="#9CB08E"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#wvbr)"/>
 <path d="M60 60 C90 50 120 56 150 50 C170 46 190 52 200 50 V100 H60 Z" fill="#B88A8A" opacity=".35"/>
 <path d="M6 70 C4 54 10 42 20 38 C22 30 28 26 34 28 L38 24 L40 30 C44 32 46 38 42 42 C48 50 50 62 46 72 L44 88 H38 L36 76 L22 78 L20 90 H14 L14 76 C8 76 6 74 6 70 Z" fill="#141414"/>
 <path d="M24 88 C22 80 26 74 32 74 L36 70 L38 76 C42 80 42 86 40 92 H26 Z" fill="#1E1E1E"/><circle cx="36" cy="32" r=".9" fill="#fff"/>`,
    'nc-flight': `<rect width="200" height="100" fill="#fff"/>
 <g stroke="#3A88C8" stroke-width="1" fill="none" opacity=".8">${[...Array(46)].map((_, i) => `<path d="M${i * 4.4} 92 q${(i % 3) - 1} -8 ${(i % 2 ? 3 : -3)} -${10 + (i * 7) % 12}"/>`).join('')}</g>
 <g transform="translate(164 4) scale(.62)" stroke="#3A88C8" stroke-width="1.1" fill="#CFE6F6"><rect x="0" y="6" width="44" height="3"/><rect x="0" y="14" width="44" height="3"/><path d="M8 9 v5 M22 9 v5 M36 9 v5" fill="none"/><path d="M-8 10 h8 M44 11 h6" fill="none"/></g>`,
    'nc-freedom': `<rect width="200" height="100" fill="#fff"/><rect y="74" width="200" height="1.6" fill="#7EC3EC"/>
 <g transform="translate(-30 70) scale(.5)"><path d="M70 14 C90 10 110 12 130 4 C120 14 100 20 80 20 Z" fill="#C9A06A" stroke="#8A6A3A" stroke-width=".8"/><path d="M76 18 L130 4" stroke="#8A6A3A" stroke-width="1"/></g>`,
    'sc-palmetto': `<defs><linearGradient id="scsun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F4E9C"/><stop offset=".25" stop-color="#9CC0E6"/><stop offset=".45" stop-color="#fff"/><stop offset=".62" stop-color="#FBD9A8"/><stop offset=".85" stop-color="#F07A1A"/><stop offset="1" stop-color="#1F4E9C"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#scsun)"/>
 <path d="M98 88 L100 50 L102 88 Z" fill="#1F3A6E"/>
 <g fill="#1F3A6E">${[...Array(9)].map((_, i) => `<ellipse cx="100" cy="44" rx="11" ry="3" transform="rotate(${i * 20} 100 48)"/>`).join('')}</g>
 <path transform="translate(-76 -4)" d="M96 26 a6 6 0 1 0 8 -6 a5 5 0 1 1 -8 6 Z" fill="#fff"/>
 <path d="M0 88 C40 84 80 86 200 86 V92 H0 Z" fill="#1F3A6E"/>`,
    'sc-plain': `<rect width="200" height="100" fill="#fff"/><rect y="9" width="200" height="1.8" fill="#1F3A8E"/><rect y="12" width="200" height="1.4" fill="#C8202A"/>`,
    'sc-smiling': `<defs><linearGradient id="scsm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F86D8"/><stop offset=".3" stop-color="#9CD3F2"/><stop offset=".5" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#9CD3F2"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#scsm)"/>
 <path d="M99 78 L100 50 L101 78 Z" fill="#8A3A2A"/><g fill="#2E9A3A">${[...Array(8)].map((_, i) => `<ellipse cx="100" cy="46" rx="10" ry="3" transform="rotate(${i * 22.5} 100 49)"/>`).join('')}</g>`,
    'ga-peach': `<defs><linearGradient id="gapc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FB3E6"/><stop offset=".4" stop-color="#fff"/><stop offset=".7" stop-color="#FBE3C0"/><stop offset="1" stop-color="#F4B26A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#gapc)"/>
 <path d="M0 90 C40 84 120 84 200 88 V100 H0 Z" fill="#6FAF3A"/>
 <path d="M8 26 C14 18 24 14 34 16 C44 14 50 20 52 26" stroke="#6B4A2E" stroke-width="2" fill="none"/><g fill="#5FA032"><ellipse cx="16" cy="18" rx="8" ry="5"/><ellipse cx="34" cy="12" rx="9" ry="5"/><ellipse cx="48" cy="20" rx="7" ry="4"/></g>
 <g fill="#F29A3A"><circle cx="14" cy="88" r="7"/><circle cx="24" cy="92" r="6"/><circle cx="184" cy="88" r="7"/></g>`,
    'ga-peach2': `<rect width="200" height="100" fill="#fff"/>
 <circle cx="100" cy="54" r="15" fill="#F5962A"/><path d="M100 40 C96 48 96 60 100 68" stroke="#D9741A" stroke-width="1.4" fill="none"/>
 <path d="M101 40 C104 32 112 30 118 32 C114 38 108 40 101 40 Z" fill="#3E8A2E"/>`,
    'ga-www': `<defs><linearGradient id="gaww" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A9A9A"/><stop offset=".35" stop-color="#E6E6E6"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#gaww)"/>
 <circle cx="100" cy="54" r="15" fill="none" stroke="#F5962A" stroke-width="3.4"/><path d="M95 46 h9 l2 6 l-3 10 h-8 Z" fill="#9A9A9A"/><path d="M101 38 C104 32 110 30 114 32 C110 36 106 38 101 38 Z" fill="#3E8A2E"/>`,
    'ga-eagle': `<rect width="200" height="100" fill="#fff"/>
 <g fill="#1F3FA8"><path d="M0 30 L30 30 L30 46 L0 52 Z"/></g><g stroke="#C8202A" stroke-width="3"><path d="M0 58 C10 56 20 54 30 52 M0 66 C10 64 20 62 30 60 M0 74 C10 72 20 70 32 68"/></g>
 <g fill="#fff">${[...Array(6)].map((_, i) => `<circle cx="${5 + (i % 3) * 9}" cy="${35 + Math.floor(i / 3) * 8}" r="1.4"/>`).join('')}</g>
 <path d="M22 98 C16 80 20 56 34 46 C40 40 50 40 56 46 L64 50 L56 54 C54 60 50 64 46 66 C52 74 50 88 46 98 Z" fill="#6B4A2E"/>
 <path d="M30 56 C34 44 44 40 54 44 L62 50 L54 54 C46 56 40 60 30 62 Z" fill="#F6F2EA"/><path d="M58 48 L66 50 L60 54 Z" fill="#E9B93A"/><circle cx="50" cy="48" r="1.2" fill="#111"/>`,

    // ---------- Southeast and Midwest batch 2: FL, AL, MS, TN, KY, IN, IL, MI (from licenseplates.cc references, Dec 2026) ----------
    'fl-orange': `<rect width="200" height="100" fill="#fff"/>
 <path transform="translate(20 16) scale(.8)" d="M70 20 H118 L120 26 L106 30 L104 28 L90 28 L86 26 L72 27 Z M104 28 C114 34 122 46 126 58 C130 70 128 82 122 88 C116 84 112 76 108 68 C104 60 102 44 98 36 C96 32 100 30 104 28 Z" fill="#2E8A5A"/>
 <ellipse cx="100" cy="56" rx="7" ry="9" fill="#F5962A" stroke="#C86E14" stroke-width=".8"/><ellipse cx="97.5" cy="52" rx="1.6" ry="2.4" fill="#FFC47A"/>
 <path d="M100 47 q-1 -4 1 -6" stroke="#2E6A3A" stroke-width="1.4" fill="none"/><path d="M101 44 q6 -6 11 -2 q-5 4 -11 2 Z" fill="#2E8A5A"/>`,
    'fl-manatee': `<defs><linearGradient id="flmn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2EFA0"/><stop offset=".25" stop-color="#9CCBEA"/><stop offset="1" stop-color="#2E7FC8"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#flmn)"/>
 <g fill="#fff" opacity=".35">${[...Array(7)].map((_, i) => `<path d="M100 20 L${20 + i * 27} 100 L${30 + i * 27} 100 Z"/>`).join('')}</g>
 <path d="M60 54 C60 40 74 34 92 36 C112 38 126 46 134 58 C142 54 150 56 152 62 C146 68 138 68 132 66 C120 74 96 78 78 72 C66 68 60 62 60 54 Z" fill="#9AA3A8"/>
 <circle cx="70" cy="48" r="1.4" fill="#2A2A2A"/><path d="M78 64 q4 8 10 8 M100 70 q2 6 8 6" stroke="#7E868A" stroke-width="2" fill="none"/>
 <g stroke="#3E8A4A" stroke-width="1.6">${[...Array(8)].map((_, i) => `<path d="M${6 + i * 3} 100 q${i % 2 ? 4 : -4} -10 0 -${16 + (i * 5) % 10}"/><path d="M${170 + i * 3} 100 q${i % 2 ? 4 : -4} -10 0 -${16 + (i * 5) % 10}"/>`).join('')}</g>`,
    'fl-panther': `<defs><radialGradient id="flpn" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#6A5A3A"/><stop offset="1" stop-color="#2A2416"/></radialGradient></defs>
 <rect width="200" height="100" fill="url(#flpn)"/>
 <g stroke="#7AA04A" stroke-width="1.4">${[...Array(16)].map((_, i) => { const a = Math.PI * (0.9 + i / 15 * 1.2); return `<path d="M160 60 L${160 + Math.cos(a) * 40} ${60 + Math.sin(a) * 40}"/>`; }).join('')}</g>
 <path d="M10 92 C10 74 16 62 28 58 L30 48 L34 54 C40 52 46 52 52 56 L58 48 L58 58 C62 62 62 70 56 74 L70 76 C80 78 86 84 86 92 Z" fill="#B88A5A"/>
 <path d="M34 66 C38 72 46 72 50 66 C48 74 44 76 42 76 C38 76 36 72 34 66 Z" fill="#E8D8C0"/><g fill="#2A2A2A"><circle cx="38" cy="62" r="1.2"/><circle cx="48" cy="62" r="1.2"/><path d="M41 68 h4 l-2 2 Z"/></g>`,
    'al-sunset': `<defs><linearGradient id="alss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE6A0"/><stop offset=".55" stop-color="#F7C36A"/><stop offset=".75" stop-color="#F0A64A"/><stop offset=".76" stop-color="#2E4E7A"/><stop offset="1" stop-color="#1E3A5E"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#alss)"/>
 <g fill="#9A8A9A" opacity=".55"><ellipse cx="60" cy="56" rx="40" ry="10"/><ellipse cx="90" cy="48" rx="26" ry="10"/><ellipse cx="150" cy="58" rx="30" ry="8"/></g>
 <circle cx="104" cy="70" r="9" fill="#FCE58A"/><path d="M74 82 h60" stroke="#FCE58A" stroke-width="1.4" opacity=".7"/>
 <g stroke="#4A3A2A" stroke-width="1.6">${[...Array(9)].map((_, i) => `<path d="M${4 + i * 5} ${100 - i * 2} V${78 - i * 2}"/>`).join('')}</g><path d="M2 84 L46 70 M2 90 L46 76" stroke="#4A3A2A" stroke-width=".8"/>
 <path d="M168 82 q12 -12 24 0 Z" fill="#C8202A"/><path d="M180 82 v16" stroke="#555" stroke-width="1"/>`,
    'al-hills': `<defs><linearGradient id="alhl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2E8A8"/><stop offset=".4" stop-color="#E8E4B8"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#alhl)"/><circle cx="14" cy="34" r="7" fill="#FFF6D0"/>
 <path d="M0 50 C30 40 60 46 90 42 C120 38 160 46 200 40 V100 H0 Z" fill="#9AB06A"/>
 <path d="M0 62 C40 54 70 60 110 56 C150 52 170 58 200 54 V100 H0 Z" fill="#6E9A4A"/>
 <path d="M0 76 C40 70 80 74 120 72 C150 70 180 74 200 72 V100 H0 Z" fill="#4E7A3A"/>
 <path d="M0 88 C60 84 140 86 200 86 V100 H0 Z" fill="#3E78B0"/>`,
    'ms-blues': `<rect width="200" height="100" fill="#fff"/>
 <g fill="#A9CDEE" opacity=".8">${[...Array(18)].map((_, i) => { const a = Math.PI * (i / 17); return `<path d="M100 90 L${100 - Math.cos(a - .03) * 120} ${90 - Math.sin(a - .03) * 120} L${100 - Math.cos(a + .03) * 120} ${90 - Math.sin(a + .03) * 120} Z"/>`; }).join('')}</g>
 <circle cx="100" cy="62" r="16" fill="#fff" stroke="#6FA0D0" stroke-width="1.4"/>
 <path d="M96 48 h8 v8 c6 2 8 8 6 12 c-2 4 -6 6 -10 6 c-4 0 -8 -2 -10 -6 c-2 -4 0 -10 6 -12 Z" fill="#6FA0D0"/><path d="M100 48 V30" stroke="#6FA0D0" stroke-width="2.4"/>`,
    'ms-black': `<rect width="200" height="100" fill="#111"/>`,
    'sc-liberty': `<rect width="200" height="100" fill="#fff"/>
 <rect x="0" y="22" width="200" height="2.2" fill="#C8202A"/>
 <path d="M6 96 L10 40 L58 40 L54 96 Z" fill="#C8202A"/>
 <path d="M12 30 L14 92" stroke="#6B4A2E" stroke-width="2.4"/>
 <path d="M14 32 C26 28 38 36 52 31 L50 62 C38 66 26 58 14 62 Z" fill="#1F3F8F"/>
 <path d="M20 40 a5 5 0 1 0 7 -5 a4 4 0 1 1 -7 5 Z" fill="#fff"/>
 <text x="33" y="57" font-family="Georgia,serif" font-weight="700" font-size="6.4" fill="#fff" text-anchor="middle" transform="rotate(-6 33 57)">LIBERTY</text>
 <circle cx="40" cy="70" r="4.5" fill="#F2D3B0" stroke="#151515" stroke-width=".8"/>
 <path d="M35 68 L40 63 L45 68 Z" fill="#151515"/>
 <path d="M33 96 L35 76 C38 74 42 74 45 76 L47 96 Z" fill="#1F3F8F" stroke="#151515" stroke-width=".8"/>
 <path d="M36 78 L22 64" stroke="#F2D3B0" stroke-width="3" stroke-linecap="round"/>
 <path d="M38 80 L44 96" stroke="#fff" stroke-width="1.6"/>`,
    'sc-finer': `<rect width="200" height="100" fill="#fff"/>
 <path d="M0 0 H200 V22 L188 19 L176 12 L166 17 L156 9 L146 14 L136 8 L124 15 L112 11 L100 17 L88 10 L76 15 L64 9 L52 14 L40 8 L28 13 L18 10 L8 16 L0 14 Z" fill="#3E9A5A"/>
 <path d="M0 14 L8 16 L18 10 L28 13 L40 8 L52 14 L64 9 L76 15 L88 10 L100 17 L112 11 L124 15 L136 8 L146 14 L156 9 L166 17 L176 12 L188 19 L200 22 V24 H0 Z" fill="#2C7A44"/>
 <path d="M0 100 V90 C30 86 60 92 100 88 C140 85 170 90 200 86 V100 Z" fill="#43B05C"/>
 <g stroke="#3A9E50" stroke-width="1.6" fill="none" stroke-linecap="round">${[[8,60],[18,64],[26,58],[40,66],[58,62],[76,68],[132,64],[150,60],[164,66],[176,58],[190,63]].map(([x, y]) => `<path d="M${x} 90 Q${x - 3} ${(y + 90) / 2} ${x - 6} ${y}"/><path d="M${x + 2} 90 Q${x + 5} ${(y + 92) / 2} ${x + 9} ${y + 6}"/>`).join('')}</g>
 <g fill="#5BC06E">${[[6,58],[38,64],[148,58],[174,56],[188,61]].map(([x, y]) => `<ellipse cx="${x - 5}" cy="${y}" rx="1.6" ry="4" transform="rotate(-20 ${x - 5} ${y})"/>`).join('')}</g>`,
    'sc-hope': `<defs><linearGradient id="schp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2E6B"/><stop offset=".42" stop-color="#7C8DB8"/><stop offset=".62" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#schp)"/>
 <g fill="#1B2E6B" opacity=".3"><path d="M98 80 C99 66 99 54 100 42 L102 42 C102 54 102 66 103 80 Z"/>
 ${[-60, -35, -12, 12, 35, 60].map((a) => `<path transform="translate(101 42) rotate(${a})" d="M0 0 C-5 -6 -6 -14 -2 -20 C0 -14 2 -7 0 0 Z"/>`).join('')}
 <path d="M86 22 A8 8 0 1 0 94 32 A6 6 0 1 1 86 22 Z"/></g>
 <rect x="0" y="82" width="200" height="18" fill="#1B2E6B"/>`,
    'mn-explore': `<rect width="200" height="100" fill="#fff"/>
 <path d="M0 22 C40 18 80 26 120 22 C150 19 175 24 200 21 V32 C170 34 140 29 110 32 C70 36 30 29 0 33 Z" fill="#BFE0F2"/>
 <g fill="#1F6A4A">${[150, 158, 166, 174, 182, 190, 197].map((x, i) => `<path d="M${x} ${24 - (i % 2) * 3} l4 9 h-8 Z"/>`).join('')}</g>
 <path d="M80 50 h10 v-3 h12 l6 6 l-2 14 h-26 Z" fill="#2C5BB8" opacity=".22"/>
 <path d="M0 84 C40 80 70 88 110 84 C150 80 175 86 200 83 V100 H0 Z" fill="#CFE8F6"/>
 <text x="18" y="16" font-family="Arial, sans-serif" font-weight="700" font-size="6.4" fill="#1F4FA0" letter-spacing=".4">EXPLORE</text>`,
    'il-skyline': `<defs><linearGradient id="ilsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CC3EC"/><stop offset=".75" stop-color="#F4F9FD"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#ilsk)"/>
 <g fill="#B9D7EF"><rect x="46" y="34" width="9" height="56"/><rect x="57" y="22" width="11" height="68"/><rect x="60" y="14" width="2" height="8"/><rect x="64" y="14" width="2" height="8"/><rect x="70" y="40" width="8" height="50"/><rect x="80" y="30" width="7" height="60"/><rect x="89" y="46" width="10" height="44"/><rect x="101" y="38" width="6" height="52"/></g>
 <g fill="#B9D7EF"><rect x="140" y="54" width="44" height="36"/><path d="M148 54 Q162 26 176 54 Z"/><rect x="160" y="18" width="4" height="12"/></g>
 <path d="M8 90 C8 70 14 60 20 56 C16 50 16 42 20 36 C26 30 36 32 38 40 C40 46 38 52 36 56 C42 60 46 70 46 90 Z" fill="#8E99A8"/>`,
    'in-bridge': `<defs><linearGradient id="insk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7DB8E8"/><stop offset=".55" stop-color="#F4F9FD"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#insk)"/>
 <g fill="#fff"><ellipse cx="28" cy="30" rx="14" ry="5"/><ellipse cx="168" cy="26" rx="16" ry="5"/></g>
 <path d="M0 84 C30 80 60 84 90 82 C130 80 170 84 200 81 V100 H0 Z" fill="#5BAF4A"/>
 <g fill="#3F8E3A"><circle cx="14" cy="78" r="8"/><circle cx="26" cy="80" r="6"/><circle cx="178" cy="77" r="8"/><circle cx="190" cy="80" r="6"/></g>
 <path d="M80 92 h40 v4 h-40 Z" fill="#4E9FDA"/>
 <g><path d="M78 82 L84 74 H116 L122 82 Z" fill="#7A2620"/><rect x="80" y="82" width="40" height="9" fill="#B5342B"/><rect x="95" y="84" width="10" height="7" fill="#3A1410"/></g>`,
    'ok-flag': `<rect width="200" height="100" fill="#C1272D"/>
 <rect x="3" y="3" width="194" height="94" rx="6" fill="none" stroke="#1B2A5C" stroke-width="3"/>
 <path d="M3 88 H197" stroke="#1B2A5C" stroke-width="10"/>
 <g transform="translate(26 54)"><path d="M0 -13 L3.8 -4.2 L13 -4 L5.8 2 L8.2 11 L0 5.8 L-8.2 11 L-5.8 2 L-13 -4 L-3.8 -4.2 Z" fill="#fff" stroke="#1B2A5C" stroke-width="1.4" stroke-linejoin="round"/>
 <text y="3" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="6" fill="#1B2A5C">46</text></g>`,
    'fl-reefs': `<defs><linearGradient id="flrf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8FAF8"/><stop offset="1" stop-color="#5FCFC4"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#flrf)"/>
 <g fill="#fff" opacity=".45">${[30, 60, 90, 120, 150].map((x) => `<path d="M${x} 0 L${x + 8} 0 L${x + 40} 100 L${x + 28} 100 Z"/>`).join('')}</g>
 <g><path d="M10 92 C10 70 14 60 18 50 M18 50 C14 46 12 40 14 34 M18 50 C24 44 26 38 24 32 M14 70 C8 64 6 58 8 52" stroke="#E86A4A" stroke-width="3.2" fill="none" stroke-linecap="round"/>
 <path d="M28 92 C26 80 30 70 36 64 M36 64 C38 58 42 56 44 52" stroke="#F2B43A" stroke-width="3" fill="none" stroke-linecap="round"/>
 <ellipse cx="40" cy="24" rx="6" ry="3.4" fill="#F2C230"/><path d="M34 24 l-4 -3 v6 Z" fill="#F2C230"/>
 <ellipse cx="54" cy="36" rx="5" ry="2.8" fill="#4E9FDA"/><path d="M49 36 l-3 -2.5 v5 Z" fill="#4E9FDA"/></g>
 <rect x="0" y="84" width="200" height="16" fill="#fff" opacity=".7"/>`,
    'fl-wildflower': `<defs><linearGradient id="flwf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE9F7"/><stop offset=".6" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#flwf)"/>
 <g fill="#fff"><ellipse cx="40" cy="38" rx="26" ry="9"/><ellipse cx="160" cy="34" rx="30" ry="9"/></g>
 <g stroke="#7DA86A" stroke-width="1.6">${[...Array(40)].map((_, i) => `<path d="M${i * 5 + 2} 100 l${(i % 3) - 1} -${12 + (i * 7) % 10}"/>`).join('')}</g>
 <g transform="translate(30 70)"><path d="M0 0 v20" stroke="#4E8A3A" stroke-width="1.6"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse transform="rotate(${a})" cx="0" cy="-5" rx="3" ry="5" fill="#F5C518"/>`).join('')}<circle r="3" fill="#7A4A1A"/></g>
 <g transform="translate(46 58) rotate(-15)"><path d="M0 0 C-10 -8 -14 2 -6 6 Z M0 0 C10 -8 14 2 6 6 Z" fill="#E8862A" stroke="#222" stroke-width=".8"/><path d="M0 -4 v10" stroke="#222" stroke-width="1.2"/></g>`,
    'ca-arts': `<rect width="200" height="100" fill="#fff"/>
 <circle cx="168" cy="78" r="15" fill="#E8551E" stroke="#F5D21A" stroke-width="3"/>
 <rect x="0" y="82" width="200" height="8" fill="#2D6FC4"/><rect x="0" y="90" width="200" height="10" fill="#fff"/>
 ${[[10, 20], [18, 30], [26, 26], [34, 36]].map(([x, y]) => `<path d="M${x} 92 C${x + 1} ${y + 30} ${x - 1} ${y + 10} ${x + 1} ${y}" stroke="#7A5A2A" stroke-width="1.8" fill="none"/><g fill="#2E8B3A">${[-50, -20, 20, 50, 80, -80].map((a) => `<ellipse transform="translate(${x + 1} ${y}) rotate(${a})" cx="7" cy="0" rx="7" ry="1.8"/>`).join('')}</g>`).join('')}`,
    'ca-yosemite': `<defs><linearGradient id="cays" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6EEDC"/><stop offset="1" stop-color="#C9D8EE"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#cays)"/>
 <path d="M0 80 L0 46 C10 40 20 36 30 30 C36 26 40 28 44 40 L52 66 L70 70 L100 72 L130 66 C140 50 146 30 158 24 C170 22 176 30 180 40 L200 44 V80 Z" fill="#9BB0D6"/>
 <path d="M150 28 C160 20 172 22 178 34 L176 60 L150 62 Z" fill="#E9EEF7"/>
 <path d="M20 40 C26 34 34 30 40 32 L44 62 L24 64 Z" fill="#E9EEF7"/>
 <path d="M0 80 C40 76 80 82 120 78 C150 75 180 80 200 78 V100 H0 Z" fill="#6E9A6A"/>
 <g fill="#3E6E46">${[176, 184, 192].map((x) => `<path d="M${x} 62 l5 18 h-10 Z"/>`).join('')}</g>`,
    'ca-tahoe': `<defs><linearGradient id="catk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D6"/><stop offset=".5" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#catk)"/>
 <path d="M0 58 C30 44 50 48 70 40 C90 34 110 44 130 38 C150 32 170 42 200 40 V66 H0 Z" fill="#D8D2C4"/>
 <rect x="0" y="64" width="200" height="36" fill="#7DBCE6"/><path d="M0 70 H200 M0 76 H200" stroke="#fff" stroke-width="1" opacity=".7"/>
 <g fill="#5E9A3A">${[-40, -20, 0, 20, 40].map((a) => `<ellipse transform="translate(14 84) rotate(${a - 90})" cx="10" cy="0" rx="10" ry="2.2"/>`).join('')}</g>`,
    'wa-elk': `<defs><linearGradient id="wael" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D8EA"/><stop offset="1" stop-color="#F2F5F9"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#wael)"/>
 <path d="M60 62 L90 34 L104 44 L122 24 L150 50 L170 40 L200 58 V100 H60 Z" fill="#fff"/>
 <path d="M90 34 L96 46 L104 44 M122 24 L126 40 L136 38" stroke="#9AAFC9" stroke-width="1.4" fill="none"/>
 <g fill="#6B4A2E"><ellipse cx="28" cy="66" rx="14" ry="8"/><rect x="18" y="70" width="3" height="16"/><rect x="34" y="70" width="3" height="16"/><path d="M38 62 L44 46 L50 48 L44 66 Z"/><ellipse cx="48" cy="46" rx="5" ry="3"/></g>
 <g stroke="#6B4A2E" stroke-width="1.6" fill="none"><path d="M46 43 C42 34 38 30 34 26 M40 34 l-5 -2 M38 30 l-2 -5 M48 43 C50 34 54 30 58 26 M52 34 l5 -2 M55 30 l1 -5"/></g>`,
    'wa-lighthouse': `<defs><linearGradient id="walh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8DFF0"/><stop offset="1" stop-color="#FBF8FC"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#walh)"/>
 <path d="M0 70 C40 64 80 72 120 66 C150 62 180 68 200 66 V100 H0 Z" fill="#D9CFE6"/>
 <g><rect x="16" y="56" width="26" height="22" fill="#F4EEF7" stroke="#8C7AA6"/><path d="M14 56 L29 46 L44 56 Z" fill="#A46A8C"/><rect x="34" y="28" width="9" height="30" fill="#fff" stroke="#8C7AA6"/><rect x="33" y="22" width="11" height="7" fill="#F6E27A" stroke="#8C7AA6"/><path d="M32 22 L38.5 16 L45 22 Z" fill="#A46A8C"/></g>`,
    'wa-12': `<defs><linearGradient id="wa12" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#E6ECF4"/><stop offset="1" stop-color="#3A5BA8"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#wa12)"/>
 <path d="M0 8 H200 V26 H0 Z" fill="#1B2A5C" opacity=".9"/>
 <path d="M188 16 V96" stroke="#C7CCD6" stroke-width="2"/>
 <path d="M188 18 C170 26 160 18 140 26 C130 30 126 40 130 52 C146 46 162 52 188 44 Z" fill="#6FB34A" opacity=".8"/>
 <text x="160" y="44" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="16" fill="#1B2A5C" transform="rotate(-8 160 40)">12</text>
 <rect x="0" y="84" width="200" height="16" fill="#1B2A5C"/>`,
    'az-wildlife': `<defs><linearGradient id="azwl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62C6E8"/><stop offset=".5" stop-color="#fff"/><stop offset=".8" stop-color="#F7E27A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#azwl)"/>
 <path d="M0 84 L30 74 L60 80 L90 70 L120 78 L160 72 L200 80 V100 H0 Z" fill="#5A2E86"/>
 <g transform="translate(26 54)"><ellipse rx="12" ry="7" fill="#7A6A5A"/><ellipse cx="11" cy="-2" rx="5" ry="4" fill="#7A6A5A"/><path d="M-8 5 v8 M-2 6 v8 M4 6 v8 M9 5 v8" stroke="#5A4A3A" stroke-width="2"/><path d="M-12 -4 l-2 -4 M-6 -6 l-1 -5 M0 -7 v-5 M6 -6 l1 -5" stroke="#5A4A3A" stroke-width="1.2"/></g>
 <path d="M176 82 V66 M172 72 h4 M176 70 h4 v-4" stroke="#3E7A3A" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    'az-kids': `<rect width="200" height="100" fill="#DDF0FA"/>
 ${[[14, 22, 20, '#F5A34A'], [186, 24, 160, '#F2C230'], [16, 70, -20, '#E8784A'], [184, 70, 200, '#F5A34A'], [100, 78, 90, '#F3B98A'], [150, 84, 120, '#9A5A2A']].map(([x, y, a, c]) => `<g transform="translate(${x} ${y}) rotate(${a})" fill="${c}"><ellipse cx="0" cy="0" rx="9" ry="7"/>${[-6, -2, 2, 6].map((d) => `<rect x="${d - 1.3}" y="-15" width="2.6" height="10" rx="1.3"/>`).join('')}<rect x="7" y="-6" width="8" height="2.6" rx="1.3"/></g>`).join('')}`,
    'nc-parkway': `<rect width="200" height="100" fill="#F5C518"/>
 <rect x="5" y="4" width="190" height="16" fill="#F5C518"/>
 <rect x="62" y="24" width="132" height="54" rx="3" fill="#fff"/>
 <g><path d="M6 78 C14 60 24 56 34 62 C42 50 52 52 58 64 V78 Z" fill="#1F3F8A"/><path d="M6 78 C20 68 34 70 58 72 V78 Z" fill="#0F2A5C"/><path d="M14 42 v10 M12 44 h4" stroke="#1F3F8A" stroke-width="1.4"/></g>
 <rect x="0" y="80" width="200" height="20" fill="#2E7D3A"/>`,
    'sd-sky': `<defs><linearGradient id="sdsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5DB7E8"/><stop offset=".7" stop-color="#E6F4FC"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#sdsk)"/>
 <g fill="#fff" opacity=".85"><ellipse cx="40" cy="60" rx="30" ry="7"/><ellipse cx="150" cy="54" rx="36" ry="8"/><ellipse cx="100" cy="66" rx="40" ry="6"/></g>
 <g transform="translate(1 -30)"><path d="M70 100 L64 132 H144 L138 100 L70 100 L74 84 L82 78 L90 82 L96 76 L104 80 L112 74 L120 80 L128 78 L134 86 L138 100 Z" fill="#B9B3A6"/>
 <g fill="#8E887C">${[82, 96, 110, 124].map((x) => `<ellipse cx="${x}" cy="86" rx="4.5" ry="6"/>`).join('')}</g></g>`,
    'wy-rodeo': `<defs><linearGradient id="wyro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F1EA"/><stop offset="1" stop-color="#C9C2B4"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#wyro)"/>
 <path d="M0 70 C40 66 80 72 120 68 C160 64 180 70 200 68 V100 H0 Z" fill="#B3AA98"/>
 <g fill="#4A4238"><path d="M12 70 C16 60 26 56 36 58 C42 54 48 56 50 60 L54 56 L56 60 L50 66 C46 70 40 72 34 72 L30 84 L27 84 L28 72 L22 72 L16 82 L13 81 L18 70 Z"/>
 <path d="M30 56 L32 44 L36 44 L38 56 Z"/><circle cx="34" cy="41" r="3.2"/><path d="M29 38 h10 l-1.5 -2 h-7 Z"/><path d="M37 46 L46 40" stroke="#4A4238" stroke-width="2"/></g>
 <g fill="#4A4238" transform="translate(178 86) scale(.5)"><path d="M-12 6 C-8 -4 2 -8 10 -4 L14 -10 L16 -6 L10 2 L6 12 L3 12 L4 4 L-4 4 L-8 12 L-11 11 Z"/><circle cx="0" cy="-16" r="3"/><path d="M-2 -13 L-2 -6 L2 -6 L2 -13 Z"/></g>`,
    'mt-glacier': `<defs><linearGradient id="mtgl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FCBEA"/><stop offset=".6" stop-color="#F2F8FC"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#mtgl)"/>
 <path d="M0 76 L24 46 L38 58 L58 30 L76 52 L96 34 L118 60 L140 38 L162 56 L182 42 L200 58 V100 H0 Z" fill="#5B7BA6"/>
 <path d="M58 30 L52 38 L60 36 L64 40 L68 38 Z M96 34 L90 42 L98 40 L102 44 Z M140 38 L134 46 L142 44 L146 48 Z" fill="#fff"/>
 <path d="M0 84 C50 78 100 86 200 80 V100 H0 Z" fill="#3E7A9E"/>
 <g transform="translate(24 66)"><ellipse rx="9" ry="6" fill="#fff" stroke="#556" stroke-width=".8"/><ellipse cx="9" cy="-4" rx="4" ry="3.4" fill="#fff" stroke="#556" stroke-width=".8"/><path d="M8 -8 l-1 -4 M11 -8 l1 -4" stroke="#333" stroke-width="1.2"/><path d="M-6 5 v6 M-2 5 v6 M3 5 v6 M7 4 v6" stroke="#fff" stroke-width="2"/></g>`,
    'mt-bigsky': `<defs><linearGradient id="mtbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F6FC0"/><stop offset=".55" stop-color="#BFDDF5"/><stop offset=".8" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#mtbs)"/>
 <path d="M0 80 L20 64 L34 70 L56 52 L74 64 L96 50 L120 66 L146 54 L170 66 L200 58 V100 H0 Z" fill="#E8EEF6" stroke="#9AB0CC" stroke-width="1"/>
 <path d="M0 88 C60 84 140 90 200 86 V100 H0 Z" fill="#fff"/>`,
    'diplomat': `<rect width="200" height="100" fill="#fff"/><rect width="200" height="24" fill="#1C3A7A"/><rect y="24" width="200" height="2" fill="#C8202A"/><rect y="78" width="200" height="22" fill="#C8202A"/><rect y="76" width="200" height="2" fill="#1C3A7A"/>
 <g transform="translate(14 12)"><circle r="9" fill="#fff" stroke="#C9A646" stroke-width="1.4"/><circle r="6.2" fill="none" stroke="#1C3A7A" stroke-width=".7"/><path transform="scale(1.3)" fill="#1C3A7A" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/></g>
 <g transform="translate(186 12)"><circle r="9" fill="#fff" stroke="#C9A646" stroke-width="1.4"/><path transform="translate(-3.5 -2) scale(.6)" fill="#C8202A" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/><path transform="translate(3.5 -2) scale(.6)" fill="#C8202A" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/><path transform="translate(0 3) scale(.6)" fill="#C8202A" d="M0 -2.4 l.7 1.6 1.8 .2 -1.4 1.2 .4 1.8 -1.5 -.9 -1.5 .9 .4 -1.8 -1.4 -1.2 1.8 -.2Z"/></g>
 <text x="14" y="58" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="26" fill="#1C3A7A">D</text>`,
    // Massachusetts Dr. Seuss plate (Springfield Museums): a nod, not the character. A tall
    // red-and-white striped hat, a little lopsided, with a red bow tie under it.
    'ma-seuss': `
      <rect width="200" height="100" fill="#F7F7F4"/>
      <g transform="translate(3 13) scale(.86)">
      <g transform="rotate(-6 26 50)" stroke="#1E1E1E" stroke-width="1.8" stroke-linejoin="round">
        <path d="M14 66 Q12 40 15 14 Q26 10 37 14 Q40 40 38 66 Z" fill="#fff"/>
        <path d="M14.6 56 Q26 58 37.6 56 L37.9 47 Q26 49 14 47 Z M13.6 38 Q26 40 38.4 38 L38.2 29 Q26 31 13.8 29 Z M14.6 20.5 Q26 22.5 37.4 20.5 L37 14 Q26 10 15 14 Z" fill="#D7262E"/>
        <path d="M5 68 Q26 60 47 68 Q26 74 5 68 Z" fill="#D7262E"/>
      </g>
      <g stroke="#1E1E1E" stroke-width="1.6" stroke-linejoin="round" fill="#D7262E">
        <path d="M26 80 L14 74 Q12 80 14 86 Z"/><path d="M26 80 L38 74 Q40 80 38 86 Z"/>
        <circle cx="26" cy="80" r="3.2"/>
      </g>
      <path d="M44 20 l3 -3 M48 28 l4 -1 M8 24 l-3 -2" stroke="#D7262E" stroke-width="1.6" stroke-linecap="round"/>
      </g>`,

    'ma-bruins': `
      <rect width="200" height="100" fill="#F7F7F4"/>
      <g transform="translate(26 50)" stroke="#1E1E1E" stroke-width="1.8" stroke-linejoin="round">
        <path d="M-18 -22 L10 22 L17 22 L17 26 L7 26 L-21 -19 Z" fill="#1E1E1E"/>
        <path d="M18 -22 L-10 22 L-17 22 L-17 26 L-7 26 L21 -19 Z" fill="#F2B51E"/>
        <circle r="15" fill="#F2B51E"/>
        <circle r="11.5" fill="#fff" stroke-width="1.4"/>
        <g fill="#1E1E1E" stroke="none">
          <path d="M-5.5 2 Q-6.5 8.5 0 9 Q6.5 8.5 5.5 2 Q0 -2.5 -5.5 2 Z"/>
          <ellipse cx="-7" cy="-3" rx="2.2" ry="2.8" transform="rotate(-25 -7 -3)"/>
          <ellipse cx="-2.6" cy="-6.6" rx="2.2" ry="2.9"/>
          <ellipse cx="2.6" cy="-6.6" rx="2.2" ry="2.9"/>
          <ellipse cx="7" cy="-3" rx="2.2" ry="2.8" transform="rotate(25 7 -3)"/>
        </g>
      </g>`,

    'ma-celtics': `
      <rect width="200" height="100" fill="#F7F7F4"/>
      <g transform="translate(26 48)" stroke="#1E1E1E" stroke-width="1.8" stroke-linejoin="round">
        <circle cx="5" cy="14" r="15" fill="#E77B2A"/>
        <path d="M-10 14 Q5 9 20 14 M5 -1 Q0 14 5 29 M-6 3 Q5 12 16 3 M-6 25 Q5 16 16 25" fill="none" stroke-width="1.4"/>
        <g fill="#1B8A3E" transform="translate(-4 -8) rotate(-12)">
          <path d="M0 0 C-12 -4 -14 -18 -4 -18 C0 -18 1 -12 0 0 Z"/>
          <path d="M0 0 C12 -4 14 -18 4 -18 C0 -18 -1 -12 0 0 Z"/>
          <path d="M0 0 C-10 2 -14 14 -6 16 C-2 16 0 10 0 0 Z"/>
          <path d="M0 0 C10 2 14 14 6 16 C2 16 0 10 0 0 Z"/>
          <path d="M0 2 Q3 14 9 22" fill="none" stroke="#1B8A3E" stroke-width="3"/>
        </g>
      </g>`,

    'ma-ev': `
      <rect width="200" height="100" fill="#F7F7F4"/>
      <g transform="translate(5 50) scale(.66)" stroke="#1E1E1E" stroke-width="2.2" stroke-linejoin="round">
        <path d="M2 22 L3 13 Q4 9 9 8 L15 7 L21 0 Q23 -2 27 -2 L37 -2 Q41 -2 43 1 L48 7 Q52 8 53 12 L54 22 Z" fill="#2FA24A"/>
        <path d="M23 6 L26 1 H33 V6 Z M36 6 V1 H40 L44 6 Z" fill="#DDF3E2"/>
        <circle cx="13" cy="22" r="5.2" fill="#1E1E1E"/><circle cx="13" cy="22" r="2" fill="#ccc"/>
        <circle cx="43" cy="22" r="5.2" fill="#1E1E1E"/><circle cx="43" cy="22" r="2" fill="#ccc"/>
        <path d="M54 14 Q62 14 60 24 Q58 32 64 32" fill="none" stroke="#2FA24A" stroke-width="2.4"/>
        <rect x="62" y="29" width="7" height="6" rx="1" fill="#2FA24A"/><path d="M69 30.5 H72 M69 33.5 H72" stroke="#1E1E1E" stroke-width="1.4"/>
      </g>
      <path d="M18 38 L14 45 H19 L16 51" fill="none" stroke="#F2C230" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`,

    'co-fleet': `<rect width="200" height="100" fill="#fff"/>
 <path d="M0 0 H200 V30 H0 Z" fill="#C8202A"/>
 <path d="M0 30 L10 22 L18 26 L30 14 L40 22 L52 12 L62 20 L74 8 L86 18 L96 12 L108 22 L120 10 L132 20 L142 14 L154 24 L166 12 L178 20 L190 14 L200 20 V34 H0 Z" fill="#fff"/>
 <path d="M30 14 l-4 6 l5 -2 M74 8 l-5 7 l6 -2 M120 10 l-4 6 l5 -2 M166 12 l-4 6 l5 -2" stroke="#C9CDD3" stroke-width="1.4" fill="none"/>
 <path d="M0 34 Q100 30 200 34" stroke="#E9ECEF" stroke-width="3" fill="none"/>
`,
    'de-porcelain': `<rect width="200" height="100" fill="#111"/>
 <rect x="5" y="5" width="190" height="90" rx="7" fill="none" stroke="#E9E9E9" stroke-width="2.4"/>
 <path d="M14 12 Q60 6 120 9" stroke="#fff" stroke-width="3" opacity=".25" fill="none" stroke-linecap="round"/>
 <path d="M20 88 Q100 92 180 86" stroke="#fff" stroke-width="2" opacity=".12" fill="none"/>`,
    'va-jamestown': `<rect width="200" height="100" fill="#fff"/>
 <g transform="translate(14 64)" stroke="#B3122A" stroke-width="1.4" stroke-linejoin="round">
  <path d="M0 14 L30 14 L26 22 L4 22 Z" fill="#B3122A"/><path d="M15 14 V-6 M7 14 V0 M23 14 V2" stroke-width="1.6"/>
  <path d="M15 -6 Q22 -2 15 4 Z M7 0 Q12 3 7 8 Z M23 2 Q28 5 23 10 Z" fill="#fff"/>
 </g>`,
    'wv-stripes': `<rect width="200" height="100" fill="#fff"/>
 <rect x="0" y="0" width="200" height="24" fill="#1D2F6B"/><rect x="0" y="24" width="200" height="3" fill="#E9B12C"/>
 <g><rect x="6" y="82" width="40" height="3" fill="#1D2F6B"/><rect x="6" y="87" width="40" height="3" fill="#E9B12C"/><rect x="6" y="92" width="40" height="3" fill="#1D2F6B"/>
 <rect x="154" y="82" width="40" height="3" fill="#1D2F6B"/><rect x="154" y="87" width="40" height="3" fill="#E9B12C"/><rect x="154" y="92" width="40" height="3" fill="#1D2F6B"/></g>`,
    'nc-redflyer': `<rect width="200" height="100" fill="#fff"/>
 <g transform="translate(100 54) scale(.45 .9)" stroke="#9CC3E6" stroke-width="2" fill="none" opacity=".9">
  <path d="M-62 -10 H62 M-62 4 H62"/><path d="M-50 -10 V4 M-30 -10 V4 M-10 -10 V4 M10 -10 V4 M30 -10 V4 M50 -10 V4"/>
  <path d="M-80 -6 H-62 M-80 0 H-62 M62 -4 L80 -8 L80 4 Z"/></g>`,
    'ga-mind': `<rect width="200" height="100" fill="#fff"/>
 <g transform="translate(100 52)" opacity=".85"><circle r="17" fill="#F7A35C" stroke="#E0742B" stroke-width="2"/><path d="M0 -17 Q-4 0 0 17" stroke="#E0742B" stroke-width="1.6" fill="none"/>
 <path d="M2 -17 Q10 -28 20 -24 Q12 -16 2 -17 Z" fill="#4E9A3E"/></g>`,
    'fl-challenger': `<defs><linearGradient id="flch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1E4A"/><stop offset=".7" stop-color="#3D6FB6"/><stop offset="1" stop-color="#9CC8EE"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#flch)"/>
 ${[[20,14],[34,24],[48,12],[150,16],[166,26],[180,12],[188,30]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0 -3 L.9 -.9 L3 -.9 L1.3 .5 L1.9 2.8 L0 1.5 L-1.9 2.8 L-1.3 .5 L-3 -.9 L-.9 -.9 Z" fill="#fff"/>`).join('')}
 <g transform="translate(22 58) rotate(-20)"><path d="M0 -18 Q4 -10 4 10 H-4 Q-4 -10 0 -18 Z" fill="#fff" stroke="#1E1E1E" stroke-width="1.2"/><path d="M-4 4 L-10 12 L-4 10 Z M4 4 L10 12 L4 10 Z" fill="#fff" stroke="#1E1E1E" stroke-width="1"/>
 <path d="M-3 10 Q0 30 -10 44 M3 10 Q4 30 10 44" stroke="#F2C230" stroke-width="3" fill="none"/><path d="M0 10 Q0 32 0 46" stroke="#fff" stroke-width="5" opacity=".8"/></g>`,
    'al-stars': `<rect width="200" height="100" fill="#fff"/>
 <rect x="0" y="0" width="200" height="26" fill="#1F3F8C"/>
 ${[[20,16],[40,8],[158,10],[176,18],[190,8]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M0 -3 L.9 -.9 L3 -.9 L1.3 .5 L1.9 2.8 L0 1.5 L-1.9 2.8 L-1.3 .5 L-3 -.9 L-.9 -.9 Z" fill="#fff"/><path d="M-2 2 L-10 10" stroke="#fff" stroke-width=".8" opacity=".7"/></g>`).join('')}
 <g fill="#1F3F8C"><circle cx="16" cy="40" r="2"/><path d="M18 40 V32 L22 33" stroke="#1F3F8C" stroke-width="1" fill="none"/><circle cx="182" cy="46" r="2"/><path d="M184 46 V38" stroke="#1F3F8C" stroke-width="1"/></g>
 <g transform="translate(176 86)"><path d="M0 4 L-8 -3 Q-10 -8 -5 -9 Q-2 -9 0 -6 Q2 -9 5 -9 Q10 -8 8 -3 Z" fill="#C8202A"/></g>`,
    'ms-gold': `<defs><linearGradient id="msg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".55" stop-color="#F4D77E"/><stop offset="1" stop-color="#D9A93A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#msg)"/>
 <g transform="translate(28 52)" opacity=".85"><circle r="17" fill="#F7E7A8" stroke="#8A6A1E" stroke-width="1.6"/><circle r="12" fill="none" stroke="#8A6A1E" stroke-width="1"/>
 <path d="M-7 3 Q0 -9 7 3 Q0 0 -7 3 Z" fill="#8A6A1E"/><path d="M0 -4 V-9" stroke="#8A6A1E" stroke-width="1.4"/></g>`,
    'ky-sun': `<defs><linearGradient id="kysky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A6FC0"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset=".75" stop-color="#F6D0C8"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#kysky)"/>
 <path d="M0 78 Q50 64 100 76 Q150 88 200 72 V100 H0 Z" fill="#4FA24A"/><path d="M0 88 Q70 78 140 88 Q170 92 200 86 V100 H0 Z" fill="#2F7A35"/>
 <g transform="translate(26 50)"><circle r="13" fill="#F6CE2E" stroke="#E09A1C" stroke-width="1.6"/>
 ${Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return `<path d="M${(Math.cos(a)*15).toFixed(1)} ${(Math.sin(a)*15).toFixed(1)} L${(Math.cos(a)*20).toFixed(1)} ${(Math.sin(a)*20).toFixed(1)}" stroke="#F6CE2E" stroke-width="2.4" stroke-linecap="round"/>`}).join('')}
 <circle cx="-4" cy="-3" r="1.4" fill="#1E1E1E"/><circle cx="4" cy="-3" r="1.4" fill="#1E1E1E"/><path d="M-6 3 Q0 9 6 3" stroke="#C8202A" stroke-width="2" fill="none" stroke-linecap="round"/></g>`,
    'ar-red': `<rect width="200" height="100" fill="#fff"/><rect x="4" y="4" width="192" height="92" rx="5" fill="none" stroke="#1D2F7A" stroke-width="1"/>`,
    'wi-sail': `<rect width="200" height="100" fill="#fff"/>
 <g transform="translate(150 6)"><path d="M0 22 Q24 4 48 22 Z" fill="#F6B04A"/><circle cx="24" cy="18" r="6" fill="#F28C28"/>
 <path d="M8 22 L14 8 L14 22 Z" fill="#fff" stroke="#1D2F6B" stroke-width="1"/><path d="M0 22 H48" stroke="#1D2F6B" stroke-width="1.4"/>
 <path d="M30 6 l3 -2 l3 2 M38 9 l3 -2 l3 2" stroke="#1D2F6B" stroke-width="1" fill="none"/>
 <path d="M2 30 H46" stroke="#4E9A3E" stroke-width="3"/><rect x="34" y="22" width="8" height="8" fill="#C8202A"/></g>`,
    'mn-slipper': `<rect width="200" height="100" fill="#F3F7EE"/>
 <g transform="translate(26 58)" stroke="#1E1E1E" stroke-width="1.2" stroke-linejoin="round">
  <path d="M0 30 V4" stroke="#3E8A3E" stroke-width="2"/><path d="M0 24 Q-14 14 -12 2 Q-4 10 0 20 Z" fill="#5EA84E"/><path d="M0 26 Q12 18 12 6 Q4 12 0 22 Z" fill="#5EA84E"/>
  <ellipse cx="0" cy="-4" rx="8" ry="9" fill="#F49AC0"/><path d="M-3 -10 Q0 -4 3 -10" stroke="#C8507E" fill="none"/>
  <path d="M-4 -12 L-14 -20 L-8 -10 Z M4 -12 L14 -20 L8 -10 Z M0 -13 L0 -24" fill="#fff" stroke-width="1"/></g>`,
    'ia-blue': `<rect width="200" height="100" fill="#1F3F8C"/><rect x="5" y="5" width="190" height="90" rx="5" fill="none" stroke="#fff" stroke-width="1.4"/>`,
    'mo-wave': `<defs><linearGradient id="mowv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE3D2"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#A9C9EA"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#mowv)"/>
 <path d="M52 30 Q76 24 100 30 Q124 36 148 30" stroke="#1D2F7A" stroke-width="2" fill="none"/>`,
    'ks-wheat': `<defs><linearGradient id="kswh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9DDF3"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FBEFB0"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#kswh)"/>
 <g transform="translate(100 96)" opacity=".8"><path d="M0 0 V-72" stroke="#D9A93A" stroke-width="2.4"/>
 ${Array.from({length:8},(_,i)=>`<ellipse cx="-5" cy="${-30-i*5}" rx="2.6" ry="5" fill="#F2C230" transform="rotate(-30 -5 ${-30-i*5})"/><ellipse cx="5" cy="${-30-i*5}" rx="2.6" ry="5" fill="#F2C230" transform="rotate(30 5 ${-30-i*5})"/>`).join('')}</g>`,
    'sd-beige': `<rect width="200" height="100" fill="#EFE3C8"/>
 <g transform="translate(100 60)" fill="#D2B98C" stroke="#A88A5A" stroke-width="1.2">
  <path d="M-80 40 Q-70 -10 -50 -20 Q-30 -40 -10 -30 Q10 -44 30 -30 Q50 -38 66 -16 Q80 0 84 40 Z"/>
  <g transform="translate(0 0) scale(.66 .8)">${[-44,-16,12,40].map((x,i)=>`<ellipse cx="${x}" cy="${-8+(i%2)*3}" rx="10" ry="14"/><path d="M${x-4} ${-10+(i%2)*3} h3 M${x+1} ${-10+(i%2)*3} h3" stroke="#A88E60"/>`).join('')}</g></g>`,
    'nd-cent': `<defs><linearGradient id="ndc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFDDF3"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F8CFA2"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#ndc)"/>
 <rect x="62" y="8" width="76" height="12" fill="#1E1E1E"/>
 <rect x="10" y="80" width="180" height="14" fill="#1E1E1E"/>`,
    'ok-shield': `<rect width="200" height="100" fill="#fff"/>
 <g transform="translate(100 50)" opacity=".7"><ellipse rx="22" ry="20" fill="#E9DCC2" stroke="#8A6A3E" stroke-width="1.6"/>
 <path d="M-12 -4 H12 M0 -14 V6 M-6 -10 L6 2 M6 -10 L-6 2" stroke="#8A6A3E" stroke-width="1.4"/>
 ${[-16,-8,0,8,16].map(x=>`<path d="M${x} 18 L${x-2} 32 L${x} 36 L${x+2} 32 Z" fill="#fff" stroke="#8A6A3E" stroke-width="1"/>`).join('')}</g>`,
    'co-denim': `<rect width="200" height="100" fill="#3D5E8C"/>
 ${Array.from({length:40},(_,i)=>`<path d="M${i*6-40} 0 L${i*6} 100" stroke="#4E72A3" stroke-width="2" opacity=".5"/>`).join('')}
 <rect x="6" y="6" width="188" height="88" rx="6" fill="none" stroke="#E9B44C" stroke-width="1.6" stroke-dasharray="4 3"/>
 <path d="M160 70 h22 v18 q-11 6 -22 0 Z" fill="none" stroke="#E9B44C" stroke-width="1.4" stroke-dasharray="3 2"/>`,
    'ut-cent': `<defs><linearGradient id="utc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA8DC"/><stop offset=".6" stop-color="#F6E7C8"/><stop offset="1" stop-color="#E9A86A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#utc)"/>
 <path d="M10 100 L14 50 Q18 24 34 22 Q50 24 52 50 L54 100 H44 L42 56 Q40 38 33 38 Q26 38 24 56 L22 100 Z" fill="#C8502A" stroke="#8A2E14" stroke-width="1.4"/>
 <path d="M0 92 Q100 84 200 92 V100 H0 Z" fill="#C8702A"/>`,
    'id-tree': `<defs><linearGradient id="idt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8473F"/><stop offset=".35" stop-color="#FFFFFF"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#idt)"/>
 <path d="M0 70 L30 44 L54 60 L84 36 L110 58 L140 40 L170 62 L200 46 V100 H0 Z" fill="#A9C6E6"/>
 <path d="M0 86 ${Array.from({length:25},(_,i)=>`L${i*8+4} ${76-(i%3)*3} L${i*8+8} 86`).join(' ')} V100 H0 Z" fill="#1D2F6B"/>
 <path d="M186 100 V20 M186 22 L176 40 H196 Z M186 34 L174 54 H198 Z M186 48 L172 70 H200 Z" fill="#1D2F6B" stroke="#1D2F6B" stroke-width="2"/>`,
    'nv-bighorn': `<defs><linearGradient id="nvb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9CED6"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#nvb)"/>
 <path d="M0 80 L26 56 L46 68 L76 46 L104 64 L130 50 L160 66 L200 52 V100 H0 Z" fill="#AEB6C2"/>
 <g transform="translate(28 50)" stroke="#5A4A3A" stroke-width="1.2" stroke-linejoin="round">
  <path d="M-10 6 Q-8 -4 4 -4 Q12 -4 12 4 L12 14 M-8 6 L-8 16 M-2 8 L-2 16 M8 8 L8 16" fill="#B08A64"/>
  <path d="M8 -4 Q14 -14 20 -8 Q22 -2 16 0" fill="#B08A64"/><path d="M14 -10 Q8 -20 2 -12 Q4 -6 10 -8" fill="none" stroke="#7A5A3A" stroke-width="3"/></g>`,
    'or-yellow': `<rect width="200" height="100" fill="#F2C230"/><rect x="5" y="5" width="190" height="90" rx="5" fill="none" stroke="#1D2F7A" stroke-width="1.6"/>`,
    'ca-gold': `<rect width="200" height="100" fill="#1D2F6B"/><rect x="5" y="5" width="190" height="90" rx="5" fill="none" stroke="#F2C230" stroke-width="1.4"/>`,
    'ak-50': `<defs><radialGradient id="ak50" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#F28C28"/><stop offset=".6" stop-color="#FFD24A"/><stop offset="1" stop-color="#FFF4C0"/></radialGradient></defs>
 <rect width="200" height="100" fill="url(#ak50)"/>
 <path d="M0 84 L24 62 L40 72 L64 48 L86 66 L108 52 L132 70 L156 56 L180 70 L200 60 V100 H0 Z" fill="#fff" stroke="#9AA6B2" stroke-width="1"/>
 <g transform="translate(24 30)"><circle r="12" fill="#1D2F6B"/><text x="0" y="5" text-anchor="middle" font-family="Arial" font-weight="700" font-size="13" fill="#FFD24A">50</text></g>`,
    'hi-warrior': `<rect width="200" height="100" fill="#fff"/>
 <g transform="translate(26 52)" stroke="#B5531C" stroke-width="1.4" stroke-linejoin="round">
  <path d="M-8 26 Q-14 10 -10 -4 Q-8 -16 4 -18 Q16 -16 16 -2 L20 6 L14 8 Q14 18 6 20 L4 26 Z" fill="#F28C28"/>
  <path d="M-10 -6 Q0 -32 12 -16 Q-2 -22 -10 -6 Z" fill="#F2C230"/><path d="M-12 -2 Q-2 -14 14 -8" fill="none" stroke="#F2C230" stroke-width="3"/>
  <circle cx="8" cy="-2" r="1.4" fill="#5A2A0A"/></g>`,
    'la-200': `<defs><linearGradient id="la2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#F3F8E8"/><stop offset="1" stop-color="#BFE0A0"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#la2)"/>
 ${Array.from({length:30},(_,i)=>`<path d="M${i*7} 100 Q${i*7+2} ${86-(i%4)*3} ${i*7+5} ${80-(i%3)*4}" stroke="#7CB85A" stroke-width="1.4" fill="none"/>`).join('')}
 <g transform="translate(10 32)"><path d="M0 4 H22 L20 14 L26 16 L24 30 L30 34 L22 40 L4 40 L4 14 L0 14 Z" fill="#3E8A3E" stroke="#1E5A2E" stroke-width="1.2"/>
 <path d="M10 26 Q8 20 13 18 Q18 18 18 22 L24 24 L18 25 Q16 30 10 30 Z" fill="#fff"/></g>
 <g font-family="Arial" font-weight="700" font-size="7" fill="#1D2F6B"><text x="8" y="86">1812</text><text x="176" y="20">2012</text></g>`,
    // RI Electric/Hybrid: the 1996 wave plate, but the wave is green
    'ri-ev': `
      <rect width="200" height="100" fill="#FFFFFF"/>
      <path d="M0 100 L0 88 C30 72 60 46 104 36 C134 30 158 34 170 42 C150 40 128 46 124 62 C120 78 140 86 160 80 C178 74 190 64 200 58 L200 100 Z" fill="#A9D8A0"/>
      <path d="M2 87 C32 71 62 47 104 37" stroke="#7DBE73" stroke-width="1.2" fill="none"/>
      <g fill="none" stroke="#1E2F6E" stroke-width="1.8" stroke-linecap="round"><circle cx="16" cy="7.5" r="1.6"/><path d="M16 9 V20 M12.5 11.5 H19.5 M10.5 16 Q11 20.5 16 20.5 Q21 20.5 21.5 16"/></g>`,

    // IN In God We Trust (2012): waving US flag fills the plate, star field at left, pale wash in the middle
    'in-igwt': `
      <rect width="200" height="100" fill="#F3EEEE"/>
      <g fill="#C63A3A" opacity=".85">
        <path d="M60 14 C100 6 140 22 200 12 L200 22 C140 32 100 16 60 24 Z"/>
        <path d="M60 34 C100 26 140 42 200 32 L200 42 C140 52 100 36 60 44 Z" opacity=".55"/>
        <path d="M0 58 C50 50 110 70 200 56 L200 66 C110 80 50 60 0 68 Z" opacity=".45"/>
        <path d="M0 78 C50 70 110 90 200 76 L200 86 C110 100 50 80 0 88 Z"/>
      </g>
      <g transform="scale(.72)"><path d="M0 0 H70 C66 20 74 40 64 58 C44 54 20 62 0 60 Z" fill="#2B3F86"/>
      <g fill="#FFFFFF"><path d="M14 12 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0 Z"/><path d="M40 8 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0 Z"/><path d="M26 30 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0 Z"/><path d="M52 32 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0 Z"/><path d="M8 44 l1.6 4 4 0 -3.2 2.4 1.6 4 -4 -2.4 -4 2.4 1.6 -4 -3.2 -2.4 4 0 Z"/></g>
      </g>
      <ellipse cx="112" cy="54" rx="70" ry="26" fill="#FFFFFF" opacity=".55"/>`,

    // MA Disaster Vehicle: red plate like fire/ambulance plates, DISASTER VEHICLE stacked small at left
    'ma-disaster': `
      <rect width="200" height="100" fill="#9B2A35"/>
      <g fill="#FFFFFF" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="10" text-anchor="middle" stroke="#FFFFFF" stroke-width=".4" transform="translate(5 0) rotate(-8 22 55)">
        <text x="22" y="50">DISASTER</text><text x="22" y="61">VEHICLE</text>
      </g>`,

    // MA State Police Association (2019): white plate, navy trooper campaign hat with a gold band at left
    'ma-trooper': `
      <rect width="200" height="100" fill="#F4F5F6"/>
      <g transform="translate(-1 22) scale(1.3)" stroke="#1E1E1E" stroke-width="1.7" stroke-linejoin="round">
        <path d="M3 30 Q22 22 41 30 Q22 36 3 30 Z" fill="#1F2F5C"/>
        <path d="M11 27 L14 10 Q16 5 19 9 L22 5 L25 9 Q28 5 30 10 L33 27 Q22 24 11 27 Z" fill="#2B3F78"/>
        <path d="M11.6 23.5 Q22 21 32.4 23.5 L33 27 Q22 24 11 27 Z" fill="#E2B43A" stroke-width="1.4"/>
        <path d="M22 13 l2 4 4 .4 -3 2.6 1 4 -4 -2 -4 2 1 -4 -3 -2.6 4 -.4 Z" fill="#E2B43A" stroke-width="1.1"/>
      </g>`,

    // CT Combat Wounded (Purple Heart): sky-blue fade, purple ribbon and gold-edged purple heart medal at right
    'ct-purpleheart': `
      <defs><linearGradient id="ctph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8EC3EA"/><stop offset=".75" stop-color="#FFFFFF"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#ctph)"/>
      <g transform="translate(168 30) scale(.82)" stroke="#2A1A3A" stroke-width="1.6" stroke-linejoin="round">
        <text x="0" y="5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="5" fill="#2A1A3A" stroke="none">PURPLE HEART</text>
        <path d="M-9 8 H9 V30 H-9 Z" fill="#5B2A86"/><path d="M-9 8 H-6 V30 H-9 Z M6 8 H9 V30 H6 Z" fill="#FFFFFF" stroke-width="1"/>
        <path d="M-5 30 H5 L4 35 H-4 Z" fill="#E2B43A"/>
        <path d="M0 76 C-6 70 -18 60 -18 48 C-18 39 -9 35 0 42 C9 35 18 39 18 48 C18 60 6 70 0 76 Z" fill="#E2B43A"/>
        <path d="M0 71 C-5 66 -14 58 -14 48.5 C-14 42 -8 39 0 45 C8 39 14 42 14 48.5 C14 58 5 66 0 71 Z" fill="#6A2C9A"/>
        <ellipse cx="0" cy="52" rx="5.5" ry="7" fill="#E2B43A" stroke-width="1.2"/>
        <path d="M-2 48 q2 -2 4 0 q1 3 -1 5 q2 1 1 4 h-5" fill="none" stroke="#8A6A1A" stroke-width="1"/>
      </g>`,

    // CT Classic Vehicle: plain white, a little navy CT shape at top left
    'ct-classic': `
      <rect width="200" height="100" fill="#FFFFFF"/>
      <path d="M12 9 L33 7 L34 15 L33 19 L27 19 L20 22 L13 25 L11 20 Z" fill="#16306E" stroke="#16306E" stroke-width="1" stroke-linejoin="round"/>`,

    // MA Patriots nod: navy/red/silver football with three stars and a speed swoosh (no real logo)
    'ma-pats': `
      <rect width="200" height="100" fill="#F4F5F6"/>
      <g transform="translate(5 40) scale(.8)" stroke="#1E1E1E" stroke-width="2" stroke-linejoin="round">
        <path d="M0 16 Q20 -6 46 4 Q50 12 46 20 Q20 34 0 16 Z" fill="#7A4A26"/>
        <path d="M17 9 L32 6 M20 13 V7 M24 12 V6 M28 11 V5" fill="none" stroke="#FFFFFF" stroke-width="1.6"/>
        <path d="M-4 30 Q22 18 52 22 Q24 30 -4 36 Z" fill="#C8202A"/>
        <path d="M-2 38 Q24 30 50 30 Q24 38 -2 42 Z" fill="#0B2A5A"/>
      </g>
      <g fill="#0B2A5A" transform="translate(-2 4) scale(.9)"><path d="M12 30 l1.8 4 4.3 .3 -3.3 2.8 1 4.2 -3.8 -2.3 -3.8 2.3 1 -4.2 -3.3 -2.8 4.3 -.3 Z"/><path d="M28 27 l1.8 4 4.3 .3 -3.3 2.8 1 4.2 -3.8 -2.3 -3.8 2.3 1 -4.2 -3.3 -2.8 4.3 -.3 Z" fill="#C8202A"/><path d="M44 30 l1.8 4 4.3 .3 -3.3 2.8 1 4.2 -3.8 -2.3 -3.8 2.3 1 -4.2 -3.3 -2.8 4.3 -.3 Z"/></g>`,

    // MA Fish & Wildlife (1998): white plate, blue fades top and bottom, a brook trout leaping toward the numbers
    'ma-trout': `
      <defs><linearGradient id="matr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D6FB8"/><stop offset=".18" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#FFFFFF"/><stop offset="1" stop-color="#2D5DA8"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#matr)"/>
      <g transform="translate(1 32) scale(.88) rotate(-28 24 20)" stroke="#1E1E1E" stroke-width="1.8" stroke-linejoin="round">
        <path d="M44 20 L54 12 L52 20 L54 28 Z" fill="#6B7A3A"/>
        <path d="M2 20 Q10 8 26 9 Q40 10 46 20 Q40 30 26 31 Q10 32 2 20 Z" fill="#7C8A44"/>
        <path d="M5 23 Q16 31 30 30 Q40 29 45 21 Q36 26 24 26 Q12 26 5 23 Z" fill="#E8742C" stroke-width="1.2"/>
        <path d="M18 29 L14 37 L23 31 Z M30 29 L30 36 L35 29 Z" fill="#E8742C"/>
        <path d="M14 37 L16 35 M30 36 L32 34" stroke="#FFFFFF" stroke-width="1.4"/>
        <circle cx="8" cy="18" r="1.4" fill="#1E1E1E"/>
        <g stroke="#3D6FB8" stroke-width="1"><circle cx="16" cy="16" r="1.5" fill="#D8262A"/><circle cx="24" cy="20" r="1.5" fill="#D8262A"/><circle cx="31" cy="15" r="1.5" fill="#D8262A"/><circle cx="37" cy="20" r="1.5" fill="#D8262A"/></g>
        <g fill="#E8E2A0" stroke="none"><circle cx="20" cy="13" r="1"/><circle cx="28" cy="12" r="1"/><circle cx="34" cy="13" r="1"/><circle cx="41" cy="16" r="1"/></g>
      </g>
      <g fill="none" stroke="#3D6FB8" stroke-width="1.8" stroke-linecap="round"><path d="M4 78 Q10 70 14 78 M16 80 Q20 72 26 79 M8 70 L6 64 M18 70 L20 63 M28 72 L32 66"/></g>`,

    'tn-blue': `<rect width="200" height="100" fill="#1B2A5C"/>
 <rect x="3" y="3" width="194" height="94" rx="6" fill="none" stroke="#fff" stroke-width="1.2"/>
 <path d="M60 7 H143 L141 10 L147 13 L144 26 H54 L57 18 L55 14 Z" fill="none" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/>
 <g fill="#fff" font-family="Arial, sans-serif" font-weight="700" font-size="5.2" letter-spacing=".3"><text x="9" y="12">THE</text><text x="9" y="18">VOLUNTEER</text><text x="9" y="24">STATE</text></g>
 <g transform="translate(26 57)"><circle r="10" fill="#fff"/><circle r="8.6" fill="#C8202A"/><circle r="7.4" fill="#fff"/><circle r="6.6" fill="#1D3F8F"/>
 <g fill="#fff">${[[0, -3.2], [-2.8, 1.8], [2.8, 1.8]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.95)" d="M0 -2.2 L.65 -.7 L2.1 -.7 L.95 .25 L1.35 1.8 L0 .9 L-1.35 1.8 L-.95 .25 L-2.1 -.7 L-.65 -.7 Z"/>`).join('')}</g></g>`,
    'tn-hills': `<rect width="200" height="100" fill="#fff"/>
 <path d="M0 52 C30 44 60 50 90 46 C120 42 160 48 200 44 V100 H0 Z" fill="#BFE3D0"/>
 <path d="M0 64 C40 54 70 62 110 58 C150 54 170 60 200 56 V100 H0 Z" fill="#8CCBA8"/>
 <path d="M0 78 C40 70 80 76 120 72 C150 70 180 74 200 72 V100 H0 Z" fill="#4E9A6A"/>
 <path d="M0 90 C60 84 140 88 200 86 V100 H0 Z" fill="#2E6A4A"/>
 <path transform="translate(17 8) scale(.96 1)" d="M66 40 L108 38 L106 44 L64 46 Z" fill="#1A1A1A"/>`,
    'tn-sun': `<rect width="200" height="100" fill="#fff"/>
 <path d="M60 60 L140 58 L136 74 L56 76 Z" fill="#3EC8B8"/>
 <path d="M80 59 A20 20 0 0 1 120 58 Z" fill="#F5962A"/>
 <g stroke="#F5962A" stroke-width="2">${[...Array(9)].map((_, i) => { const a = Math.PI * (0.1 + i * 0.1); return `<path d="M${100 - Math.cos(a) * 24} ${58 - Math.sin(a) * 24} L${100 - Math.cos(a) * 32} ${58 - Math.sin(a) * 32}"/>`; }).join('')}</g>`,
    'tn-bicent': `<rect width="200" height="100" fill="#fff"/>
 <g fill="#1F3FA8"><rect x="92" y="52" width="16" height="26"/><path d="M90 52 L100 44 L110 52 Z"/><rect x="97" y="34" width="6" height="10"/><path d="M96 34 L100 28 L104 34 Z"/></g>
 <g stroke="#fff" stroke-width="1"><path d="M95 56 v20 M98 56 v20 M102 56 v20 M105 56 v20"/></g>`,
    'ky-grass': `<defs><linearGradient id="kysk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EB8EA"/><stop offset=".8" stop-color="#E8F3FB"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#kysk)"/>
 <g fill="#fff"><ellipse cx="22" cy="22" rx="14" ry="6"/><ellipse cx="180" cy="20" rx="16" ry="6"/></g>
 <g stroke="#5FAE3A" stroke-width="1.2">${[...Array(100)].map((_, i) => `<path d="M${i * 2} 100 l${(i % 3) - 1} -${8 + (i * 7) % 8}"/>`).join('')}</g>
 <rect x="4" y="68" width="40" height="3" fill="#7EC3EC"/>`,
    'ky-unbridled': `<defs><linearGradient id="kyub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#7EA6D8"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#kyub)"/>
 <path d="M86 54 L110 50 L114 54 L104 58 L84 58 Z" fill="none" stroke="#1F3F8A" stroke-width="1.2"/>
 <g transform="translate(36 0)"><path d="M128 6 C134 2 140 4 142 8 L148 10 L142 12 C140 16 134 18 130 16" fill="#1F3F8A"/><path d="M118 10 C124 6 130 8 132 10" stroke="#C8202A" stroke-width="1.4" fill="none"/></g>`,
    'ky-clouds': `<defs><linearGradient id="kycl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E8AD8"/><stop offset=".5" stop-color="#9CCBEA"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#kycl)"/>
 <path d="M10 86 C20 70 40 62 60 62 C70 50 90 46 110 50 C130 40 160 44 180 34 C190 38 196 48 196 60 L196 86 Z" fill="#fff"/>
 <path d="M0 100 V84 C40 78 80 86 120 82 C160 78 180 84 200 82 V100 Z" fill="#2E6A4A"/><path d="M0 100 V90 C60 86 140 92 200 88 V100 Z" fill="#1E4A3A"/>`,
    'in-200': `<rect width="200" height="100" fill="#fff"/><rect y="84" width="200" height="16" fill="#F7D24A"/><rect y="84" width="200" height="3" fill="#fff"/>
 <path d="M14 38 L34 36 L36 74 L30 78 L22 80 L16 76 Z" fill="#1F3F8A"/>
 <text x="8" y="66" font-family="Georgia,serif" font-weight="700" font-size="16" fill="#fff" stroke="#1F3F8A" stroke-width=".8">200</text>`,
    'in-torch': `<rect width="200" height="100" fill="#1F2F8A"/>
 <g stroke="#fff" stroke-width="1"><path d="M30 40 V70"/><path d="M26 44 q4 -10 8 0" fill="#fff"/></g>
 <g fill="#fff">${[...Array(19)].map((_, i) => { const a = i / 19 * Math.PI * 2; return `<circle cx="${30 + Math.cos(a) * 14}" cy="${54 + Math.sin(a) * 14}" r="1.2"/>`; }).join('')}</g>`,
    'il-lincoln': `<defs><linearGradient id="illn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#2E4FA8"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#illn)"/>
 <g opacity=".9" transform="translate(-20 -8) scale(1.2 1.1)"><path d="M88 86 C88 72 92 66 100 64 C108 66 112 72 112 86 Z" fill="#7E8EBE"/><ellipse cx="100" cy="52" rx="10" ry="13" fill="#C9D0E6"/><path d="M90 46 C90 34 110 34 110 46 C106 42 94 42 90 46 Z" fill="#5A6A9E"/><path d="M92 58 C94 68 106 68 108 58 C106 64 94 64 92 58 Z" fill="#5A6A9E"/><path d="M94 49 h4 M102 49 h4 M100 50 v5" stroke="#5A6A9E" stroke-width="1.3" fill="none"/></g>`,
    'il-1983': `<rect width="200" height="100" fill="#fff"/><rect width="200" height="22" fill="#A8D0F2"/><rect y="22" width="200" height="2" fill="#1F3FA8"/><rect y="26" width="200" height="1" fill="#1F3FA8"/>
 <path d="M66 100 V90 Q66 86 70 86 H130 Q134 86 134 90 V100" fill="none" stroke="#9AA3B0" stroke-width="1"/>`,
    'mi-pure': `<rect width="200" height="100" fill="#fff"/><path d="M0 76 C50 70 120 80 200 70 V100 H0 Z" fill="#1F55C8"/><path d="M0 78 C50 72 120 82 200 72" stroke="#7EB0F0" stroke-width="1.4" fill="none"/>`,
    'mi-gov': `<rect width="200" height="100" fill="#fff"/><rect y="0" width="200" height="22" fill="#1F2FD8"/>`,
    'mi-mackinac': `<defs><linearGradient id="mimk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#FFF6C0"/><stop offset=".7" stop-color="#F7C21E"/><stop offset=".72" stop-color="#E89A2A"/><stop offset="1" stop-color="#2E5FA8"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#mimk)"/>
 <g fill="#2A3A4A"><rect x="44" y="34" width="5" height="54"/><rect x="150" y="34" width="5" height="54"/><rect x="0" y="80" width="200" height="3"/></g>
 <path d="M0 76 Q46 30 46 34 Q100 76 152 34 Q152 30 200 76" stroke="#2A3A4A" stroke-width="1.6" fill="none"/>
 <g stroke="#2A3A4A" stroke-width=".6">${[...Array(20)].map((_, i) => { const x = 50 + i * 5; const t = (x - 46) / 106; const y = 34 + 4 * 42 * t * (1 - t) * 0.95; return `<path d="M${x} ${y.toFixed(1)} V80"/>`; }).join('')}</g>`,
    'mi-water': `<rect width="200" height="100" fill="#14206A"/>`,

    // ---------- Midwest and South batch 3: WI, MN, IA, MO, AR, LA, TX, OK (from licenseplates.cc references, Dec 2026) ----------
    'wi-std': `<rect width="200" height="100" fill="#fff"/><rect y="20" width="200" height="1.6" fill="#1F3FA8"/>
 <circle cx="128" cy="12" r="6" fill="#F5962A"/><path d="M134 16 C140 8 150 10 156 14 C162 10 170 10 176 16 H134 Z" fill="#2E8AA8"/><path d="M178 16 V10 L184 6 L190 10 V16 Z" fill="#C8202A"/><path d="M146 6 q3 -2 6 0 M154 4 q3 -2 6 0" stroke="#333" stroke-width=".8" fill="none"/>`,
    'wi-black': `<rect width="200" height="100" fill="#111"/>`,
    'mn-white': `<rect width="200" height="100" fill="#fff"/><rect x="4" y="4" width="192" height="92" rx="4" fill="none" stroke="#111" stroke-width="1.4"/>`,
    'mn-loon': `<defs><linearGradient id="mnln" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8A04A"/><stop offset=".4" stop-color="#F6D6A0"/><stop offset=".6" stop-color="#7E9AB8"/><stop offset="1" stop-color="#2A3E6A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#mnln)"/>
 <g fill="#B5532A" opacity=".7">${[...Array(10)].map((_, i) => `<circle cx="${120 + i * 9}" cy="${8 + (i % 3) * 5}" r="8"/>`).join('')}</g>
 <path d="M8 80 C8 70 20 64 38 66 L46 64 C44 56 50 50 56 50 C62 50 64 56 64 58 L76 60 L64 62 C62 66 58 68 56 70 C60 78 50 84 34 84 C20 84 8 84 8 80 Z" fill="#141819"/>
 <circle cx="59" cy="55" r="1.2" fill="#C8202A"/><g fill="#fff">${[...Array(10)].map((_, i) => `<rect x="${16 + (i % 5) * 5}" y="${72 + Math.floor(i / 5) * 4}" width="1.6" height="1.6"/>`).join('')}</g>`,
    'mn-black': `<rect width="200" height="100" fill="#111"/><path d="M92 42 L104 42 L104 46 L108 50 L106 58 L108 64 L96 64 L96 52 L92 48 Z" fill="none" stroke="#fff" stroke-width="1.2"/>`,
    'ia-farm': `<defs><linearGradient id="iafm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FAEE8"/><stop offset=".4" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#iafm)"/>
 <g fill="#fff" stroke="#D8DEE4" stroke-width=".8"><path transform="translate(-44 0)" d="M60 40 h14 v-10 h10 v14 h12 v-8 h10 v12 h20 V60 H60 Z"/></g>
 <g fill="none" stroke="#B5BCC4" stroke-width=".9"><path d="M20 80 h170"/><path transform="translate(-28 0)" d="M140 80 V40 q8 -8 16 0 V80 M136 80 V56 h-10 v24 M100 80 V66 l10 -8 l10 8 V80 M40 80 l6 -8 h10 l6 8"/></g>`,
    'ia-sky': `<rect width="200" height="100" fill="#fff"/><rect width="200" height="24" fill="#2E9AC8"/>
 <path d="M0 24 V16 h6 v-6 h4 v10 h6 v-14 h5 v14 h8 v-4 h6 v8 h6 V24 Z M150 24 V14 h8 v-6 h4 v6 h8 v10 Z" fill="#fff"/><path d="M178 6 V24 M178 6 l-6 -3 M178 6 l6 -3 M178 6 v-6" stroke="#fff" stroke-width="1.2"/>
 <rect y="76" width="200" height="24" fill="#A8C84A"/><g stroke="#7AA03A" stroke-width="1">${[...Array(60)].map((_, i) => `<path d="M${i * 3.4} 78 l${(i % 3) - 1} -${6 + (i * 7) % 8}"/>`).join('')}</g>`,
    'ia-black': `<rect width="200" height="100" fill="#111"/>`,
    'mo-seal': `<rect width="200" height="100" fill="#fff"/>
 <g fill="none" stroke="#C8202A" stroke-width="1"><path d="M0 8 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M0 11 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#1F3FA8"/></g>
 <g fill="none" stroke="#1F3FA8" stroke-width="1"><path d="M0 90 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M0 93 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#C8202A"/></g>
 <circle cx="100" cy="54" r="28" fill="none" stroke="#DCE0E6" stroke-width="2"/><circle cx="100" cy="54" r="21" fill="none" stroke="#DCE0E6" stroke-width="1"/><path d="M90 46 h20 v10 q0 8 -10 12 q-10 -4 -10 -12 Z M90 54 h20 M100 46 v8" fill="none" stroke="#C3CAD4" stroke-width="1.4"/><g fill="#C3CAD4"><circle cx="93" cy="41" r="1.2"/><circle cx="100" cy="39" r="1.2"/><circle cx="107" cy="41" r="1.2"/></g>`,
    'mo-bird': `<defs><linearGradient id="mobd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#7EC0EC"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#mobd)"/>
 <path d="M70 28 H118 L120 40 L126 46 L128 62 L134 70 L130 80 L110 80 L108 86 L76 84 Z" fill="none" stroke="#1F3FA8" stroke-width="1.2"/>
 <g transform="translate(-2 -14)"><path d="M88 82 C88 76 92 72 98 72 L102 70 L104 74 L108 76 L102 78 C100 82 96 84 92 84 Z" fill="#2F64C8"/><path d="M94 78 q4 4 8 0" fill="#E8922A"/></g>`,
    'mo-1998': `<defs><linearGradient id="mo98" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset=".85" stop-color="#B5D6EE"/><stop offset=".86" stop-color="#2E8A4A"/><stop offset="1" stop-color="#1E6A3A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#mo98)"/><path d="M68 22 q8 -3 16 0 t16 0 t16 0 t16 0" stroke="#1F3FA8" stroke-width="1.4" fill="none"/>`,
    'ar-std': `<rect width="200" height="100" fill="#fff"/><path d="M100 44 L108 52 L100 64 L92 52 Z" fill="#E2EEF6" stroke="#9AB4CC" stroke-width="1"/><path d="M92 52 H108 M96 48 L100 64 L104 48" stroke="#9AB4CC" stroke-width=".6" fill="none"/>`,
    'ar-bear': `<defs><linearGradient id="arbr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8F2E0"/><stop offset=".5" stop-color="#B5CC9A"/><stop offset="1" stop-color="#4E7A3A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#arbr)"/>
 <g fill="#3E6A2E">${[...Array(6)].map((_, i) => `<circle cx="${i * 8}" cy="${10 + i * 6}" r="10"/>`).join('')}</g>
 <path d="M140 96 C138 80 144 66 156 60 C158 52 164 48 170 50 L174 46 L176 52 C180 56 182 62 178 66 C186 74 188 86 184 96 Z" fill="#141414"/>
 <path d="M124 96 C122 88 126 82 132 82 L134 78 L136 82 C140 86 140 92 138 96 Z" fill="#1E1E1E"/>`,
    'la-std': `<rect width="200" height="100" fill="#fff"/><rect x="4" y="4" width="192" height="92" rx="6" fill="none" stroke="#1F2F8A" stroke-width="2.4"/>`,
    'la-pelican': `<defs><linearGradient id="lapl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#FDF2A8"/><stop offset=".75" stop-color="#F7C24A"/><stop offset="1" stop-color="#F09A5A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#lapl)"/><rect x="3" y="3" width="194" height="94" rx="5" fill="none" stroke="#111" stroke-width="1.6"/>
 <path d="M140 92 C136 80 138 66 146 58 C144 48 146 38 152 34 C156 32 160 36 158 42 L176 54 L158 48 C156 52 156 56 158 58 C166 66 166 82 160 92 Z" fill="#9A8A7A"/>
 <path d="M152 34 C154 30 158 30 160 34" stroke="#F6EFE0" stroke-width="3" fill="none"/><path d="M150 92 v6 M156 92 v6" stroke="#6A5A4A" stroke-width="1.6"/>`,
    'la-nola': `<rect width="200" height="100" fill="#fff"/><rect x="4" y="4" width="192" height="92" rx="6" fill="none" stroke="#1F2F8A" stroke-width="2.4"/>
 <path d="M14 66 C14 56 20 50 26 48 L30 40 L34 46 C38 48 40 54 38 58 L44 60 L36 64 L34 74 L30 66 L22 70 Z" fill="#1F2F8A"/>`,
    'tx-flag': `<rect width="200" height="100" fill="#fff"/>
 <g transform="translate(150 6)"><path d="M0 0 C10 -2 18 4 30 0 V16 C18 20 10 14 0 16 Z" fill="#fff" stroke="#DDD" stroke-width=".6"/><path d="M0 8 C10 6 18 12 30 8 V16 C18 20 10 14 0 16 Z" fill="#C8202A"/><path d="M0 0 h10 v16 h-10 Z" fill="#1F2F8A"/><path transform="translate(5 8)" d="M0 -3.4 l1 2.3 2.4 .2 -1.9 1.6 .6 2.4 -2.1 -1.3 -2.1 1.3 .6 -2.4 -1.9 -1.6 2.4 -.2Z" fill="#fff"/></g>
 <path d="M96 52 h4 v-4 h2 v4 h4 l-2 6 l-4 2 l-2 -2 Z" fill="#C8202A"/>`,
    'tx-sky': `<defs><linearGradient id="txsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F7FD8"/><stop offset=".5" stop-color="#BFE0F6"/><stop offset=".85" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#txsk)"/><path d="M0 0 H60 L40 30 L0 34 Z" fill="#C8202A" opacity=".85"/><path transform="translate(14 14)" d="M0 -8 l2.4 5.4 5.8 .6 -4.4 3.8 1.3 5.7 -5.1 -3 -5.1 3 1.3 -5.7 -4.4 -3.8 5.8 -.6Z" fill="#fff"/>
 <g fill="#fff" opacity=".8"><ellipse cx="150" cy="30" rx="30" ry="9"/><ellipse cx="80" cy="44" rx="40" ry="8"/></g>
 <path d="M0 86 C30 80 60 84 100 82 C140 80 170 84 200 82 V100 H0 Z" fill="#1F3F8A"/>`,
    'tx-old': `<rect width="200" height="100" fill="#fff"/><path d="M0 0 H200 V20 C140 26 60 26 0 20 Z" fill="#1F2F8A"/><circle cx="184" cy="10" r="4" fill="#fff"/><circle cx="186" cy="9" r="4" fill="#1F2F8A"/>
 <path d="M8 10 h20 l6 3 l-6 3 h-20 Z" fill="#fff"/><rect y="88" width="200" height="12" fill="#1F2F8A"/>
 <path d="M0 88 C40 84 60 86 100 84 C140 82 160 86 200 84 V88 Z" fill="#1F2F8A"/>
 <g transform="translate(34 0)" fill="#1F2F8A"><path d="M130 84 l4 -10 h10 l2 -6 l3 6 l-2 10 Z"/><circle cx="138" cy="66" r="2"/></g><path d="M96 46 h4 v-4 h2 v4 h4 l-2 6 l-4 2 l-2 -2 Z" fill="#C8202A"/>`,
    'ok-bird': `<defs><linearGradient id="okbd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8F3FB"/><stop offset="1" stop-color="#9CCBEA"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#okbd)"/>
 <path d="M10 30 C40 20 70 26 96 44 L120 34 L150 30 L124 46 L200 60 L120 54 L130 100 H100 L104 60 C70 56 40 44 10 30 Z" fill="#fff"/>
 <path d="M96 50 h10 v-4 h8 v10 h-14 v-6 Z" fill="#111"/>`,
    'ok-archer': `<defs><linearGradient id="okar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#E8F3FB"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#okar)"/><rect y="84" width="200" height="16" fill="#1F3F8A"/>
 <path d="M10 84 C10 70 16 60 24 56 L22 46 C22 40 28 38 30 42 L32 50 L40 42 L44 44 L36 56 C40 64 40 74 38 84 Z" fill="#2A3240"/><path d="M48 20 C56 36 56 56 46 72" stroke="#2A3240" stroke-width="1.6" fill="none"/>`,
    'ok-bison': `<defs><linearGradient id="okbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FA8E8"/><stop offset=".45" stop-color="#DCEEFA"/><stop offset=".55" stop-color="#C8B46A"/><stop offset="1" stop-color="#9A8A3A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#okbs)"/>
 <path d="M110 70 C110 56 120 48 134 48 C140 42 150 40 156 44 C162 46 166 52 166 58 L170 60 L166 66 L162 68 L162 80 H156 L154 70 H130 L128 80 H122 L120 70 C114 70 110 70 110 70 Z" fill="#4A3220"/>`,

    // ---------- Plains and Mountains batch 4: KS, NE, SD, ND, MT, WY, CO, NM (from licenseplates.cc references, Dec 2026) ----------
    'ks-seal': `<defs><linearGradient id="kssl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD8F2"/><stop offset="1" stop-color="#9CC0E6"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#kssl)"/><g fill="none" stroke="#E8F1FA" stroke-width="1.6"><circle cx="150" cy="100" r="56"/><circle cx="150" cy="100" r="44"/></g>
 <g fill="#E8F1FA">${[...Array(34)].map((_, i) => { const a = Math.PI * (1.08 + i / 33 * 0.84); return `<circle cx="${(150 + Math.cos(a) * 36).toFixed(1)}" cy="${(100 + Math.sin(a) * 36).toFixed(1)}" r="1.2"/>`; }).join('')}</g>`,
    'ks-capitol': `<defs><linearGradient id="kscp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E9AE0"/><stop offset=".6" stop-color="#E8F3FB"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#kscp)"/><g fill="#fff" opacity=".85"><ellipse cx="60" cy="40" rx="40" ry="12"/><ellipse cx="150" cy="34" rx="30" ry="10"/></g>
 <g fill="#F4F2EC" stroke="#9A968C" stroke-width=".8"><rect x="60" y="66" width="80" height="20"/><rect x="88" y="52" width="24" height="14"/><path d="M90 52 Q100 30 110 52 Z"/><rect x="98" y="26" width="4" height="8"/></g>
 <g stroke="#D9A23A" stroke-width="1.4">${[...Array(14)].map((_, i) => `<path d="M${20 + i * 3} 100 q2 -12 ${(i % 2 ? 6 : -2)} -${20 + (i * 5) % 12}"/>`).join('')}</g>`,
    'ne-sower': `<rect width="200" height="100" fill="#fff"/><rect width="200" height="22" fill="#222A44"/><rect x="170" y="3" width="24" height="16" fill="#fff"/>
 <g fill="#C4C4C4" stroke="#8A8A8A" stroke-width=".6"><path d="M94 90 h12 l-2 -6 h-8 Z"/><path d="M96 84 L98 56 L94 46 L100 34 L104 40 L110 36 L106 48 L104 56 L106 84 Z"/><circle cx="100" cy="30" r="4"/></g>`,
    'ne-meadowlark': `<defs><linearGradient id="nemd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#F5DC7A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#nemd)"/>
 <path d="M40 100 C70 80 120 50 180 30" stroke="#5A8A3A" stroke-width="2" fill="none"/><g fill="#E9C21E">${[...Array(18)].map((_, i) => `<circle cx="${110 + (i * 37) % 80}" cy="${20 + (i * 23) % 50}" r="${2 + (i % 3)}"/>`).join('')}</g>
 <path d="M8 52 C8 40 16 32 26 32 L32 28 L34 34 C40 40 40 52 32 60 L28 80 L26 62 C18 64 10 60 8 52 Z" fill="#B58A4A"/><path d="M14 46 C18 54 28 56 32 48 C30 58 20 60 14 46 Z" fill="#F2D02A"/><path d="M18 50 l6 4 l6 -4" stroke="#111" stroke-width="1.6" fill="none"/>`,
    'ne-outline': `<defs><linearGradient id="neol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#7EB8EA"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#neol)"/>
 <path d="M6 14 H150 L156 20 L170 22 L180 30 L184 44 L190 60 L194 88 H44 V58 H6 Z" fill="none" stroke="#C8202A" stroke-width="1.6"/>`,
    'sd-rushmore': `<defs><linearGradient id="sdrm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5FAEE8"/><stop offset=".45" stop-color="#E8F3FB"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#sdrm)"/>
 <path d="M0 100 V40 C10 30 20 32 30 40 C40 24 56 24 66 36 C76 22 92 24 100 36 C110 26 124 26 132 40 C146 34 160 40 170 52 C184 48 196 54 200 60 V100 Z" fill="#C9BFAE"/>
 <g transform="translate(48.5 16) scale(.6 .7)"><g fill="#A8A08E">${[20, 54, 92, 128].map((x) => `<ellipse cx="${x + 8}" cy="56" rx="10" ry="14"/>`).join('')}</g>
 <g fill="#8A8270">${[20, 54, 92, 128].map((x) => `<path d="M${x + 3} 52 h3 M${x + 10} 52 h3 M${x + 6} 62 h4"/><rect x="${x + 2}" y="51" width="4" height="2"/><rect x="${x + 10}" y="51" width="4" height="2"/>`).join('')}</g></g>`,
    'nd-bison': `<defs><linearGradient id="ndbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EB8EA"/><stop offset=".5" stop-color="#F6E6C8"/><stop offset=".7" stop-color="#F0A64A"/><stop offset=".8" stop-color="#6A5A4A"/><stop offset="1" stop-color="#3A2E24"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#ndbs)"/>
 <path d="M146 84 C146 72 154 66 164 66 C168 60 176 58 182 62 C188 64 190 70 190 74 L194 76 L190 82 V90 H184 L182 84 H162 L160 90 H154 V84 Z" fill="#2A2018"/>`,
    'nd-spirit': `<defs><linearGradient id="ndsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F86D8"/><stop offset=".6" stop-color="#E8F3FB"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#ndsp)"/><path d="M0 78 C40 74 80 76 120 72 C160 70 180 74 200 72 V86 H0 Z" fill="#8A7A9A"/><rect y="86" width="200" height="14" fill="#E9B93A"/>
 <path d="M14 84 C14 76 20 72 26 72 C30 68 36 66 40 70 L44 74 L40 80 V86 H36 V82 H22 V86 H18 Z" fill="#8A2A1A"/>`,
    'mt-std': `<rect width="200" height="100" fill="#1B1F6E"/><rect x="3" y="3" width="194" height="94" rx="4" fill="none" stroke="#fff" stroke-width="1.4"/>
 <path d="M8 18 H60 L64 26 L70 30 L66 40 L74 50 L80 60 L90 66 L100 64 L104 72 L190 72 L190 90 L8 90 Z" fill="none" stroke="#fff" stroke-width="1.8"/>`,
    'wy-bison': `<rect width="200" height="100" fill="#fff"/><rect x="4" y="4" width="192" height="92" rx="5" fill="#1F2A5A" stroke="#C8202A" stroke-width="3"/><rect x="4" y="4" width="192" height="20" fill="#fff"/>
 <g transform="translate(31 18) scale(.65)"><path d="M50 80 C50 56 70 40 100 40 C116 34 136 34 148 44 C158 50 162 62 160 72 L156 80 V92 H146 L144 80 H74 L72 92 H62 L60 80 Z" fill="#9AA3B0"/>
 <path d="M70 52 L78 46 L84 52 L80 60 L86 66 L80 72 L72 66 L66 70 L64 62 Z" fill="#fff"/></g>`,
    'co-green': `<rect width="200" height="100" fill="#fff"/>
 <path d="M0 26 L14 14 L24 20 L40 6 L56 18 L70 10 L84 20 L100 4 L116 18 L132 8 L150 20 L166 10 L182 18 L200 8 V30 H0 Z" fill="#1E6A3A"/>
 <path d="M34 10 l6 -4 l6 6 M94 10 l6 -6 l6 6 M126 12 l6 -4 l6 6" stroke="#fff" stroke-width="1.6" fill="none"/>`,
    'co-black': `<rect width="200" height="100" fill="#111"/><rect x="4" y="4" width="192" height="92" rx="4" fill="none" stroke="#fff" stroke-width="1"/>`,
    'nm-yellow': `<rect width="200" height="100" fill="#FFF23A"/>
 <g fill="none" stroke="#2E8AA8" stroke-width="1.6"><path d="M4 8 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 M144 8 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4"/></g>
 <path d="M10 92 q4 -16 0 -26 M14 92 q2 -14 6 -22 M18 92 q-2 -12 -8 -16" stroke="#5A8A2A" stroke-width="1.4" fill="none"/>
 <g transform="translate(-60 0)"><g transform="translate(100 46)"><circle r="5" fill="#C8202A"/><g stroke="#C8202A" stroke-width="1.6">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><path d="M7 -4 H16 M7 -1.4 H18 M7 1.4 H18 M7 4 H16"/></g>`).join("")}</g></g></g>`,
    'nm-turq': `<rect width="200" height="100" fill="#1BA8B8"/><rect x="4" y="4" width="192" height="92" rx="4" fill="none" stroke="#F2E23A" stroke-width="2"/><g transform="translate(-70 4)"><g transform="translate(100 46)"><circle r="5" fill="#C8202A" stroke="#F2E23A"/><g stroke="#C8202A" stroke-width="1.6">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><path d="M7 -4 H16 M7 -1.4 H18 M7 1.4 H18 M7 4 H16"/></g>`).join("")}</g></g></g>`,
    'nm-balloon': `<defs><linearGradient id="nmbl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#FCEF6A"/><stop offset="1" stop-color="#C8202A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#nmbl)"/>
 <path d="M8 40 C8 16 28 6 40 6 C52 6 64 18 64 40 C64 56 52 66 44 72 H36 C28 66 8 56 8 40 Z" fill="#F5962A"/><path d="M36 6 C30 20 30 50 38 72 M44 6 C50 20 50 50 42 72" stroke="#C8202A" stroke-width="3" fill="none"/>
 <rect x="34" y="78" width="12" height="8" fill="#6A4A2A"/><path d="M36 72 L35 78 M44 72 L45 78" stroke="#333" stroke-width=".8"/>
 <g transform="translate(-74 -28) scale(1)"><g transform="translate(100 46)"><circle r="5" fill="#C8202A"/><g stroke="#C8202A" stroke-width="1.6">${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><path d="M7 -4 H16 M7 -1.4 H18 M7 1.4 H18 M7 4 H16"/></g>`).join("")}</g></g></g>`,

    // ---------- West batch 5: AZ, UT, NV, ID, WA, OR, CA, AK, HI (from licenseplates.cc references, Dec 2026) ----------
    'az-sunset': `<defs><linearGradient id="azss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2EB8D8"/><stop offset=".3" stop-color="#E8F7FB"/><stop offset=".6" stop-color="#fff"/><stop offset=".85" stop-color="#F7D23A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#azss)"/><circle cx="78" cy="86" r="5" fill="#fff"/>
 <path d="M0 100 V90 L24 86 L40 88 L70 88 L200 90 V100 Z" fill="#6A2A8A"/>
 <g fill="#2F7A33" stroke="#1E4F22" stroke-width=".8" stroke-linejoin="round"><path d="M10.5 90 V42 q0 -4 3.5 -4 q3.5 0 3.5 4 V90 Z"/><path d="M10.5 66 H6.5 q-3 0 -3 -3 V52 q0 -2.6 2.4 -2.6 q2.4 0 2.4 2.6 V60 H10.5 Z"/><path d="M17.5 60 H21 V48 q0 -2.6 2.4 -2.6 q2.4 0 2.4 2.6 V60 q0 3.4 -3.4 3.4 H17.5 Z"/></g>
 <path d="M96 90 V80 M96 84 h-3 v-4 M96 82 h3 v-4 M190 90 V76 M190 82 h-3 v-4 M190 80 h3 v-5" stroke="#3A5A2A" stroke-width="1.6" fill="none"/>`,
    'az-maroon': `<rect width="200" height="100" fill="#7A1416"/><rect x="4" y="4" width="192" height="92" rx="4" fill="none" stroke="#fff" stroke-width="1.6"/>
 <path d="M100 70 V44 q0 -4 3 -4 q3 0 3 4 V52 M100 58 h-6 v-8 q0 -3 2 -3 q2 0 2 3 v4 M106 54 h4 v-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/>`,
    'ut-arch': `<rect width="200" height="100" fill="#fff"/><rect width="200" height="44" fill="#5FB3E6"/><g fill="#fff"><ellipse cx="40" cy="40" rx="30" ry="6"/><ellipse cx="170" cy="38" rx="30" ry="6"/></g>
 <rect y="56" width="200" height="30" fill="#E8902A"/><path d="M0 70 H200" stroke="#D27A1A" stroke-width="3"/>
 <path d="M70 92 L76 40 C80 20 100 12 116 18 C130 24 134 40 132 60 L136 92 H124 L122 60 C122 44 114 36 104 36 C92 36 86 46 86 60 L84 92 Z" fill="#D4572A"/>`,
    'ut-ski': `<defs><linearGradient id="utsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B5622A"/><stop offset=".22" stop-color="#C87A3A"/><stop offset=".23" stop-color="#fff"/><stop offset="1" stop-color="#DCEEFA"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#utsk)"/>
 <path d="M0 60 C40 50 70 62 110 56 C150 50 180 58 200 54" stroke="#BFD8EE" stroke-width="10" fill="none" opacity=".7"/>
 <g transform="translate(-14 0)"><g fill="#9CC8E8"><circle cx="118" cy="44" r="4"/><path d="M114 48 L106 62 L114 66 L118 78 L122 76 L120 64 L126 58 L120 48 Z"/></g><path d="M96 82 L136 74 M100 72 L92 56 M130 62 L140 72" stroke="#7AA8D0" stroke-width="1.4"/></g>`,
    'nv-mtn': `<rect width="200" height="100" fill="#BCC6D0"/>
 <path d="M0 100 V76 L20 66 L36 72 L56 60 L76 72 L100 62 L120 74 L140 60 L162 70 L182 58 L200 66 V100 Z" fill="#D9A25A"/>
 <path d="M20 66 L28 70 L36 72 M56 60 L64 66 M140 60 L148 66 M182 58 L188 62" stroke="#fff" stroke-width="3" fill="none"/>
 <path d="M0 100 V84 L40 80 L80 86 L120 80 L160 86 L200 82 V100 Z" fill="#8A6A3A" opacity=".6"/>`,
    'nv-silver': `<rect width="200" height="100" fill="#fff"/>
 <path d="M0 40 L20 30 L40 60 L60 90 H0 Z" fill="#D0D4D8"/><path d="M60 70 L100 40 L116 30 L130 44 L150 66 L200 70 V90 H60 Z" fill="#E2E6EA"/><path d="M110 34 L116 30 L122 36 L116 38 Z" fill="#fff"/>
 <path d="M14 32 C12 26 18 22 22 24 C26 22 28 28 24 30 L22 36 L16 36 Z" fill="#8A8E94"/>
 <path d="M180 90 V60 M180 70 L170 60 M180 66 L192 56 M180 76 L190 70" stroke="#9A9EA4" stroke-width="1.6" fill="none"/>`,
    'id-scenic': `<defs><linearGradient id="idsc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A01A1A"/><stop offset=".22" stop-color="#E8B8B8"/><stop offset=".3" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#idsc)"/>
 <path d="M0 80 L14 70 L26 76 L40 64 L56 74 L74 62 L92 72 L110 64 L130 74 L150 62 L170 72 L188 64 L200 70 V86 H0 Z" fill="#BCC8E8"/>
 <g fill="#1A2A5A">${[...Array(50)].map((_, i) => `<path d="M${i * 4} 90 l2 -${6 + (i * 7) % 6} l2 ${6 + (i * 7) % 6} Z"/>`).join('')}</g><rect y="88" width="200" height="12" fill="#1A2A5A"/>`,
    'id-cent': `<defs><linearGradient id="idct" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A1A3A"/><stop offset=".22" stop-color="#E8B8C8"/><stop offset=".3" stop-color="#fff"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#idct)"/>
 <path d="M0 80 L14 70 L26 76 L40 64 L56 74 L74 62 L92 72 L110 64 L130 74 L150 62 L170 72 L188 64 L200 70 V86 H0 Z" fill="#BCC8E8"/>
 <path d="M16 88 L20 36 L24 88 Z M10 60 L20 40 L30 60 Z M8 74 L20 50 L32 74 Z M6 88 L20 62 L34 88 Z" fill="#1A4A3A"/><rect y="86" width="200" height="14" fill="#1A2A5A"/>`,
    'wa-rainier': `<rect width="200" height="100" fill="#fff"/>
 <path d="M0 96 C20 90 40 84 60 74 C80 60 90 44 100 40 C112 40 120 50 136 60 C156 72 180 86 200 92 V100 H0 Z" fill="#B5D6F2"/>
 <path d="M86 50 C92 44 96 40 100 40 C108 40 114 46 120 52 L112 54 L106 50 L98 56 L92 52 Z M60 74 L70 70 L76 76 M140 64 L150 70 L144 72" fill="#fff"/>`,
    'wa-black': `<rect width="200" height="100" fill="#111"/>`,
    'or-tree': `<defs><linearGradient id="ortr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7EC0EC"/><stop offset=".7" stop-color="#E8F3FB"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#ortr)"/>
 <path d="M0 70 C20 40 40 30 60 36 C80 42 90 60 100 66 C110 60 130 30 150 28 C170 26 190 50 200 60 V100 H0 Z" fill="#C8C8E0"/>
 <path d="M100 92 L100 20 M90 34 L100 22 L110 34 Z M86 46 L100 30 L114 46 Z M84 58 L100 42 L116 58 Z M82 72 L100 54 L118 72 Z M80 86 L100 66 L120 86 Z" fill="#2E9A6A" stroke="#2E9A6A"/>
 <g fill="#1A3A6A">${[...Array(10)].map((_, i) => `<path d="M${10 + i * 6} 96 l3 -${8 + (i * 5) % 6} l3 ${8 + (i * 5) % 6} Z M${136 + i * 6} 96 l3 -${8 + (i * 5) % 6} l3 ${8 + (i * 5) % 6} Z"/>`).join('')}</g>`,
    'or-trail': `<defs><linearGradient id="ortl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E7FC8"/><stop offset=".35" stop-color="#E8F3FB"/><stop offset=".65" stop-color="#F7E23A"/><stop offset=".85" stop-color="#3EB88A"/><stop offset="1" stop-color="#2E8A6A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#ortl)"/>
 <g transform="translate(64 26)" stroke="#4A3A2A" stroke-width="1.2"><path d="M8 34 C4 14 10 2 36 2 C62 2 68 14 64 34 Z" fill="#fff"/><path d="M20 4 V34 M36 2 V34 M52 4 V34" fill="none"/><rect x="4" y="34" width="64" height="5" fill="#8A6A3A"/><circle cx="14" cy="44" r="8" fill="none" stroke-width="2"/><circle cx="58" cy="44" r="8" fill="none" stroke-width="2"/><path d="M-16 38 H4"/></g>`,
    'or-salmon': `<rect width="200" height="100" fill="#fff"/><rect width="200" height="22" fill="#2EB8C8"/><rect y="80" width="200" height="20" fill="#2EB8C8"/>
 <defs><linearGradient id="orsm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2EB8C8"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><rect y="22" width="200" height="10" fill="url(#orsm)"/>
 <g transform="translate(26.5 16) scale(.7)"><path d="M50 54 C70 40 110 38 140 46 L160 36 L156 54 L162 70 L140 60 C110 68 76 68 50 54 Z" fill="#E8D8D8" stroke="#B5A0A0" stroke-width=".8"/><path d="M60 54 C90 60 120 58 140 54" stroke="#E89AA0" stroke-width="3" fill="none"/><circle cx="60" cy="50" r="1.4" fill="#333"/></g>`,
    'ca-std': `<rect width="200" height="100" fill="#fff"/>`,
    'ca-whale': `<defs><linearGradient id="cawh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8F3FB"/><stop offset=".4" stop-color="#7EB8EA"/><stop offset="1" stop-color="#2E6FC8"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#cawh)"/>
 <path d="M95 72 L98 100 H116 L112 72 Z" fill="#3E7FC8"/><path transform="translate(47 16) scale(.53 .62)" d="M30 40 C50 36 70 44 84 56 C88 70 96 86 100 100 H120 C116 86 112 70 116 56 C130 44 150 36 170 40 C160 46 140 46 124 54 C114 46 86 46 76 54 C60 46 40 46 30 40 Z" fill="#3E7FC8"/>`,
    'ca-black': `<rect width="200" height="100" fill="#111"/><rect x="4" y="4" width="192" height="92" rx="4" fill="none" stroke="#333" stroke-width="1"/>`,
    'ak-yellow': `<rect width="200" height="100" fill="#E2C81E"/><rect x="4" y="4" width="192" height="92" rx="4" fill="none" stroke="#1F2F8A" stroke-width="2"/>`,
    'ak-bear': `<defs><radialGradient id="akbr" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#F7A04A"/><stop offset=".5" stop-color="#FBE0C0"/><stop offset="1" stop-color="#BFE0F6"/></radialGradient></defs>
 <rect width="200" height="100" fill="url(#akbr)"/><path d="M0 80 C40 74 80 78 120 76 C160 74 180 78 200 76 V100 H0 Z" fill="#fff"/>
 <path d="M90 92 C88 78 88 64 92 56 C88 50 90 44 94 42 L96 36 L100 40 L104 36 L106 42 C110 44 112 50 108 56 C112 64 112 78 110 92 Z" fill="#8A3A1A"/>`,
    'ak-gold': `<rect width="200" height="100" fill="#fff"/><path d="M0 0 H200 V26 C150 30 140 40 100 36 C60 32 40 40 0 30 Z" fill="#1F2FD8"/><circle cx="26" cy="14" r="6" fill="#F7D23A"/>
 <rect y="66" width="200" height="34" fill="#FFF23A"/><path d="M0 66 C40 60 80 64 120 62 C160 60 180 64 200 62 V68 H0 Z" fill="#fff"/>
 <g fill="#111">${[...Array(14)].map((_, i) => `<path d="M${8 + i * 6} 96 v-6 h2 v6 Z"/><circle cx="${9 + i * 6}" cy="${88}" r="1.4"/>`).join('')}</g>
 <path d="M90 90 C100 80 96 70 104 60 C110 50 104 40 110 30" stroke="#111" stroke-width="2.4" stroke-dasharray="2 2" fill="none"/>`,
    'hi-rainbow': `<rect width="200" height="100" fill="#fff"/>
 <g fill="none" stroke-width="3">${['#E8202A', '#F5962A', '#F7D23A', '#3EB84A', '#2E8AD8', '#7A3AB8'].map((c, i) => `<path d="M${6 + i * 3} 100 C${16 + i * 3} 20 ${184 - i * 3} 20 ${194 - i * 3} 100" stroke="${c}"/>`).join('')}</g>`,
    'hi-park': `<defs><linearGradient id="hipk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0A64A"/><stop offset=".45" stop-color="#F6D0A8"/><stop offset=".55" stop-color="#6A6A9A"/><stop offset="1" stop-color="#2A2A5A"/></linearGradient></defs>
 <rect width="200" height="100" fill="url(#hipk)"/>
 <path d="M40 60 C80 50 120 56 160 52 C180 50 190 54 200 54 V70 C160 72 120 66 80 72 C60 74 50 70 40 70 Z" fill="#8A6A8A"/>
 <path d="M10 100 C10 80 12 60 20 50 C18 42 22 34 30 34 C36 34 40 40 38 46 L44 48 L38 50 C40 60 44 80 44 100 Z" fill="#F4EFE4"/><path d="M22 36 C26 32 34 32 38 40 L30 42 Z" fill="#111"/>`,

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
