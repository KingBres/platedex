// What's new: a short "Road Report" that pops up once after each update.
// Add the newest day at the TOP. Keep items short and in plain words.
// tag: new | plate | fix | tweak. href (optional) opens that page when tapped.
(() => {
  const NEWS = [
    {
      day: '2026-12-17',
      items: [
        { tag: 'plate', text: 'New Rhode Island plate: Electric/Hybrid (the wave goes green), found by Lisa.', href: '#/state/RI' },
        { tag: 'plate', text: 'Every state now has a shiny! 28 new rare plates, plus a few old favorites made shiny. Keep your eyes peeled.' },
        { tag: 'plate', text: 'New Colorado plate: Permanent Fleet, spotted by King Bres. Rental cars are full of them.', href: '#/state/CO' },
        { tag: 'plate', text: 'New Massachusetts plate: Electric Vehicle, found by Brittany.', href: '#/state/MA' },
      ],
    },
    {
      day: '2026-12-16',
      items: [
        { tag: 'tweak', text: 'Road trip quick spot lists states A to Z, so they stay in the same place every time.' },
        { tag: 'new', text: 'How to put Platedex on your home screen, for iPhone and Android. It\u2019s in the menu.', href: '#/extras/install' },
        { tag: 'plate', text: 'Two new Massachusetts plates: Bruins and Celtics, both found by Lisa.', href: '#/state/MA' },
        { tag: 'plate', text: 'New Massachusetts plate: Dr. Seuss. Suggested by King Bres, our first plate found by a player.', href: '#/state/MA' },
        { tag: 'new', text: 'Missing a plate? Suggest it from the bottom of any state page. If it gets drawn, you get credit on the plate and the Finder tee.' },
        { tag: 'new', text: 'Passport: turn it on and get a stamp the first time you\u2019re in a new state. Only the state name is saved, never where you are.', href: '#/extras/passport' },
        { tag: 'new', text: 'Your progress now backs up to your account. New phone? Sign in and everything comes back.' },
        { tag: 'new', text: 'See which club your friends are in, right on their card. The little ? buttons explain the rules.' },
        { tag: 'new', text: 'Winter look and the Snow Day Rally: open a door every day until Jan 6 to win winter gear.', href: '#/extras/rally' },
        { tag: 'fix', text: 'You won\u2019t get signed out at random anymore.' },
        { tag: 'fix', text: 'Flipping a found plate no longer shows the front through the back on iPhone.' },
        { tag: 'fix', text: 'Unchecking a plate by mistake now takes back the points it gave.' },
      ],
    },
    {
      day: '2026-12-15',
      items: [
        { tag: 'plate', text: 'All 50 states and D.C. have plates now, each with its own joke serial to uncover.' },
        { tag: 'new', text: 'Clubs, road trip parties and weekly rivals on the Crew tab.' },
        { tag: 'new', text: 'State badges climb Bronze, Silver and Gold with stars. Each plate does too.' },
        { tag: 'tweak', text: 'Extras moved into the menu at the top right so the plates open first.' },
      ],
    },
  ];

  const TAGS = { new: 'New', plate: 'Plate', fix: 'Fixed', tweak: 'Tweak' };
  const P = () => window.Platedex;
  const latest = NEWS[0].day;
  const fmt = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  function dayHtml(entry) {
    const esc = P().esc;
    return `<section class="news-day">
      <div class="news-date"><span>${esc(fmt(entry.day))}</span></div>
      <ul>${entry.items.map((it) => `<li>${it.href ? `<a href="${it.href}" data-news-go>` : '<div>'}<b class="news-tag t-${it.tag}">${TAGS[it.tag] || 'New'}</b><span>${esc(it.text)}</span>${it.href ? '<i aria-hidden="true">&rsaquo;</i></a>' : '</div>'}</li>`).join('')}</ul>
    </section>`;
  }

  // The days a player hasn't seen yet (at most 3, newest first)
  function unseen() {
    const seen = P().save.newsSeen;
    if (!seen) return NEWS.slice(0, 1);
    return NEWS.filter((e) => e.day > seen).slice(0, 3);
  }

  function markSeen() { const s = P().save; if (s.newsSeen !== latest) { s.newsSeen = latest; P().persist(); } }

  function show(days) {
    P().openSheet(`<div class="news">
      <div class="news-head"><span class="news-sign">Road<br>Report</span><div><h2>What&rsquo;s new</h2><p class="meta">Fresh off the road</p></div></div>
      ${days.map(dayHtml).join('')}
      <button class="btn primary news-ok" data-close>Got it, let&rsquo;s roll</button>
    </div>`, (sheet) => {
      sheet.querySelectorAll('[data-news-go]').forEach((a) => a.addEventListener('click', () => P().closeSheet()));
    });
    markSeen();
  }

  // Called once the app has loaded. New players skip it (the intro covers everything).
  function maybeShow() {
    const s = P().save;
    if (!s.seenIntro) { s.newsSeen = latest; return; }
    const days = unseen();
    if (days.length) setTimeout(() => show(days), 600);
  }

  window.News = {
    maybeShow,
    html: () => `<div class="news news-page">${NEWS.map(dayHtml).join('')}</div>`,
    menuItems: () => [['news', '#/extras/news', 'What\u2019s new', `Updated ${fmt(latest)}`]],
    markSeen,
  };
})();
