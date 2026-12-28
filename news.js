// What's new: a short "Road Report" that pops up once after each update.
// Add the newest day at the TOP. Keep items short and in plain words.
// tag: new | plate | fix | tweak. href (optional) opens that page when tapped.
(() => {
  // A future day stays hidden until that day comes, so surprises can ship early.
  const ALL_NEWS = [
    {
      day: '2026-12-31',
      items: [
        { tag: 'new', text: 'Platedex is dressed up for New Year\u2019s, on Dec 31 and Jan 1 only! Keep an eye on the ball at the top of the home screen. It drops a little lower all day until midnight.', href: '#/' },
      ],
    },
    {
      day: '2026-12-28',
      items: [
        { tag: 'new', text: 'Platedex just passed 100 updates! Thank you to everyone spotting, suggesting plates and reporting bugs. (If you saw a weird error window when you opened the app, that was a joke. Nothing broke.)' },
      ],
    },
    {
      day: '2026-12-27',
      items: [
        { tag: 'tweak', text: 'Plate pictures are easier to see! The letters now leave room for the art on 71 plates, like Lincoln on Illinois, the wagon on Oregon, and the lobster on Maine.', href: '#/' },
        { tag: 'plate', text: 'New Connecticut plates: Combat Wounded (Purple Heart), found by Colin?, and Classic Vehicle, found by Lisa.', href: '#/state/CT' },
        { tag: 'plate', text: 'New Massachusetts plates: Patriots, found by Lisa, and the leaping Fish & Wildlife trout, found by Autopilot Aly.', href: '#/state/MA' },
      ],
    },
    {
      day: '2026-12-23',
      items: [
        { tag: 'new', text: 'Find your next rival! \u201cPeople you might know\u201d now shows each player\u2019s points this week, and you can also find it under \u201c+\u00a0Add friends.\u201d Tap \u201cAsk\u201d to send a request, and if they say yes, you\u2019re in each other\u2019s crew. They can see your weekly points too, but never your plates or region.', href: '#/crew' },
        { tag: 'tweak', text: 'Less clutter, more plates. Your states start higher on the home screen, the leaderboard is right at the top of Crew, and your friend code and QR code are now under \u201c+\u00a0Add friends.\u201d', href: '#/' },
        { tag: 'tweak', text: 'The crew leaderboard now has two tabs: \u201cThis week\u201d (live points) and \u201cSeason\u201d (paid out every Sunday night).', href: '#/crew' },
      ],
    },
    {
      day: '2026-12-21',
      items: [
        { tag: 'fix', text: 'The display case picker on your Profile fits the screen now, 3 to a row.', href: '#/me' },
        { tag: 'new', text: 'Display cases! Pick 3 badges or trophies on your Profile, and they\u2019ll show under your name on the Crew tab. Win a season, and the trophy goes in on its own.', href: '#/me' },
        { tag: 'fix', text: 'Tapped the \u00d7 next to a friend by accident? \u201cTap again to remove\u201d now goes away if you tap anywhere else, switch tabs, or just wait a few seconds.' },
        { tag: 'tweak', text: 'Crew seasons kick off today with a 2-week Preseason! Race through Jan 3, and the winner is crowned the first champ, with the trophy and the Champ cap. Then Season 1 starts Jan 4 and runs 8 weeks.', href: '#/crew' },
      ],
    },
    {
      day: '2026-12-20',
      items: [
        { tag: 'tweak', text: '\u201cNext up\u201d now changes each time you open the app, and sticks to states near your Home Region, so it\u2019s always something you could actually spot.' },
        { tag: 'fix', text: '\u201cAdd to home screen\u201d is back in the \u2630 menu, with steps for iPhone and Android. It stays there even after you install, so you can show friends how.', href: '#/extras/install' },
        { tag: 'fix', text: '\u201cNext up\u201d no longer says a state can level up when you haven\u2019t spotted a plate there. Plate of the Day points only count while that plate is checked off.' },
        { tag: 'plate', text: 'New South Carolina plate: Nothing Could Be Finer, the one with green hills and marsh grass. Found by King Bres.', href: '#/state/SC' },
        { tag: 'new', text: 'Monday recap: open Platedex on a Monday to see last week\u2019s top 3 in your crew and your best plate.', href: '#/crew' },
        { tag: 'tweak', text: 'Season fine print: only one shiny a day counts toward the race, and week scores go back to zero every Monday, so new friends can win a week right away.', href: '#/crew' },
        { tag: 'tweak', text: 'One +1 per state per day now, so maxing a state takes 35 days and every badge means something. New plates always count. Everything you already earned stays.' },
        { tag: 'plate', text: 'New South Carolina plate: Where the Revolutionary War Was Won, the new standard plate with the blue Moultrie flag. Rolling out since January.', href: '#/state/SC' },
      ],
    },
    {
      day: '2026-12-19',
      items: [
        { tag: 'new', text: 'Secret badges! 10 dark \u201c?\u201d signs are hiding among your badges. Nobody tells you how to get them; you only get a clue. Can you find them all?', href: '#/extras/badges' },
        { tag: 'new', text: 'New Play tab! Plate of the Day, bingo, road trips, badges and the Passport all live there now.', href: '#/play' },
        { tag: 'new', text: 'Your day at a glance on the home screen: Plate of the Day, your bingo card, a road trip button and your next goal.', href: '#/' },
        { tag: 'tweak', text: 'The menu at the top right is now Settings: hints, the winter look, what\u2019s new and help. Shinies now have their own button, so you won\u2019t tap it by accident.' },
        { tag: 'tweak', text: 'Faster! Platedex now opens instantly, even with one bar of signal, and the Crew tab is ready before you tap it.' },
        { tag: 'new', text: 'A red dot on the Crew tab means a friend request or new reactions are waiting for you.', href: '#/crew' },
        { tag: 'tweak', text: 'Shinies moved onto the States tab. Tap the \u2605 Shinies button next to A\u2013Z.', href: '#/' },
        { tag: 'tweak', text: 'A tidier Crew tab. Your license, closet, club and account moved to the new Profile tab. The honor code lives in the menu now.', href: '#/me' },
        { tag: 'new', text: 'Crew seasons start Monday, Dec 21! A fairer leaderboard: rarer plates score more, every week is a fresh race, and after 8 weeks the winner gets a trophy and the Champ cap. Your plates never reset.', href: '#/crew' },
        { tag: 'tweak', text: 'The beanie got cozier: ear flaps with braided tassels and a yarn tassel on top.', href: '#/me' },
        { tag: 'plate', text: 'New Massachusetts plate: State Police Association, the one with the trooper hat. Found by Lisa.', href: '#/state/MA' },
      ],
    },
    {
      day: '2026-12-18',
      items: [
        { tag: 'new', text: 'Happy New Year from King Bres! Everyone who opens Platedex before Jan 1 gets 2027 party glasses for their license photo.', href: '#/crew' },
        { tag: 'plate', text: 'New Indiana plate: In God We Trust, the one with the big flag. Found by Lisa.', href: '#/state/IN' },
        { tag: 'plate', text: 'New Massachusetts shiny: Disaster Vehicle, the red plate on relief trucks. Found by Colin?', href: '#/state/MA' },
      ],
    },
    {
      day: '2026-12-17',
      items: [
        { tag: 'plate', text: 'New Rhode Island plate: Electric/Hybrid (the wave goes green), found by Lisa.', href: '#/state/RI' },
        { tag: 'plate', text: 'Every state now has a shiny! 28 new rare plates, plus a few old favorites made shiny. Keep your eyes peeled.' },
        { tag: 'plate', text: 'New Colorado plate: Permanent Fleet, found by Lisa. Rental cars are full of them.', href: '#/state/CO' },
        { tag: 'plate', text: 'New Massachusetts plate: Electric Vehicle, found by Brittany.', href: '#/state/MA' },
      ],
    },
    {
      day: '2026-12-16',
      items: [
        { tag: 'tweak', text: 'Road trip quick spot lists states A to Z, so they stay in the same place every time.' },
        { tag: 'new', text: 'How to put Platedex on your home screen, for iPhone and Android. It\u2019s in the menu.', href: '#/extras/install' },
        { tag: 'plate', text: 'Two new Massachusetts plates: Bruins and Celtics, both found by Lisa.', href: '#/state/MA' },
        { tag: 'plate', text: 'New Massachusetts plate: Dr. Seuss. Suggested by King Bres. It\u2019s our first plate found by a player.', href: '#/state/MA' },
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

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const NEWS = ALL_NEWS.filter((e) => e.day <= today).sort((a, b) => (a.day < b.day ? 1 : -1));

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

  // ---------- Gifts ----------
  // New Year's 2027: anyone who opens Platedex before Jan 1, 2027 (their own clock) keeps the 2027 glasses for good.
  // The claim lives in save.gifts, which backs up to the account like everything else.
  const GIFT_END = new Date(2027, 0, 1);
  function claimGifts() {
    const s = P().save;
    if (new Date() < GIFT_END && !(s.gifts && s.gifts.ny27)) {
      s.gifts = Object.assign({}, s.gifts, { ny27: new Date().toISOString().slice(0, 10) });
      P().persist();
    }
  }

  function showGift(then) {
    const s = P().save;
    const C = window.Crew;
    const look = Object.assign({}, (C && C.avatar) || {}, { glasses: 'ny27' });
    const done = () => { s.giftSeen = Object.assign({}, s.giftSeen, { ny27: true }); P().persist(); };
    P().openSheet(`<div class="gift">
      <p class="gift-kicker">A gift from King Bres</p>
      <div class="gift-photo">${window.Avatar.render(look, { size: 124, title: 'You in 2027 glasses' })}</div>
      <h2>Happy New Year!</h2>
      <p class="gift-big">You got the <b>2027 glasses</b>.</p>
      <p class="gift-note">Thanks for playtesting, smashing bugs and sending in plates. Platedex got a whole lot better this year because of you. See you on the road in 2027.</p>
      <p class="gift-sign">&mdash; King Bres</p>
      <button class="btn primary gift-ok" id="gift-wear">Put them on</button>
      <button class="btn quiet gift-later" data-close>Maybe later</button>
      <p class="gift-fine">Yours to keep. Find them under Glasses in your closet on the Profile tab.</p>
    </div>`, (sheet) => {
      const wearBtn = sheet.querySelector('#gift-wear');
      wearBtn.onclick = async () => {
        if (C && C.signedIn && C.avatar) {
          wearBtn.disabled = true; wearBtn.textContent = 'Putting them on\u2026';
          const ok = await C.wear('glasses', 'ny27');
          P().closeSheet();
          P().toastMsg(ok ? 'Looking sharp. Happy 2027!' : 'Couldn\u2019t save that. Try it from the Profile tab.');
          if (location.hash === '#/crew' || location.hash === '#/me') P().route();
        } else {
          P().closeSheet();
          location.hash = '#/me';
          P().toastMsg('Sign in and make your license photo, then pick 2027 glasses.');
        }
        if (then) setTimeout(then, 900);
      };
      sheet.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { if (then) setTimeout(then, 400); }));
    });
    done();
    if (window.Trip && window.Trip.confetti) window.Trip.confetti();
  }

  // ---------- Crew seasons launch ----------
  // One popup per season, the first time someone opens the app after it's announced.
  function seasonDue() {
    const s = P().save; const R = window.Race;
    if (!R || !R.logo(0, 10)) return false;
    const cur = R.seasonOf();
    return !(s.giftSeen && s.giftSeen.season1) && (!cur || cur.n <= 1);
  }
  function showSeason(then) {
    const s = P().save; const R = window.Race; const C = window.Crew;
    const cur = R.seasonOf();
    const start = R.seasonStart(0);
    const me = C && C.avatar ? Object.assign({}, C.avatar, { hat: 'champcap' }) : null;
    s.giftSeen = Object.assign({}, s.giftSeen, { season1: true }); P().persist();
    P().openSheet(`<div class="ss-pop">
      ${R.logo(cur && cur.n === 1 ? 1 : 0, 176)}
      <p class="gift-kicker">New: crew seasons</p>
      <h2>The leaderboard <span>just got fair</span></h2>
      <p class="ss-sub">Driving the most doesn&rsquo;t win anymore. Spotting the good stuff does.</p>
      <ul class="ss-points">
        <li><span class="shield">1</span><span><b>Rare plates score big</b><small>Common 1, uncommon 3, rare 8, shiny 20. Each plate counts once a season, with a limit of one shiny a day.</small></span></li>
        <li><span class="shield">2</span><span><b>Every week is a fresh race</b><small>Top 3 in your crew earn 5, 3 and 1 season points. A slow week only costs you one week.</small></span></li>
        <li><span class="shield done">3</span><span><b>2-week Preseason. One champ.</b><small>Dec 21 to Jan 3. The winner gets the trophy and the Champ cap. Then Season 1 runs 8 weeks.</small></span></li>
      </ul>
      ${me ? `<div class="ss-wear"><span class="row-av">${window.Avatar.render(me, { size: 64, title: 'You in the Champ cap' })}</span><span>Win it and<br>wear this</span></div>` : ''}
      <p class="ss-start">${cur ? (cur.n === 0 ? 'The Preseason is on. Go get it.' : 'Season 1 is on. Go get it.') : `Starts ${start.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}. Everyone starts at zero.`}</p>
      <button class="btn primary gift-ok" id="ss-go">I&rsquo;m in</button>
      <button class="btn quiet gift-later" data-close>Later</button>
      <p class="gift-fine">Your plates, shinies, levels and gear never reset. Only the race does.</p>
    </div>`, (sheet) => {
      sheet.querySelector('#ss-go').onclick = () => { P().closeSheet(); location.hash = '#/crew'; if (then) setTimeout(then, 900); };
      sheet.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { if (then) setTimeout(then, 400); }));
    });
  }

  // ---------- Version 100 ----------
  // A one-time joke: a silly fake "error" window wobbles for ~2s, then snaps into a thank-you card.
  // It only ever sets save.giftSeen.v100. Nothing else is touched.
  const v100Due = () => { const g = P().save.giftSeen; return !(g && g.v100); };
  function showV100(then) {
    const s = P().save;
    s.giftSeen = Object.assign({}, s.giftSeen, { v100: true }); P().persist();
    const idx = P().plateIndex || {};
    const ids = Object.keys(s.collected || {}).filter((id) => idx[id]);
    const states = new Set(ids.map((id) => idx[id] && idx[id].state && idx[id].state.id).filter(Boolean)).size;
    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const box = document.createElement('div');
    box.className = 'v100-glitch';
    box.setAttribute('role', 'alertdialog');
    box.setAttribute('aria-label', 'Joke error message for version 100');
    box.innerHTML = `<div class="v100-scan" aria-hidden="true"></div>
      <div class="v100-win">
        <div class="v100-bar"><span>PLATEDEX.EXE</span><i aria-hidden="true">_ &#9633; &times;</i></div>
        <div class="v100-body">
          <div class="v100-ico" aria-hidden="true">!</div>
          <div>
            <p class="v100-code">SYSTEM ERR0R #100</p>
            <p>Too many updates. Version counter has run out of fingers.</p>
            <p class="v100-small">Attempting to celebrate&hellip;</p>
          </div>
        </div>
        <div class="v100-prog" aria-hidden="true"><b></b></div>
        <div class="v100-btns" aria-hidden="true"><span>Panic</span><span>Don&rsquo;t panic</span></div>
      </div>`;
    document.body.appendChild(box);
    document.body.classList.add('v100-shake');
    let done = false;
    const snap = () => {
      if (done) return; done = true;
      document.body.classList.remove('v100-shake');
      box.classList.add('v100-out');
      setTimeout(() => box.remove(), 260);
      card();
    };
    box.addEventListener('click', snap);
    setTimeout(snap, calm ? 1400 : 2300);

    function card() {
      const mine = ids.length
        ? `<p class="v100-you">You&rsquo;ve spotted <b>${ids.length}</b> plate${ids.length === 1 ? '' : 's'} from <b>${states}</b> state${states === 1 ? '' : 's'}. That&rsquo;s what this is all for.</p>`
        : '';
      P().openSheet(`<div class="v100-pop">
        <div class="v100-plate" aria-label="A license plate that says 100">
          <span class="v100-top">PLATEDEX</span>
          <span class="v100-num">100</span>
          <span class="v100-bot">THANK YOU</span>
        </div>
        <p class="gift-kicker">100 updates</p>
        <h2>Okay, nothing broke. <span>We just hit 100.</span></h2>
        <p class="ss-sub">Platedex just passed 100 updates since it hit the road on Dec 15. Every plate you spot, every plate you suggest and every bug you report made it happen.</p>
        ${mine}
        <p class="v100-sign">Thanks for riding along.<br><b>&mdash; King Bres</b></p>
        <button class="btn primary gift-ok" data-close>Keep spotting</button>
        <p class="gift-fine">Your plates, shinies, levels and gear are all right where you left them. That error was a joke.</p>
      </div>`, (sheet) => {
        sheet.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { if (then) setTimeout(then, 400); }));
      });
      if (window.Trip && window.Trip.confetti) window.Trip.confetti();
    }
  }

  // Called once the app has loaded. New players skip the news (the intro covers everything).
  function maybeShow() {
    const s = P().save;
    claimGifts();
    if (!s.seenIntro) { s.newsSeen = latest; return; }
    const days = unseen();
    const news = days.length ? () => { markSeen(); show(days); } : null;
    // Gift first, then the season launch, then the Road Report.
    const season = seasonDue() && window.Avatar ? () => showSeason(news) : null;
    if (season && news) markSeen();
    // Version 100 goes first of all, once. Then the gift, the season launch, the Road Report.
    const gift = s.gifts && s.gifts.ny27 && !(s.giftSeen && s.giftSeen.ny27) && window.Avatar ? () => showGift(season || news) : null;
    const rest = gift || season || news;
    if (v100Due()) {
      if (news && rest !== news) markSeen();
      setTimeout(() => showV100(rest), 1200);
    } else if (gift) {
      if (news) markSeen();
      setTimeout(gift, 1500);
    } else if (season) setTimeout(season, 900);
    else if (news) setTimeout(news, 600);
  }

  window.News = {
    maybeShow,
    html: () => `<div class="news news-page">${NEWS.map(dayHtml).join('')}</div>`,
    menuItems: () => [['news', '#/extras/news', 'What\u2019s new', `Updated ${fmt(latest)}`]],
    markSeen,
    showGift,
    showSeason,
    showV100,
  };
})();
