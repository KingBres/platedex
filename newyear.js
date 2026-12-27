/* New Year's 2027 look: two days only, Dec 31, 2026 and Jan 1, 2027 (the phone's own clock).
   It takes over from the winter look, then hands back to it on Jan 2. season.js decides
   when it's on; this file only draws it. The colors and layout are in styles.css (body.nye). */
(() => {
  'use strict';

  const INK = '#1F2A44';
  const pad = (n) => String(n).padStart(2, '0');
  const EVE = '2026-12-31', DAY = '2027-01-01';
  const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const active = (d = new Date()) => key(d) === EVE || key(d) === DAY;

  // ---------- Costumes for the state shields ----------
  // Drawn around a 52 x 58 shield whose top left corner is 0,0. The shield keeps its own
  // border, so bronze, silver and gold still show. States take turns by their number.
  const INSIDE = 'M3 9 Q3 3 9 3 H43 Q49 3 49 9 V38 Q48 55 26 55 Q4 55 3 38 Z';
  const eyes = (y) => `<circle cx="17" cy="${y}" r="2.4" fill="${INK}"/><circle cx="35" cy="${y}" r="2.4" fill="${INK}"/><circle cx="17.8" cy="${y - 0.9}" r=".8" fill="#fff"/><circle cx="35.8" cy="${y - 0.9}" r=".8" fill="#fff"/>`;
  const COSTUMES = {
    // Party animal: striped cone hat, big grin, blower going off
    party: `<path d="${INSIDE}" fill="#F7CF52"/>${eyes(14)}
      <path d="M12 11 Q17 7 21 10 M31 10 Q35 7 40 11" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="10" cy="40" r="3.4" fill="#F09A5B"/><circle cx="42" cy="40" r="3.4" fill="#F09A5B"/>
      <path d="M18 42 Q26 51 34 42 Z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M12 4 L27 -20 L40 5 Q26 9 12 4 Z" fill="#D8433B"/><path d="M17 -4 L35 -5 L31.5 -12 L22 -12 Z" fill="#fff"/><path d="M12 4 Q26 9 40 5" fill="none"/></g>
      <g fill="#F2C230" stroke="${INK}" stroke-width="1.8"><circle cx="27" cy="-19" r="4"/></g>
      <path d="M35 45 L50 49 L49 54 L34 47 Z" fill="#4E9FDA" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M50 51 Q62 54 61 46 Q59 41 55 44 Q54 47 57 47" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M50 51 Q62 54 61 46 Q59 41 55 44 Q54 47 57 47" fill="none" stroke="#E86FA0" stroke-width="2" stroke-linecap="round"/>`,
    // The ball: crystal triangles, hanging off its pole, sparkling
    ball: `<path d="M26 4 V-19" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M26 3 V-18" stroke="#C9D3DC" stroke-width="1.8"/>
      <rect x="17" y="-4" width="18" height="7" rx="2" fill="#F2C230" stroke="${INK}" stroke-width="2"/>
      <clipPath id="c"><path d="${INSIDE}"/></clipPath>
      <g clip-path="url(#c)"><rect width="52" height="58" fill="#BFE0F4"/>
        <path d="M2 2 L15 2 L8 14 Z M28 2 L41 2 L34 14 Z M8 14 L21 14 L15 26 Z M34 14 L48 14 L41 26 Z M2 26 L15 26 L8 38 Z M41 26 L54 26 L48 38 Z M8 38 L21 38 L15 50 Z M34 38 L48 38 L41 50 Z M15 50 L28 50 L21 61 Z" fill="#F7C9DC"/>
        <path d="M15 2 L28 2 L21 14 Z M41 2 L54 2 L48 14 Z M-4 14 L8 14 L2 26 Z M21 38 L34 38 L28 50 Z M41 50 L54 50 L48 61 Z" fill="#FBE59A"/>
        <path d="M21 14 L34 14 L28 2 Z M8 38 L15 26 L21 38 Z M34 38 L41 26 L48 38 Z M28 50 L34 38 L41 50 Z" fill="#fff"/>
        <path d="M0 14 H52 M0 26 H52 M0 38 H52 M0 50 H52 M2 2 L28 50 L34 61 M28 2 L54 50 M15 2 L41 50 L48 61 M41 2 L54 26 M2 26 L21 61 M28 2 L2 50 M41 2 L15 50 L8 61 M54 2 L28 50 L21 61 M15 2 L2 26 M54 26 L34 61" fill="none" stroke="#6E93B4" stroke-width="1"/>
        <rect x="10" y="19" width="32" height="20" rx="5" fill="#fff" opacity=".86"/></g>
      <g fill="#F2C230" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M-6 6 L-4 0 L-2 6 L4 8 L-2 10 L-4 16 L-6 10 L-12 8 Z"/><path d="M55 27 L57 22 L59 27 L64 29 L59 31 L57 36 L55 31 L50 29 Z"/></g>`,
    // Baby New Year: top hat too big for its head, rosy cheeks, pacifier
    baby: `<path d="${INSIDE}" fill="#F9D3B4"/>${eyes(15)}
      <circle cx="10" cy="40" r="4" fill="#F29C94"/><circle cx="42" cy="40" r="4" fill="#F29C94"/>
      <path d="M-1 22 Q-9 22 -7 30 Q-5 36 1 33 Z M53 22 Q61 22 59 30 Q57 36 51 33 Z" fill="#F9D3B4" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><ellipse cx="26" cy="44" rx="9" ry="4.6" fill="#7CC4E8"/><circle cx="26" cy="49" r="4" fill="none" stroke="${INK}" stroke-width="4.5"/><circle cx="26" cy="49" r="4" fill="none" stroke="#F2C230" stroke-width="1.7"/><circle cx="26" cy="44" r="2" fill="#fff" stroke-width="1.5"/></g>
      <g transform="rotate(-6 26 2)"><path d="M13 3 L10 -18 Q26 -23 42 -18 L39 3 Z" fill="#2B2F3E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M12.5 -1 L11.6 -7 Q26 -11 40.4 -7 L39.5 -1 Q26 -4 12.5 -1 Z" fill="#F2C230"/><path d="M1 4 Q26 -4 51 4 Q51 9 44 8 Q26 3 8 8 Q1 9 1 4 Z" fill="#2B2F3E" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 -15 L16 -9" stroke="#8F96AA" stroke-width="2" stroke-linecap="round"/></g>`,
    // Alarm clock: both hands straight up, bells going crazy
    clock: `<g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
        <path d="M9 52 L3 63 M43 52 L49 63" stroke-width="5"/>
        <path d="M26 2 V-10" stroke-width="3"/><path d="M20 -15 H32 V-9 H20 Z" fill="#C9D3DC"/>
        <path d="M-2 4 Q-4 -13 12 -13 Q20 -12 21 -5 Z" fill="#F2C230"/><path d="M54 4 Q56 -13 40 -13 Q32 -12 31 -5 Z" fill="#F2C230"/>
        <path d="M-9 -6 L-13 -9 M-6 -14 L-9 -19 M61 -6 L65 -9 M58 -14 L61 -19" fill="none"/></g>
      <path d="${INSIDE}" fill="#D8433B"/><path d="M8 12 Q8 8 13 8 H39 Q44 8 44 12 V37 Q43 50 26 50 Q9 50 8 37 Z" fill="#FFFDF4" stroke="${INK}" stroke-width="1.6"/>
      <path d="M12 28 H9.5 M42.5 28 H40 M26 49 V46 M14 13 L12 11 M38 13 L40 11 M14 43 L13 45 M38 43 L39 45" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M24.3 20 V11 M27.9 20 V14" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M21.5 13 L24.3 9 L27 13" fill="${INK}"/>`,
  };
  const NAMES = Object.keys(COSTUMES);
  const uri = (box, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`)}")`;
  const costume = (i) => ` ny-${NAMES[i % NAMES.length]}`;

  // ---------- Sky, skyline and the ball ----------
  const BUILDINGS = [[-4, 30, 24], [20, 22, 36], [42, 26, 20], [68, 18, 42], [86, 30, 27], [116, 20, 38], [136, 34, 18], [170, 22, 32], [192, 28, 23], [220, 18, 40], [238, 30, 26], [268, 24, 16], [292, 30, 22], [322, 20, 37], [342, 30, 25], [372, 32, 33]];
  function skyline() {
    const wob = (n) => ((n * 7) % 5) - 2; // nothing is quite straight
    return BUILDINGS.map(([x, w, h], i) => {
      const top = 46 - h;
      let lit = '';
      for (let wy = top + 5; wy < 41; wy += 7) for (let wx = x + 5; wx < x + w - 5; wx += 7) if ((wx * 3 + wy * 5 + i) % 4 < 2) lit += `<rect x="${wx}" y="${wy + (wx % 2)}" width="3" height="3.5"/>`;
      return `<path d="M${x} 47 L${x + 1} ${top + wob(i)} L${x + w} ${top + wob(i + 3)} L${x + w - 1} 47 Z" fill="${i % 2 ? '#34406B' : '#2A3459'}" stroke="#0F1630" stroke-width="2" stroke-linejoin="round"/><g fill="#F7CF52">${lit}</g>`;
    }).join('');
  }
  const car = (x, color) => `<g transform="translate(${x} 45)" stroke="#0F1630" stroke-width="1.6" stroke-linejoin="round"><path d="M0 9 V4 L5 3 L8 -1 H17 L21 3 L26 4 V9 Z" fill="${color}"/><path d="M8 3 L10 0.5 H15.5 L18 3 Z" fill="#CFE6F5" stroke-width="1"/><circle cx="6" cy="9.5" r="2.4" fill="#fff"/><circle cx="20" cy="9.5" r="2.4" fill="#fff"/><path d="M27 5 L38 3 V9 Z" fill="#FBE59A" stroke="none" opacity=".75"/></g>`;
  const STREET = `${skyline()}
    <path d="M-2 47 Q100 45 200 47 T402 46 V61 H-2 Z" fill="#3A3F4F" stroke="#0F1630" stroke-width="2"/><path d="M4 56 H400" stroke="#F2C230" stroke-width="2" stroke-dasharray="14 10"/>
    ${car(48, '#D8433B')}${car(214, '#4E9FDA')}`;
  const STARS = [[8, 40], [64, 40], [230, 60], [150, 36], [205, 48], [262, 34], [300, 66], [352, 100], [30, 104], [380, 52], [240, 92], [98, 96]]
    .map(([x, y], i) => `<path d="M${x} ${y - 3} V${y + 3} M${x - 3} ${y} H${x + 3}" stroke="${i % 3 ? '#fff' : '#F7CF52'}" stroke-width="1.5" stroke-linecap="round" opacity="${i % 2 ? 0.5 : 0.85}"/>`).join('');
  const BALL = `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="12.5" fill="#BFE0F4" stroke="#0F1630" stroke-width="2"/><path d="M5 9 L15 3 L12 12 Z M18 18 L27 14 L23 23 Z M8 20 L15 27 L6 23 Z" fill="#F7C9DC"/><path d="M15 3 L25 9 L18 12 Z M4 13 L12 12 L9 20 Z M13 20 L19 19 L18 27 Z" fill="#FBE59A"/><path d="M4 11 L25 9 M3 17 L27 16 M8 25 L23 24 M9 5 L22 26 M21 5 L8 25 M15 3 L27 17 M15 3 L3 17" stroke="#6E93B4" stroke-width="1" fill="none"/><path d="M9 8 L13 6" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`;

  // A string of tiny license plates, one letter each.
  function garland(day) {
    const text = day ? 'HELLO 2027' : 'SO LONG 2026';
    const colors = ['#F2C230', '#fff', '#F29C94', '#BFE0F4'];
    const step = 25, x0 = 200 - ((text.length - 1) * step) / 2;
    const sag = (x) => 6 + 7 * Math.abs(Math.sin((x / 400) * Math.PI)) + 2 * Math.sin(x / 19);
    let wire = `M-1005 ${sag(-1005).toFixed(1)}`;
    for (let x = -995; x <= 1405; x += 10) wire += ` L${x} ${sag(x).toFixed(1)}`;
    const tags = [...text].map((ch, i) => {
      if (ch === ' ') return '';
      const x = x0 + i * step, y = sag(x);
      return `<g transform="translate(${x} ${y.toFixed(1)}) rotate(${((i * 37) % 15) - 7})"><rect x="-10.5" y="-1" width="21" height="17" rx="2.5" fill="${colors[i % 4]}" stroke="#0F1630" stroke-width="1.8"/><circle cx="-7" cy="2" r="1" fill="#0F1630"/><circle cx="7" cy="2" r="1" fill="#0F1630"/><text x="0" y="13.5" text-anchor="middle">${ch}</text></g>`;
    }).join('');
    return `<svg class="n-garland" viewBox="0 0 400 34" preserveAspectRatio="xMidYMin meet"><path d="${wire}" fill="none" stroke="#C9D3DC" stroke-width="1.8"/>${tags}</svg>`;
  }

  let sky = null, watch = null, anim = null;
  const app = () => document.getElementById('app');

  // The sky ends right under whatever heading the page has.
  function fit() {
    if (!sky) return;
    const page = app();
    const head = page.querySelector('.state-head') || page.querySelector('.hero') || page.querySelector('.topbar');
    const home = page.querySelector('.home-top');
    sky.hidden = !head;
    document.body.classList.toggle('nye-sky', Boolean(head));
    if (!head) return;
    const box = (home || head).getBoundingClientRect();
    sky.style.height = `${Math.round(box.bottom + window.scrollY + 40)}px`;
    sky.classList.toggle('home', Boolean(home));
  }

  // The ball starts Dec 31 at the top of its pole and reaches the bottom at midnight.
  function drop() {
    if (!sky) return;
    const now = new Date();
    const day = key(now) === DAY;
    sky.classList.toggle('day', day);
    sky.style.setProperty('--drop', day ? 1 : ((now.getHours() * 60 + now.getMinutes()) / 1440).toFixed(3));
    if (sky.dataset.day !== String(day)) {
      sky.dataset.day = String(day);
      sky.querySelector('.n-top').innerHTML = garland(day);
    }
  }

  function start() {
    if (sky) { drop(); fit(); return; }
    const root = document.documentElement.style;
    NAMES.forEach((n) => root.setProperty(`--ny-${n}`, uri('-14 -24 80 92', COSTUMES[n])));
    root.setProperty('--ny-hat', uri('0 0 30 32', `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round"><path d="M3 27 L16 5 L27 27 Q15 32 3 27 Z" fill="#E86FA0"/><path d="M8 19 L23 19 L20 13 L11.5 13 Z" fill="#fff"/><circle cx="16" cy="5" r="3.6" fill="#F2C230"/></g>`));
    root.setProperty('--ny-curls', uri('0 0 60 16', `<g fill="none" stroke-linecap="round"><g stroke="${INK}" stroke-width="5"><path d="M4 11 Q8 1 12 8 T21 8"/><path d="M39 8 Q43 1 47 8 T56 10"/></g><path d="M4 11 Q8 1 12 8 T21 8" stroke="#E86FA0" stroke-width="2.2"/><path d="M39 8 Q43 1 47 8 T56 10" stroke="#4E9FDA" stroke-width="2.2"/></g><path d="M30 1 L32 6 L37 6 L33 9.5 L35 15 L30 12 L25 15 L27 9.5 L23 6 L28 6 Z" fill="#F2C230" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`));
    root.setProperty('--ny-stars', uri('0 0 400 130', STARS));
    root.setProperty('--ny-street', uri('0 0 400 60', STREET));
    sky = document.createElement('div');
    sky.className = 'n-sky';
    sky.setAttribute('aria-hidden', 'true');
    sky.innerHTML = `<div class="n-stars"></div><canvas class="n-fw"></canvas><div class="n-street"></div>
      <div class="n-tower"><b>2027</b><i></i>${BALL}</div><div class="n-top"></div>`;
    document.body.prepend(sky);
    drop();
    fit();
    watch = new MutationObserver(fit);
    watch.observe(app(), { childList: true });
    addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); // headings change size once the font arrives
    startShow();
  }
  function stop() {
    if (!sky) return;
    stopShow();
    watch.disconnect();
    removeEventListener('resize', fit);
    sky.remove();
    sky = null;
    document.body.classList.remove('nye-sky');
  }

  // ---------- Fireworks in the sky, a little confetti on the page ----------
  // Pauses when the app is hidden; off if the phone asks for less motion.
  const COLORS = ['#F2C230', '#E86FA0', '#7CC4E8', '#fff', '#F2705E'];
  const PAPER = ['#D8433B', '#F2C230', '#4E9FDA', '#E86FA0', '#5FAE7B'];
  function startShow() {
    if (anim || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const fw = sky.querySelector('.n-fw');
    const cf = document.createElement('canvas');
    cf.className = 'n-confetti';
    cf.setAttribute('aria-hidden', 'true');
    document.body.prepend(cf);
    const a = fw.getContext('2d'), b = cf.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const room = (c, ctx, w, h) => {
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
    };
    const bits = [...Array(26)].map((_, i) => ({ x: Math.random(), y: Math.random(), v: 0.3 + Math.random() * 0.5, s: Math.random() * 6.28, c: PAPER[i % PAPER.length] }));
    let bursts = [], wait = 10, last = 0;
    const tick = (t) => {
      if (!anim) return;
      anim.raf = requestAnimationFrame(tick);
      if (document.hidden || t - last < 33) return;
      last = t;
      const w = innerWidth, h = innerHeight, sh = sky.offsetHeight;
      room(cf, b, w, h);
      b.strokeStyle = 'rgba(31,42,68,.45)'; b.lineWidth = 1;
      for (const p of bits) {
        p.y += p.v / h; p.s += 0.05;
        if (p.y > 1.02) { p.y = -0.02; p.x = Math.random(); }
        b.save(); b.translate(p.x * w + Math.sin(p.s) * 5, p.y * h); b.rotate(p.s * 0.6); b.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.s)));
        b.fillStyle = p.c; b.fillRect(-4, -2.5, 8, 5); b.strokeRect(-4, -2.5, 8, 5); b.restore();
      }
      if (sky.hidden || scrollY > sh) return;
      room(fw, a, w, sh);
      if (--wait <= 0) {
        wait = 22 + Math.random() * 34;
        const y = 36 + Math.random() * Math.max(10, sh - 100);
        bursts.push({ x: 14 + Math.random() * (w - 28), y, y0: sh - 34, r: 15 + Math.random() * 17, n: 9 + Math.floor(Math.random() * 5), c: COLORS[Math.floor(Math.random() * COLORS.length)], turn: Math.random(), age: 0 });
      }
      a.lineCap = 'round';
      for (const f of bursts) {
        f.age += 1;
        a.strokeStyle = f.c; a.fillStyle = f.c; a.lineWidth = 2.4;
        if (f.age < 14) { // on the way up
          const y = f.y0 + (f.y - f.y0) * (f.age / 14);
          a.globalAlpha = 0.9; a.beginPath(); a.moveTo(f.x, y + 9); a.lineTo(f.x, y); a.stroke();
          continue;
        }
        const k = Math.min(1, (f.age - 14) / 12), fade = Math.max(0, 1 - (f.age - 26) / 26);
        a.globalAlpha = Math.min(1, fade);
        for (let i = 0; i < f.n; i++) {
          const ang = (i / f.n) * 6.283 + f.turn, len = f.r * (i % 2 ? 0.72 : 1);
          const x1 = f.x + Math.cos(ang) * len * k, y1 = f.y + Math.sin(ang) * len * k + (1 - fade) * 7;
          a.beginPath(); a.moveTo(f.x + Math.cos(ang) * len * k * 0.45, f.y + Math.sin(ang) * len * k * 0.45 + (1 - fade) * 4); a.lineTo(x1, y1); a.stroke();
          a.beginPath(); a.arc(x1 + Math.cos(ang) * 4, y1 + Math.sin(ang) * 4, 1.5, 0, 6.283); a.fill();
        }
      }
      a.globalAlpha = 1;
      bursts = bursts.filter((f) => f.age < 52);
    };
    anim = { cf, raf: requestAnimationFrame(tick) };
  }
  function stopShow() {
    if (!anim) return;
    cancelAnimationFrame(anim.raf);
    anim.cf.remove();
    anim = null;
  }

  window.NewYear = { active, start, stop, costume, DAY };
})();
