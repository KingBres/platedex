// "Add to home screen" help: steps for iPhone and Android, a real Install button where the
// browser offers one (Android Chrome), and a one-time nudge for players still in a browser tab.
(() => {
  let deferred = null; // Android/desktop Chrome's install prompt, saved for our own button
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', () => { deferred = null; localStorage.setItem('platedex.installNudge', 'done'); });

  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const installed = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const P = () => window.Platedex;

  const shareIcon = '<svg class="ins-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 11H6v10h12V11h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  const dotsIcon = '<svg class="ins-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

  const iosSteps = `<ol class="ins-steps">
      <li><span class="shield">1</span><span>Open Platedex in <b>Safari</b>.</span></li>
      <li><span class="shield">2</span><span>Tap <b>Share</b> ${shareIcon} at the bottom. (Don&rsquo;t see it? Tap <b>&bull;&bull;&bull;</b> first.)</span></li>
      <li><span class="shield">3</span><span>Scroll down and tap <b>Add to Home Screen</b>.</span></li>
      <li><span class="shield">4</span><span>Tap <b>Add</b>. Platedex is now an app icon.</span></li>
    </ol>`;
  const androidSteps = `<ol class="ins-steps">
      <li><span class="shield">1</span><span>Open Platedex in <b>Chrome</b>.</span></li>
      <li><span class="shield">2</span><span>Tap the menu ${dotsIcon} at the top right.</span></li>
      <li><span class="shield">3</span><span>Tap <b>Add to Home screen</b> or <b>Install app</b>.</span></li>
      <li><span class="shield">4</span><span>Tap <b>Install</b>. Platedex is now an app icon.</span></li>
    </ol>`;

  function card() {
    const first = isAndroid ? 'android' : 'ios';
    const tab = (k, label) => `<button type="button" class="ins-tab${k === first ? ' on' : ''}" data-ins-tab="${k}">${label}</button>`;
    return `<div class="card ins-card">
      ${installed()
        ? '<p class="ins-lede"><b>You&rsquo;re all set.</b> Platedex is on your home screen. Showing a friend? Here&rsquo;s how they do it.</p>'
        : '<p class="ins-lede">Put Platedex on your home screen. It opens full screen like a real app, no browser bars.</p>'}
      ${deferred ? '<button class="btn primary ins-go" data-ins-go>Install Platedex</button>' : ''}
      <div class="ins-tabs" role="tablist">${tab('ios', 'iPhone')}${tab('android', 'Android')}</div>
      <div data-ins-pane="ios"${first === 'ios' ? '' : ' hidden'}>${iosSteps}</div>
      <div data-ins-pane="android"${first === 'android' ? '' : ' hidden'}>${androidSteps}</div>
      <p class="ins-note"><b>Keep your plates:</b> sign in on the Crew tab first. On iPhone, the home screen app starts fresh, and signing in brings everything with you.</p>
    </div>`;
  }

  // Wire tabs and the Install button inside any container that holds a card
  function wire(root) {
    root.querySelectorAll('[data-ins-tab]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.insTab;
      root.querySelectorAll('[data-ins-tab]').forEach((x) => x.classList.toggle('on', x === b));
      root.querySelectorAll('[data-ins-pane]').forEach((p) => { p.hidden = p.dataset.insPane !== k; });
    }));
    root.querySelectorAll('[data-ins-go]').forEach((b) => b.addEventListener('click', async () => {
      if (!deferred) return;
      deferred.prompt();
      try { await deferred.userChoice; } catch (e) { /* closed */ }
      deferred = null; b.remove();
    }));
  }

  // Once, on a later visit in a browser tab (never on the very first open, never in the app)
  function maybeNudge() {
    if (installed() || !(isIOS || isAndroid)) return;
    if (localStorage.getItem('platedex.installNudge')) return;
    const visits = Number(localStorage.getItem('platedex.visits') || 0) + 1;
    localStorage.setItem('platedex.visits', String(visits));
    if (visits < 2) return;
    setTimeout(() => {
      if (document.querySelector('#sheet-root .sheet, .intro')) return; // something else is showing; try next time
      localStorage.setItem('platedex.installNudge', 'shown');
      P().openSheet(`<h2>Make it an app</h2>${card()}<button class="btn quiet ins-later" data-close>Maybe later</button>`, wire);
    }, 2500);
  }

  window.Install = {
    installed, card, wire, maybeNudge,
    // Always listed, even inside the app, so players can show friends how to install it
    menuItems: () => [['install', '#/extras/install', 'Add to home screen', installed() ? 'Show a friend how (iPhone and Android)' : 'Make Platedex an app (iPhone and Android)']],
  };
})();
