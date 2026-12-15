/* Platedex crew: sign in with an emailed code, share your dex, see the leaderboard.
   Everything still works offline and signed out; the crew part just adds sharing. */
(() => {
  'use strict';

  const cfg = window.PLATEDEX_CONFIG || {};
  const enabled = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  const sb = enabled ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  }) : null;

  const P = () => window.Platedex; // app helpers, set by app.js
  let session = null;
  let profile = null;
  let board = null;           // { profiles, spots } cached from the last fetch
  let pendingEmail = '';
  let busy = false;
  let message = '';
  let confirmRemove = null;

  const esc = (s) => P().esc(s);

  // ---------- Auth ----------
  async function init() {
    if (!enabled) return;
    const { data } = await sb.auth.getSession();
    session = data.session;
    if (session) {
      // The account may have been deleted on the server (for example after a reset)
      const { error } = await sb.auth.getUser();
      if (error) { await sb.auth.signOut({ scope: 'local' }).catch(() => {}); session = null; }
    }
    if (session) await afterSignIn();
    sb.auth.onAuthStateChange((_evt, s) => { session = s; if (!s) { profile = null; board = null; } });
  }

  async function afterSignIn() {
    const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
    profile = data || null;
    await syncAll();
  }

  // Merge: plates spotted on this phone go up, plates spotted elsewhere come down.
  async function syncAll() {
    if (!session) return;
    const save = P().save;
    const uid = session.user.id;
    const local = Object.entries(save.collected).map(([plate_id, spotted_at]) => ({ user_id: uid, plate_id, spotted_at }));
    if (local.length) await sb.from('spots').upsert(local, { onConflict: 'user_id,plate_id', ignoreDuplicates: true });
    const { data } = await sb.from('spots').select('plate_id, spotted_at').eq('user_id', uid);
    let changed = false;
    for (const r of data || []) {
      const cur = save.collected[r.plate_id];
      if (!cur || new Date(r.spotted_at) < new Date(cur)) { save.collected[r.plate_id] = r.spotted_at; changed = true; }
    }
    if (changed) { P().persist(); P().route(); }
  }

  async function sendCode(email) {
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) throw error;
    pendingEmail = email;
  }

  async function verifyCode(code) {
    const { data, error } = await sb.auth.verifyOtp({ email: pendingEmail, token: code, type: 'email' });
    if (error) throw error;
    session = data.session;
    await afterSignIn();
  }

  async function saveName(name) {
    const q = profile
      ? sb.from('profiles').update({ name }).eq('id', session.user.id)
      : sb.from('profiles').insert({ id: session.user.id, name });
    const { data, error } = await q.select().single();
    if (error) {
      // 23503: this sign-in belongs to an account that was deleted (e.g. after a reset)
      if (error.code === '23503' || /foreign key|not present/i.test(error.message || '')) {
        await sb.auth.signOut({ scope: 'local' }).catch(() => {});
        session = null; profile = null; pendingEmail = '';
        const e = new Error('Your sign-in was from before the reset. Enter your email again to get a fresh code.');
        e.stale = true; throw e;
      }
      throw error;
    }
    profile = data;
  }

  async function addFriend(code) {
    const { data, error } = await sb.rpc('add_friend', { code });
    if (error) {
      const m = error.message || '';
      throw new Error(/own code/.test(m) ? 'That’s your own code.' : /for good/.test(m) ? 'Once your first friend is removed, he can’t be added back. Rules are rules.' : /no player/.test(m) ? 'No one has that code. Check it and try again.' : 'Couldn’t add that friend. Try again.');
    }
    return data;
  }

  async function removeFriend(id) {
    const { error } = await sb.rpc('remove_friend', { other: id });
    if (error) throw error;
  }

  async function shareCode() {
    const code = profile && profile.friend_code;
    if (!code) return;
    const text = `Add me on Platedex! My friend code is ${code}. ${location.origin}${location.pathname}`;
    try {
      if (navigator.share) { await navigator.share({ title: 'Platedex', text }); return; }
      await navigator.clipboard.writeText(text);
      message = 'Copied! Paste it to a friend.';
    } catch (_) { /* share sheet closed */ }
  }

  async function signOut() { await sb.auth.signOut(); session = null; profile = null; board = null; }

  // ---------- Hooks the app calls ----------
  async function onCollect(id, when) {
    if (!session) return null;
    await sb.from('spots').upsert({ user_id: session.user.id, plate_id: id, spotted_at: when }, { onConflict: 'user_id,plate_id' });
    // Was I the first in the crew to spot it?
    const { data } = await sb.from('spots').select('user_id').eq('plate_id', id).order('spotted_at', { ascending: true }).limit(1);
    return data && data[0] && data[0].user_id === session.user.id;
  }
  async function onUncheck(id) {
    if (!session) return;
    await sb.from('spots').delete().eq('user_id', session.user.id).eq('plate_id', id);
  }

  // ---------- Crew screen ----------
  async function loadBoard() {
    const [{ data: profiles }, { data: spots }, { data: settings }] = await Promise.all([
      sb.from('profiles').select('id, name'),
      sb.from('spots').select('user_id, plate_id, spotted_at').order('spotted_at', { ascending: true }),
      sb.from('app_settings').select('founder_id').maybeSingle(),
    ]);
    board = { profiles: profiles || [], spots: spots || [], founder: settings ? settings.founder_id : null };
  }

  function boardHtml() {
    const { plateIndex } = P();
    const names = Object.fromEntries(board.profiles.map((p) => [p.id, p.name]));
    const rows = board.profiles.map((p) => {
      const mine = board.spots.filter((s) => s.user_id === p.id && plateIndex[s.plate_id]);
      return {
        id: p.id, name: p.name, plates: mine.length,
        shinies: mine.filter((s) => plateIndex[s.plate_id].plate.rarity === 'shiny').length,
        states: new Set(mine.map((s) => plateIndex[s.plate_id].state.id)).size,
      };
    }).sort((a, b) => b.plates - a.plates || b.shinies - a.shinies || a.name.localeCompare(b.name));

    // First person to spot each shiny
    const firsts = [];
    const seen = new Set();
    for (const s of board.spots) {
      const hit = plateIndex[s.plate_id];
      if (!hit || hit.plate.rarity !== 'shiny' || seen.has(s.plate_id)) continue;
      seen.add(s.plate_id);
      firsts.push({ who: names[s.user_id] || 'Someone', plate: hit.plate, state: hit.state, when: s.spotted_at });
    }
    const recent = [...board.spots].reverse().filter((s) => plateIndex[s.plate_id]).slice(0, 8);
    const me = session.user.id;
    const day = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    const fc = profile.friend_code ? `${profile.friend_code.slice(0, 3)}-${profile.friend_code.slice(3)}` : '';
    const friendsCount = rows.length - 1;
    return `
      <div class="card crew-card friend-card">
        ${fc ? `<div class="fc-row"><span><small>Your friend code</small><b class="fc">${esc(fc)}</b></span><button class="btn" data-crew="share">Share</button></div>` : ''}
        <form data-crew-form="friend" class="add-friend">
          <label for="crew-friend">Add a friend by their code</label>
          <div class="inline"><input id="crew-friend" type="text" autocomplete="off" autocapitalize="characters" maxlength="8" required placeholder="ABC-123"><button class="btn primary" type="submit"${busy ? ' disabled' : ''}>Add</button></div>
        </form>
      </div>
      ${friendsCount ? '' : '<p class="empty" style="margin-top:14px">Your crew is just you so far. Share your code and add your friends&rsquo; codes to see each other here.</p>'}
      <h2 class="section-title">Leaderboard</h2>
      <ol class="board">
        ${rows.map((r, i) => `
          <li class="board-row${r.id === me ? ' me' : ''}">
            <span class="shield${i === 0 ? ' done' : ''}">${i + 1}</span>
            <span class="who"><b>${esc(r.name)}${r.id === me ? ' (you)' : ''}</b><small>${r.id === board.founder && r.id !== me ? 'Your first friend &middot; ' : ''}${r.states} state${r.states === 1 ? '' : 's'}</small></span>
            <span class="nums"><b>${r.plates}</b> plate${r.plates === 1 ? '' : 's'}${r.shinies ? `<em>${r.shinies} &#9733;</em>` : ''}</span>
            ${r.id !== me ? `<button class="rm" data-remove="${esc(r.id)}" aria-label="Remove ${esc(r.name)} from your crew">${confirmRemove === r.id ? (r.id === board.founder ? 'Remove for good? Tap again' : 'Tap again to remove') : '&times;'}</button>` : ''}
          </li>`).join('')}
      </ol>
      <h2 class="section-title">Shiny first finds</h2>
      ${firsts.length ? `<ul class="feed">${firsts.map((f) => `<li><span class="rarity shiny">&#9733;</span> <b>${esc(f.who)}</b> found ${esc(f.state.name)}&rsquo;s ${esc(f.plate.name)} first <small>${day(f.when)}</small></li>`).join('')}</ul>`
        : '<p class="empty">Nobody has found a shiny yet. Be the first.</p>'}
      <h2 class="section-title">Recently spotted</h2>
      ${recent.length ? `<ul class="feed">${recent.map((s) => { const h = plateIndex[s.plate_id]; return `<li><b>${esc(names[s.user_id] || 'Someone')}</b> spotted ${esc(h.state.name)} ${esc(h.plate.name)} <small>${day(s.spotted_at)}</small></li>`; }).join('')}</ul>`
        : '<p class="empty">No plates yet. Go spot some.</p>'}
      <div class="actions" style="display:flex;gap:10px;margin-top:22px">
        <button class="btn" data-crew="refresh">Refresh</button>
        <button class="btn quiet" data-crew="signout">Sign out</button>
      </div>`;
  }

  function signInHtml() {
    if (!pendingEmail) {
      return `
        <div class="card crew-card">
          <p class="crew-lede">Sign in to share your dex with the crew and get on the leaderboard. We&rsquo;ll email you a sign-in code.</p>
          <form data-crew-form="email">
            <label for="crew-email">Email</label>
            <input id="crew-email" type="email" autocomplete="email" inputmode="email" required placeholder="you@example.com">
            <button class="btn primary" type="submit"${busy ? ' disabled' : ''}>${busy ? 'Sending&hellip;' : 'Send my code'}</button>
          </form>
        </div>`;
    }
    return `
      <div class="card crew-card">
        <p class="crew-lede">We sent a code to <b>${esc(pendingEmail)}</b>. It can take a minute.</p>
        <form data-crew-form="code">
          <label for="crew-code">Code from the email</label>
          <input id="crew-code" type="text" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6,8}" maxlength="8" required placeholder="12345678">
          <button class="btn primary" type="submit"${busy ? ' disabled' : ''}>${busy ? 'Checking&hellip;' : 'Sign in'}</button>
        </form>
        <button class="btn quiet" data-crew="restart" style="margin-top:10px;width:100%">Use a different email</button>
      </div>`;
  }

  function nameHtml() {
    return `
      <div class="card crew-card">
        <p class="crew-lede">What should the crew call you?</p>
        <form data-crew-form="name">
          <label for="crew-name">Name</label>
          <input id="crew-name" type="text" maxlength="24" required placeholder="Road Trip Rick" autocomplete="nickname">
          <button class="btn primary" type="submit"${busy ? ' disabled' : ''}>Join the crew</button>
        </form>
      </div>`;
  }

  async function render(app) {
    const head = `
      <div class="topbar"><span class="eyebrow">Your friends</span><span class="brand">Platedex</span></div>
      <div class="hero"><h1>The <span>crew</span></h1></div>
      ${message ? `<p class="crew-msg" role="alert">${esc(message)}</p>` : ''}`;
    if (!enabled) {
      app.innerHTML = `${head}<div class="card"><p class="crew-lede" style="margin:0">Crew features are almost ready. Soon you&rsquo;ll see your friends&rsquo; dex, a leaderboard and who found each shiny first.</p></div>`;
      return;
    }
    if (!session) { app.innerHTML = head + signInHtml(); wire(app); return; }
    if (!profile) { app.innerHTML = head + nameHtml(); wire(app); return; }
    if (!board) {
      app.innerHTML = `${head}<p class="empty">Loading the crew&hellip;</p>`;
      try { await loadBoard(); } catch (_) { message = 'Couldn’t reach the crew. Check your signal.'; }
      if (location.hash !== '#/crew') return;
    }
    app.innerHTML = head + (board ? boardHtml() : '');
    wire(app);
  }

  function wire(app) {
    const rerender = () => { if (location.hash === '#/crew') render(app); };
    app.querySelectorAll('[data-crew-form]').forEach((form) => {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const kind = form.dataset.crewForm;
        const val = form.querySelector('input').value.trim();
        if (!val || busy) return;
        busy = true; message = ''; rerender();
        try {
          if (kind === 'email') await sendCode(val);
          else if (kind === 'code') await verifyCode(val);
          else if (kind === 'name') await saveName(val);
          else if (kind === 'friend') { const n = await addFriend(val); message = `${n} is in your crew now.`; }
        } catch (err) {
          message = kind === 'friend' ? err.message : kind === 'code' ? 'That code didn’t work. Check it and try again.'
            : kind === 'name' ? (err && err.stale ? err.message : `Couldn’t save that name${err && err.message ? ` (${err.message})` : ''}. Try another.`)
            : (err && (err.status === 429 || /rate limit/i.test(err.message || '')))
              ? 'Too many codes sent recently. Try again in a little while.'
              : `Couldn’t send the code${err && err.message ? ` (${err.message})` : ''}. Try again in a minute.`;
        }
        busy = false; board = null; rerender();
      };
    });
    app.querySelectorAll('[data-crew]').forEach((b) => {
      b.onclick = async () => {
        const a = b.dataset.crew;
        if (a === 'refresh') { board = null; message = ''; }
        if (a === 'restart') { pendingEmail = ''; message = ''; }
        if (a === 'signout') { await signOut(); }
        if (a === 'share') { await shareCode(); }
        rerender();
      };
    });
    app.querySelectorAll('[data-remove]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.remove;
        if (confirmRemove !== id) { confirmRemove = id; rerender(); return; }
        confirmRemove = null;
        try { await removeFriend(id); board = null; message = ''; } catch (_) { message = 'Couldn’t remove that friend. Try again.'; }
        rerender();
      };
    });
  }

  window.Crew = { enabled, init, render, onCollect, onUncheck, get signedIn() { return Boolean(session && profile); } };
})();
