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
  let lbTab = 'week';          // leaderboard tab: 'week' or 'season'
  let board = null;           // { profiles, spots } cached from the last fetch
  let pendingEmail = '';
  let busy = false;
  let message = '';
  let confirmRemove = null;
  // "Tap again to remove" backs out on its own: tap anywhere else, switch tabs, or wait 5 seconds.
  let removeTimer = null;
  function cancelRemove(redraw = true) {
    clearTimeout(removeTimer); removeTimer = null;
    if (confirmRemove === null) return;
    const id = confirmRemove;
    confirmRemove = null;
    // Just flip the button back to the x, no full redraw, so the tap that cancelled still works.
    if (redraw) document.querySelectorAll('[data-remove]').forEach((b) => { if (b.dataset.remove === id) b.innerHTML = '&times;'; });
  }
  function armRemove(id) {
    confirmRemove = id;
    clearTimeout(removeTimer);
    removeTimer = setTimeout(() => cancelRemove(), 5000);
    rerender();
  }
  document.addEventListener('click', (e) => {
    if (confirmRemove === null) return;
    const b = e.target.closest && e.target.closest('[data-remove]');
    if (!b || b.dataset.remove !== confirmRemove) cancelRemove();
  }, true);
  window.addEventListener('hashchange', () => cancelRemove(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelRemove(false); });
  let confirmLeave = false;
  let reports = [];          // founder only: names people reported
  const reported = new Set(); // names I reported this session ('user:id' / 'club:id')
  let renamingClub = false;
  let standings = [];
  let witnessed = new Set();  // 'user|plate' spots a carmate confirmed (count double in rivals)        // every club's weekly progress (no player names)
  let founderId = null;
  let suggestions = [];      // friends of friends
  let requests = [];         // people asking to join my crew
  let trips = [];            // crew road trips
  let club = null;           // my club (club_info), or null
  const PENDING_CLUB = 'platedex.pendingClub';
  let reactions = [];        // reactions on spots (mine and friends')
  const REACTS = { noway: 'No way!', envy: 'Jealous', nice: 'Nice spot', honk: 'Honk!' };
  let confirmDelete = false;
  let showQr = false;
  const PENDING_ADD = 'platedex.pendingAdd';
  let myAwards = new Set();   // award-only gear given to me, as 'slot:item'
  let editing = false;       // avatar builder open
  let draft = null;          // avatar being edited
  let avTab = 'head';

  const esc = (s) => P().esc(s);
  const hint = (k) => (P().hint ? P().hint(k) : '');
  let friendClubs = {};
  let finders = {};           // plate id -> { user_id, name, avatar, found_at } for plates added from a suggestion
  let suggestionsIn = [];     // founder only: players' plate suggestions       // user id -> { club_id, club_name } for me and my friends

  // ---------- Auth ----------
  async function init() {
    if (!enabled) return;
    const { data } = await sb.auth.getSession();
    session = data.session;
    if (session) {
      // The account may have been deleted on the server (for example after a reset)
      const { error } = await sb.auth.getUser();
      // Only drop the sign-in when the server says the account or session is really gone.
      // A dropped connection (bad signal, iPhone pausing the app) must never sign anyone out.
      if (error && accountGone(error)) { await sb.auth.signOut({ scope: 'local' }).catch(() => {}); session = null; }
    }
    if (session) await afterSignIn();
    sb.auth.onAuthStateChange((_evt, s) => { session = s; if (!s) { profile = null; board = null; } });
  }

  function accountGone(error) {
    const code = String(error.code || '');
    if (/user_not_found|session_not_found|user_banned/.test(code)) return true;
    return (error.status === 401 || error.status === 403) && /does not exist|not found/i.test(error.message || '');
  }

  async function afterSignIn() {
    const uid = session.user.id;
    const [{ data }, { data: st }, { data: aw }] = await Promise.all([
      sb.from('profiles').select('*').eq('id', uid).maybeSingle(),
      sb.from('app_settings').select('founder_id').maybeSingle(),
      sb.from('gear_awards').select('slot, item').eq('user_id', uid),
      loadFinders(),
    ]);
    profile = data || null;
    founderId = st ? st.founder_id : null;
    myAwards = new Set((Array.isArray(aw) ? aw : []).map((x) => `${x.slot}:${x.item}`));
    await syncAll();
    prefetchBoard();
  }
  // Get the Crew tab ready in the background, so tapping it shows friends right away.
  let boardLoading = null;
  function fetchBoard() {
    if (!boardLoading) boardLoading = loadBoard().finally(() => { boardLoading = null; });
    return boardLoading;
  }
  function rerender() { return viewOf() ? render(P().app) : Promise.resolve(); }
  function prefetchBoard() {
    if (!session || !profile || !profile.avatar || board) return;
    fetchBoard().then(() => { if (viewOf()) rerender(); }, () => {});
  }
  async function loadFinders() {
    const { data } = await sb.rpc('plate_finder_list');
    finders = {};
    for (const f of (Array.isArray(data) ? data : [])) finders[f.plate_id] = f;
  }

  // ---------- Plate suggestions ----------
  async function suggest(state, look, colors, words) {
    if (!session) throw new Error('Sign in on the Crew tab first.');
    const { error } = await sb.rpc('suggest_plate', { st: state, look, colors, words });
    if (error) throw new Error(/too many/.test(error.message || '') ? 'That’s 10 suggestions today. Try again tomorrow.' : 'Couldn’t send it. Check your connection and try again.');
  }
  // Founder inbox: suggestions with the same state and words are one row with a count.
  // Founder setting: how many different players must suggest a plate before it shows in the inbox.
  const needVotes = () => Math.max(1, Math.min(9, Number(localStorage.getItem('platedex.sugVotes')) || 1));
  function suggestionsHtml() {
    if (!suggestionsIn.length) return '';
    const groups = [];
    for (const s of suggestionsIn) {
      const key = s.words ? `${s.state}|${s.status}|${s.words.toLowerCase().replace(/[^a-z0-9]/g, '')}` : `id${s.id}`;
      let g = groups.find((x) => x.key === key);
      if (!g) { g = { key, list: [] }; groups.push(g); }
      g.list.push(s);
    }
    // A suggestion only reaches the inbox once 3 different players sent the same one (same state and
    // same words). Approved ones always show until they're drawn. The first to suggest is the finder.
    const players = (g) => new Set(g.list.map((x) => x.user_id)).size;
    for (const g of groups) g.list.sort((a, b) => String(a.at).localeCompare(String(b.at)));
    const ready = groups.filter((g) => g.list[0].status === 'approved' || players(g) >= needVotes());
    const waiting = groups.length - ready.length;
    if (!ready.length && !waiting) return '';
    const nameOf = (st) => { const s = P().catalog.states.find((x) => x.id === st); return s ? s.name : st; };
    return `<div class="card inbox">
      <h2 class="club-h">Plate suggestions</h2>
      <p class="sub">Only you see this. Approved ones get drawn automatically.</p>
      <div class="sug-votes"><span>Show a plate once <b>${needVotes()}</b> player${needVotes() === 1 ? '' : 's'} suggest${needVotes() === 1 ? 's' : ''} it</span><button type="button" class="btn quiet" data-votes="-1" aria-label="Fewer players"${needVotes() <= 1 ? ' disabled' : ''}>&minus;</button><button type="button" class="btn quiet" data-votes="1" aria-label="More players">+</button></div>
      ${ready.length ? '' : '<p class="sub"><b>Nothing to review yet.</b></p>'}
      <ul>${ready.map((g) => {
        const s = g.list[0];
        const who = [...new Set(g.list.map((x) => x.name || 'A player'))];
        const ids = g.list.map((x) => x.id).join(',');
        return `<li><div class="top"><b>${esc(nameOf(s.state))}</b><em>${s.status === 'approved' ? 'Approved' : `${players(g)} player${players(g) === 1 ? '' : 's'}`}</em></div>
          <p>${esc(s.look)}</p>
          <small>${s.colors && s.colors.length ? `${esc(s.colors.join(', '))} &middot; ` : ''}${s.words ? `Words: ${esc(s.words)} &middot; ` : ''}${s.status === 'approved' ? 'Waiting to be drawn &middot; ' : ''}from ${esc(who.join(', '))} &middot; finder: ${esc(s.name || 'first player')}</small>
          ${s.status === 'approved' ? '' : `<div class="acts"><button class="btn primary" data-sug="${ids}|approved">Approve</button><button class="btn quiet" data-sug="${ids}|exists">Already in game</button><button class="btn quiet" data-sug="${ids}|dismissed">Dismiss</button></div>`}</li>`;
      }).join('')}</ul>
      ${waiting ? `<p class="sub">${waiting} more plate${waiting === 1 ? ' is' : 's are'} waiting for more players to suggest ${waiting === 1 ? 'it' : 'them'}.</p>` : ''}</div>`;
  }

  // Merge: plates spotted on this phone go up, plates spotted elsewhere come down.
  async function syncAll() {
    if (!session) return;
    const save = P().save;
    const uid = session.user.id;
    // A plate the server had at the last sync but has no more was unchecked on another device:
    // drop it here too instead of sending it back up. Plates the server never saw go up.
    const { data: before, error: e0 } = await sb.from('spots').select('plate_id').eq('user_id', uid);
    if (e0) return;
    const onServer = new Set((before || []).map((r) => r.plate_id));
    const known = new Set(save.syncedUser === uid ? (save.synced || []) : []);
    let changed = false;
    for (const id of Object.keys(save.collected)) {
      if (onServer.has(id) || !known.has(id)) continue;
      delete save.collected[id]; delete save.sightings[id];
      P().dropLog((e) => e.p === id);
      changed = true;
    }
    const local = Object.entries(save.collected).filter(([id]) => !onServer.has(id)).map(([plate_id, spotted_at]) => ({ user_id: uid, plate_id, spotted_at }));
    if (local.length) await sb.from('spots').upsert(local, { onConflict: 'user_id,plate_id', ignoreDuplicates: true });
    const { data } = await sb.from('spots').select('plate_id, spotted_at, sightings').eq('user_id', uid);
    if (!data) return;
    save.synced = data.map((r) => r.plate_id); save.syncedUser = uid;
    save.sightings = save.sightings || {};
    save.levels = save.levels || {};
    const pushSightings = [];
    for (const r of data || []) {
      const cur = save.collected[r.plate_id];
      if (!cur || new Date(r.spotted_at) < new Date(cur)) { save.collected[r.plate_id] = r.spotted_at; changed = true; }
      // Repeat sightings: keep the bigger count from either side.
      const mine = Number(save.sightings[r.plate_id]) || 0, theirs = Number(r.sightings) || 0;
      if (theirs > mine) { save.sightings[r.plate_id] = theirs; changed = true; }
      else if (mine > theirs) pushSightings.push([r.plate_id, mine]);
    }
    await Promise.all(pushSightings.map(([pid, n]) => sb.from('spots').update({ sightings: n }).eq('user_id', uid).eq('plate_id', pid)));
    // State card levels: keep the higher level for each state.
    // Levels went from 3 steps to 9 (Bronze/Silver/Gold with 1-3 stars). Old synced values x3.
    const raw = (profile && profile.levels) || {};
    const remote = {};
    for (const [st, l] of Object.entries(raw)) if (st[0] !== '_') remote[st] = raw._v === 2 ? Number(l) : Math.min(9, Number(l) * 3);
    let pushLevels = false;
    for (const [st, l] of Object.entries(remote)) if ((Number(save.levels[st]) || 0) < l) { save.levels[st] = l; changed = true; }
    for (const [st, l] of Object.entries(save.levels)) if ((Number(remote[st]) || 0) < l) pushLevels = true;
    // Plate of the Day points ride along (as _b) so every device agrees on what a state has earned.
    const rb = (raw._b && typeof raw._b === 'object') ? raw._b : {};
    save.bonus = save.bonus || {};
    for (const [st, b] of Object.entries(rb)) if ((Number(save.bonus[st]) || 0) < Number(b)) { save.bonus[st] = Number(b); changed = true; }
    for (const [st, b] of Object.entries(save.bonus)) if ((Number(rb[st]) || 0) < Number(b)) pushLevels = true;
    // Then drop any stars the points don't cover (e.g. a plate unchecked on another device).
    if (P().settleLevels && P().settleLevels({ noPush: true })) pushLevels = true;
    if (pushLevels && profile) await onLevels(save.levels);
    // Finished road trips go up (the database ignores ones it already has).
    const done = window.Trip ? (save.trips || []).slice(0, 25).filter((t) => t && t.end) : [];
    if (done.length) { try { await sb.from('trips').upsert(done.map(tripRow), { onConflict: 'user_id,started_at', ignoreDuplicates: true }); } catch (_) { /* offline: next sync */ } }
    // Phone-only progress (log, trips, bingo, streaks, rally, settings) comes back from the account backup.
    const { data: bk } = await sb.from('save_backups').select('data').eq('user_id', uid).maybeSingle();
    if (bk && bk.data && mergeBackup(bk.data)) changed = true;
    backupReady = true;
    queueBackup(1500);
    if (window.Fun && window.Fun.recheck && changed) window.Fun.recheck();
    else if (window.Fun && window.Fun.pushScore) window.Fun.pushScore();
    P().persist();
    if (changed) P().route();
  }

  // ---------- Account backup of phone-only progress ----------
  // Plates, sightings and badges already live in their own tables. Everything else the app
  // keeps on the phone goes here too, so a new phone (or a wiped one) gets it all back.
  const PREF_KEYS = ['platedex.rivals', 'platedex.sort', 'platedex.theme', 'platedex.hints', 'platedex.sugVotes', 'platedex.case', 'platedex.caseTrophies'];
  let backupTimer = null; let backingUp = false; let backupReady = false;
  function backupPayload() {
    const s = P().save;
    const prefs = {};
    for (const k of PREF_KEYS) { const v = localStorage.getItem(k); if (v !== null) prefs[k] = v; }
    return { v: 1, at: new Date().toISOString(), log: s.log || [], gone: s.gone || [], trips: s.trips || [], daily: s.daily || {},
      bingo: s.bingo || {}, rally: s.rally || [], secrets: s.secrets || [], homeRegion: s.homeRegion || null, bonus: s.bonus || {},
      collected: s.collected || {}, sightings: s.sightings || {}, levels: s.levels || {}, prefs,
      stamps: (s.passport && s.passport.stamps) || {}, gifts: s.gifts || {}, giftSeen: s.giftSeen || {},
      secretBadges: s.secretBadges || {}, oops: Number(s.oops) || 0 };
  }
  // Fold a backup into this phone: everything from both sides, minus anything either side undid.
  function mergeBackup(b) {
    if (!b || typeof b !== 'object') return false;
    const s = P().save; const key = P().logKey;
    const snap = () => JSON.stringify([s.log, s.gone, s.trips, s.daily, s.secrets, s.rally, s.homeRegion, s.passport && s.passport.stamps, s.gifts, s.secretBadges, s.oops]);
    const before = snap();
    const cutoff = new Date(Date.now() - 90 * 864e5).toISOString();
    const gm = new Map();
    for (const g of [...(s.gone || []), ...(Array.isArray(b.gone) ? b.gone : [])]) if (g && g.k && g.at >= cutoff && !gm.has(g.k)) gm.set(g.k, g);
    s.gone = [...gm.values()].slice(-3000);
    const lm = new Map();
    for (const e of [...(Array.isArray(b.log) ? b.log : []), ...(s.log || [])]) if (e && e.p && e.t && !gm.has(key(e))) lm.set(key(e), e);
    s.log = [...lm.values()].sort((x, y) => (x.t < y.t ? -1 : x.t > y.t ? 1 : 0)).slice(-3000);
    const tm = new Map();
    for (const t of [...(s.trips || []), ...(Array.isArray(b.trips) ? b.trips : [])]) if (t && t.start && !tm.has(t.start)) tm.set(t.start, t);
    s.trips = [...tm.values()].sort((x, y) => (x.start < y.start ? 1 : -1)).slice(0, 25);
    s.daily = Object.assign({}, (b.daily && typeof b.daily === 'object') ? b.daily : {}, s.daily || {});
    s.rally = [...new Set([...(s.rally || []), ...(Array.isArray(b.rally) ? b.rally : [])])].sort();
    if (!s.homeRegion && b.homeRegion) s.homeRegion = b.homeRegion;
    // Passport stamps: every state from either phone, keeping the earliest date.
    if (b.stamps && typeof b.stamps === 'object') {
      s.passport = s.passport || { on: false, stamps: {} };
      s.passport.stamps = s.passport.stamps || {};
      for (const [st, d] of Object.entries(b.stamps)) if (/^[A-Z]{2}$/.test(st) && /^\d{4}-\d\d-\d\d$/.test(d) && (!s.passport.stamps[st] || d < s.passport.stamps[st])) s.passport.stamps[st] = d;
    }
    // Gifts (like the 2027 glasses): once claimed on any phone, claimed everywhere.
    if (b.gifts && typeof b.gifts === 'object') for (const [k, v] of Object.entries(b.gifts)) if (/^[a-z0-9]+$/.test(k) && v && !(s.gifts && s.gifts[k])) { s.gifts = s.gifts || {}; s.gifts[k] = v; }
    if (b.giftSeen && typeof b.giftSeen === 'object') s.giftSeen = Object.assign({}, b.giftSeen, s.giftSeen || {});
    // Secret badges: found on any phone, found everywhere (earliest date wins). Oops count: the higher one.
    if (b.secretBadges && typeof b.secretBadges === 'object') for (const [k, v] of Object.entries(b.secretBadges)) if (/^x-[a-z0-9]+$/.test(k) && typeof v === 'string' && (!(s.secretBadges || {})[k] || v < s.secretBadges[k])) { s.secretBadges = s.secretBadges || {}; s.secretBadges[k] = v; }
    if (Number(b.oops) > (Number(s.oops) || 0)) s.oops = Number(b.oops);
    for (const id of (Array.isArray(b.secrets) ? b.secrets : [])) if (!(s.secrets || []).includes(id)) P().unlockSecret(id);
    for (const [k, v] of Object.entries(b.prefs || {})) if (PREF_KEYS.includes(k) && localStorage.getItem(k) === null) localStorage.setItem(k, v);
    return snap() !== before;
  }
  function queueBackup(ms = 4000) {
    if (!session || !backupReady) return;
    clearTimeout(backupTimer);
    backupTimer = setTimeout(pushBackup, ms);
  }
  // Read, merge, write: so two phones signed in to the same account never overwrite each other.
  async function pushBackup() {
    backupTimer = null;
    if (!session || !backupReady) return;
    if (backingUp) { queueBackup(); return; }
    backingUp = true;
    try {
      const uid = session.user.id;
      const { data, error } = await sb.from('save_backups').select('data').eq('user_id', uid).maybeSingle();
      if (error) return; // offline: the next change tries again
      if (data && data.data && mergeBackup(data.data)) {
        if (window.Fun && window.Fun.recheck) window.Fun.recheck();
        P().settleLevels();
        P().persist();
      }
      const at = new Date().toISOString();
      const { error: e2 } = await sb.from('save_backups').upsert({ user_id: uid, data: backupPayload(), updated_at: at }, { onConflict: 'user_id' });
      if (!e2) localStorage.setItem('platedex.backedUpAt', at);
    } catch (_) { /* offline */ } finally { backingUp = false; }
  }
  const hookPersist = () => { if (window.Platedex && window.Platedex.onPersist) window.Platedex.onPersist(() => { if (!backingUp) queueBackup(); }); else setTimeout(hookPersist, 50); };
  hookPersist();
  // Leaving the app: send anything waiting right away.
  document.addEventListener('visibilitychange', () => { if (document.hidden && backupTimer) { clearTimeout(backupTimer); pushBackup(); } });
  // Back on the screen after a while: quietly fetch the crew again so the Crew dot is current.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !board || boardLoading || Date.now() - (board.at || 0) < 5 * 60 * 1000) return;
    if (viewOf()) { rerender(); return; }
    fetchBoard().catch(() => {});
  });

  async function sendCode(email) {
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) throw error;
    pendingEmail = email;
    try { localStorage.setItem('platedex.lastEmail', email); } catch (e) {}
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
    const wasNew = !profile;
    profile = data;
    if (wasNew || !profile.avatar) { editing = true; draft = window.Avatar.random(); }
  }

  async function saveAvatar() {
    const { data, error } = await sb.from('profiles').update({ avatar: draft }).eq('id', session.user.id).select().single();
    if (error) throw error;
    profile = data; editing = false; draft = null; board = null;
  }

  function myStats() {
    const app = P();
    return window.Avatar.stats(app.save.collected, app.plateIndex, app.catalog, founderId && session && founderId === session.user.id);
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

  const inviteUrl = () => `${location.origin}${location.pathname}?add=${profile.friend_code}`;

  // Someone opened an invite link: add them once you're signed in and set up
  async function addPendingFriend() {
    const code = localStorage.getItem(PENDING_ADD);
    if (!code || !profile || !profile.avatar) return;
    localStorage.removeItem(PENDING_ADD);
    if (code === profile.friend_code) return;
    try { const n = await addFriend(code); message = `${n} is in your crew now.`; } catch (err) { message = err.message; }
    board = null;
  }

  async function deleteAccount() {
    backupReady = false; clearTimeout(backupTimer);
    const { error } = await sb.rpc('delete_my_account');
    if (error) throw error;
    await sb.auth.signOut({ scope: 'local' }).catch(() => {});
    session = null; profile = null; board = null; pendingEmail = '';
    message = 'Your account and everything in it have been deleted. Your plates are still on this phone.';
  }

  async function shareCode() {
    const code = profile && profile.friend_code;
    if (!code) return;
    const text = `Add me on Platedex! Tap to join my crew: ${inviteUrl()} (or enter my friend code ${code.slice(0, 3)}-${code.slice(3)})`;
    try {
      if (navigator.share) { await navigator.share({ title: 'Platedex', text }); return; }
      await navigator.clipboard.writeText(text);
      message = 'Copied! Paste it to a friend.';
    } catch (_) { /* share sheet closed */ }
  }

  async function signOut() { if (backupTimer) { clearTimeout(backupTimer); await pushBackup(); } backupReady = false; await sb.auth.signOut(); session = null; profile = null; board = null; }

  // ---------- Hooks the app calls ----------
  async function onCollect(id, when) {
    if (!session) return null;
    const { error } = await sb.from('spots').upsert({ user_id: session.user.id, plate_id: id, spotted_at: when }, { onConflict: 'user_id,plate_id' });
    if (!error) markSynced(id, true);
    // Was I the first in the crew to spot it?
    const { data } = await sb.from('spots').select('user_id').eq('plate_id', id).order('spotted_at', { ascending: true }).limit(1);
    return data && data[0] && data[0].user_id === session.user.id;
  }
  // Repeat sightings are sent a moment after the last tap, so a burst of taps is one write.
  const sightTimers = {};
  function onSighting(id, n) {
    if (!session) return;
    clearTimeout(sightTimers[id]);
    sightTimers[id] = setTimeout(() => {
      sb.from('spots').update({ sightings: n }).eq('user_id', session.user.id).eq('plate_id', id).then(() => {}, () => {});
    }, 800);
  }
  async function onLevels(levels) {
    if (!session || !profile) return;
    const { data } = await sb.from('profiles').update({ levels: Object.assign({}, levels, { _v: 2, _b: Object.assign({}, P().save.bonus || {}) }) }).eq('id', session.user.id).select().single();
    if (data) profile = data;
  }
  // A finished road trip: counts, states and the best plate only. No location.
  function tripRow(t) {
    const sm = window.Trip.summary(t);
    return { user_id: session.user.id, started_at: t.start, ended_at: t.end, spotted: sm.evs.length, fresh: sm.fresh.length, states: sm.states, best: sm.best ? sm.best.p : null };
  }
  async function onTrip(t, quiet) {
    if (!session || !t || !t.end || !window.Trip) return;
    try { await sb.from('trips').upsert(tripRow(t), { onConflict: 'user_id,started_at', ignoreDuplicates: true }); } catch (_) { /* offline: next sync */ }
    if (!quiet) board = null;
  }
  // This week's bingo score (squares filled, lines). Keeps the last 8 weeks.
  async function onBingo(week, score) {
    if (!session || !profile) return;
    const b = { ...(profile.bingo || {}), [week]: score };
    const keep = Object.keys(b).sort().slice(-8);
    const next = Object.fromEntries(keep.map((k) => [k, b[k]]));
    const { data } = await sb.from('profiles').update({ bingo: next }).eq('id', session.user.id).select().single();
    if (data) profile = data;
  }
  // Crew seasons: my weekly scores (worked out from the spot log) go on my profile so friends see them.
  // Champs from any phone are kept. Debounced so a burst of spots is one write.
  let seasonTimer = null;
  function onSeason() {
    if (!session || !profile || !window.Race) return;
    clearTimeout(seasonTimer);
    seasonTimer = setTimeout(async () => {
      try {
        const next = window.Race.payload(profile.season || {});
        if (JSON.stringify(next) === JSON.stringify(profile.season || {})) return;
        const { data } = await sb.from('profiles').update({ season: next }).eq('id', session.user.id).select().single();
        if (data) profile = data;
      } catch (_) { /* offline: next time */ }
    }, 1500);
  }
  // Monday recap: once per week, after the board loads. Waits for any other popup to close first.
  let recapTries = 0;
  function maybeRecap() {
    const save = P().save;
    if (!window.Race || !board || !save.seenIntro) return;
    const r = window.Race.recap(board.profiles, session.user.id);
    if (!r || save.recapSeen === r.key) return;
    if (document.querySelector('.sheet') || document.visibilityState !== 'visible') {
      if (recapTries++ < 40) setTimeout(maybeRecap, 3000);
      return;
    }
    recapTries = 0;
    save.recapSeen = r.key; P().persist();
    P().openSheet(r.html, (sheet) => {
      sheet.querySelector('#rc-go').onclick = () => { P().closeSheet(); location.hash = '#/crew'; };
    });
  }
  const hookEvents = () => { if (window.Platedex && window.Platedex.onEvent) window.Platedex.onEvent(() => onSeason()); else setTimeout(hookEvents, 50); };
  hookEvents();
  async function onUncheck(id) {
    if (!session) return;
    const { error } = await sb.from('spots').delete().eq('user_id', session.user.id).eq('plate_id', id);
    if (!error) markSynced(id, false);
  }
  function markSynced(id, on) {
    const save = P().save;
    if (save.syncedUser !== session.user.id) return;
    const set = new Set(save.synced || []);
    if (on) set.add(id); else set.delete(id);
    save.synced = [...set];
    P().persist();
  }
  // Supabase hands back at most 1000 rows per request; page through bigger tables.
  async function allRows(make) {
    const out = [];
    for (let i = 0; i < 50; i++) {
      const { data, error } = await make().range(i * 1000, i * 1000 + 999);
      if (error) return { data: out.length ? out : null, error };
      out.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    return { data: out };
  }

  // ---------- Crew screen ----------
  // Everything the Crew and Profile tabs show, asked for all at once (one wait instead of eight).
  async function loadBoard() {
    const uid = session.user.id;
    const arr = (x) => (Array.isArray(x) ? x : []);
    const none = Promise.resolve({ data: null });
    const isFounder = founderId === uid;
    const [{ data: profiles }, { data: spots }, { data: settings }, { data: fr }, { data: fs }, { data: fl },
      { data: sug }, { data: req }, { data: tr }, { data: ci }, { data: cs }, { data: fc }, { data: ws }, { data: aw }, { data: rx }, { data: sp }] = await Promise.all([
      sb.from('profiles').select('id, name, avatar, levels, bingo, season, must_rename'),
      allRows(() => sb.from('spots').select('user_id, plate_id, spotted_at').order('spotted_at', { ascending: true }).order('user_id').order('plate_id')),
      sb.from('app_settings').select('founder_id').maybeSingle(),
      isFounder ? sb.rpc('founder_reports') : none,
      isFounder ? sb.rpc('founder_suggestions') : none,
      sb.rpc('plate_finder_list'),
      sb.rpc('friend_suggestions'), sb.rpc('my_requests'),
      sb.from('trips').select('user_id, started_at, ended_at, spotted, fresh, states, best').order('ended_at', { ascending: false }).limit(10),
      sb.rpc('club_info'), sb.rpc('club_standings'), sb.rpc('friend_clubs'),
      sb.rpc('witnessed_spots', { since: new Date(Date.now() - 60 * 864e5).toISOString() }),
      sb.from('gear_awards').select('slot, item').eq('user_id', uid),
      sb.from('reactions').select('spot_user, plate_id, from_id, kind, created_at').order('created_at', { ascending: false }).limit(300),
      sb.rpc('suggestion_points'),
    ]);
    if (!profiles) throw new Error('offline');
    board = { profiles: profiles || [], spots: spots || [], founder: settings ? settings.founder_id : null, at: Date.now() };
    const wasFounder = isFounder;
    founderId = board.founder;
    const mine = board.profiles.find((p) => p.id === uid);
    if (mine) { profile.name = mine.name; profile.must_rename = mine.must_rename; profile.season = mine.season; }
    onSeason();
    maybeRecap();
    if (founderId === uid && !wasFounder) {
      const [{ data: fr2 }, { data: fs2 }] = await Promise.all([sb.rpc('founder_reports'), sb.rpc('founder_suggestions')]);
      reports = arr(fr2); suggestionsIn = arr(fs2);
    } else if (founderId === uid) { reports = arr(fr); suggestionsIn = arr(fs); }
    if (fl) { finders = {}; for (const f of arr(fl)) finders[f.plate_id] = f; }
    friendClubs = {};
    for (const x of arr(fc)) friendClubs[x.user_id] = x;
    standings = arr(cs);
    witnessed = new Set(arr(ws).map((x) => `${x.user_id}|${x.plate_id}`));
    const prevWon = club && club.challenge && club.challenge.won;
    club = ci || null;
    if (aw) myAwards = new Set(arr(aw).map((x) => `${x.slot}:${x.item}`));
    if (club && club.challenge.won) {
      const key = `platedex.clubWon.${club.id}.${club.week}`;
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, '1');
        if (!prevWon) setTimeout(() => { P().toastMsg('Your club hit this week’s goal! Club cap unlocked.'); if (window.Trip) window.Trip.confetti(); }, 600);
      }
    }
    reactions = arr(rx);
    // Crew goal: enough states between you and your friends reveals the secret shiny for good.
    if (crewStates().size >= SECRET.goal && P().unlockSecret(SECRET.id)) {
      setTimeout(() => { P().toastMsg('Crew goal reached! A secret shiny is hiding in Washington, D.C.'); if (window.Trip) window.Trip.confetti(); }, 700);
    }
    // This week's points for people you might know: anyone who asked you first, then the highest scores.
    const weekPts = Object.fromEntries(arr(sp).map((x) => [x.id, Number(x.week_pts) || 0]));
    suggestions = arr(sug).map((x) => Object.assign({}, x, { week_pts: weekPts[x.id] || 0 }))
      .sort((a, b) => Boolean(b.wants_me) - Boolean(a.wants_me) || b.week_pts - a.week_pts);
    requests = arr(req);
    trips = arr(tr);
    newsDot();
  }
  // A red dot on the Crew tab when a friend request or new reactions are waiting there.
  function newsDot() {
    const tab = document.querySelector('.tabs a[data-tab="crew"]');
    if (!tab) return;
    if (!session) { tab.classList.remove('news'); return; }
    const seen = localStorage.getItem('platedex.rxSeen') || '';
    const fresh = reactions.some((r) => r.spot_user === session.user.id && r.created_at > seen);
    tab.classList.toggle('news', requests.length > 0 || fresh);
  }

  // A friend's leveled-up state cards, best first: little framed state shields.
  function frames(levels) {
    const v2 = levels && levels._v === 2;
    const list = Object.entries(levels || {}).filter(([st, l]) => st[0] !== '_' && l > 0).map(([st, l]) => [st, v2 ? Number(l) : Math.min(9, Number(l) * 3)])
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    if (!list.length) return '';
    const names = ['', 'Bronze', 'Silver', 'Gold'];
    return `<span class="frames">${list.slice(0, 8).map(([st, l]) => { const t = Math.ceil(l / 3); const n = ((l - 1) % 3) + 1; return `<i class="frame lvl-${t}" title="${esc(st)}: ${names[t]} ${n} star${n === 1 ? '' : 's'}">${esc(st)}<sup>${'&#9733;'.repeat(n)}</sup></i>`; }).join('')}${list.length > 8 ? `<i class="frame more">+${list.length - 8}</i>` : ''}</span>`;
  }

  // This week's bingo race: squares filled and lines, from each friend's profile.
  function bingoBoardHtml(rows, me) {
    if (!window.Fun) return '';
    const wk = window.Fun.weekKey();
    const list = board.profiles.map((p) => ({ id: p.id, name: p.name, s: (p.bingo || {})[wk] }))
      .filter((x) => x.s && x.s.hits > 1)
      .sort((a, b) => (b.s.full - a.s.full) || (b.s.lines - a.s.lines) || (b.s.hits - a.s.hits));
    if (!list.length) return '';
    return `<h2 class="section-title">Bingo this week ${hint('bingo')}</h2>
      <ol class="bingo-board">${list.map((x, i) => `<li${x.id === me ? ' class="me"' : ''}><span class="bb-rank">${i + 1}</span><b>${esc(x.name)}${x.id === me ? ' (you)' : ''}</b>
        <span class="bb-dots">${[...Array(9)].map((_, k) => `<i${k < x.s.hits ? ' class="on"' : ''}></i>`).join('')}</span>
        <span class="bb-n">${x.s.full ? 'BLACKOUT' : x.s.lines ? `${x.s.lines} BINGO${x.s.lines === 1 ? '' : 'S'}` : `${x.s.hits}/9`}</span></li>`).join('')}</ol>
      <p class="lvl-hint" style="margin-top:6px">Everyone&rsquo;s card fits their home region, so the race is squares and lines.</p>`;
  }
  // ---------- Weekly rivals ----------
  // Opt-in. Each week you're matched with the friend closest to your plate count;
  // whoever checks off more new plates by Sunday wins. Kept on this phone.
  const RIVAL_KEY = 'platedex.rivals';
  function weekStartDate(d = new Date()) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function rivalHtml(rows, me) {
    let st; try { st = JSON.parse(localStorage.getItem(RIVAL_KEY)) || null; } catch (_) { st = null; }
    const others = rows.filter((r) => r.id !== me);
    if (!others.length) return '';
    if (!st || !st.on) {
      return `<div class="rival-card off">${hint('rival')}<div><b>Weekly rivals</b><small>Get matched with a friend near your count. Most new plates by Sunday wins.</small></div><button class="btn" data-crew="rival-on">Find me a rival</button></div>`;
    }
    const wkDate = weekStartDate(); const wk = wkDate.toISOString().slice(0, 10);
    st.weeks = st.weeks || {};
    if (!st.weeks[wk] || !others.find((r) => r.id === st.weeks[wk])) {
      const mine = rows.find((r) => r.id === me).plates;
      const seed = [...wk].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
      const pick = [...others].sort((a, b) => Math.abs(a.plates - mine) - Math.abs(b.plates - mine) || (((a.id.charCodeAt(0) + seed) % 7) - ((b.id.charCodeAt(0) + seed) % 7)))[0];
      st.weeks[wk] = pick.id;
      localStorage.setItem(RIVAL_KEY, JSON.stringify(st));
    }
    // Fair play: only the first 5 new plates per day count, and witnessed party plates count double.
    const count = (uid, from, to) => {
      const perDay = {};
      return board.spots.filter((s) => s.user_id === uid && new Date(s.spotted_at) >= from && new Date(s.spotted_at) < to)
        .reduce((a, s) => { const d = new Date(s.spotted_at).toDateString(); perDay[d] = (perDay[d] || 0) + 1; return perDay[d] > 5 ? a : a + (witnessed.has(`${uid}|${s.plate_id}`) ? 2 : 1); }, 0);
    };
    const finalStretch = new Date().getDay() === 0;
    const end = new Date(wkDate); end.setDate(end.getDate() + 7);
    const rid = st.weeks[wk]; const rival = others.find((r) => r.id === rid);
    const a = count(me, wkDate, end), b = count(rid, wkDate, end);
    // Record from past weeks
    let w = 0, l = 0, t = 0;
    for (const [k, id] of Object.entries(st.weeks)) {
      if (k === wk) continue;
      const from = new Date(`${k}T00:00:00`); const to = new Date(from); to.setDate(to.getDate() + 7);
      const x = count(me, from, to), y = count(id, from, to);
      if (x > y) w += 1; else if (x < y) l += 1; else t += 1;
    }
    const lead = finalStretch ? 'Final stretch! Scores are hidden until Monday.' : a > b ? 'You&rsquo;re ahead!' : a < b ? `${esc(rival.name)} is ahead.` : 'All tied up.';
    const sun = new Date(end); sun.setDate(sun.getDate() - 1);
    return `<div class="rival-card">${hint('rival')}
      <span class="rv-k">Weekly rival</span>
      <div class="rv-vs"><div><span class="row-av">${window.Avatar.render(profile.avatar, { size: 44, title: 'You' })}</span><b>You</b><em>${finalStretch ? '?' : a}</em></div><span class="rv-x">VS</span><div><span class="row-av">${window.Avatar.render(rival.avatar, { size: 44, title: rival.name })}</span><b>${esc(rival.name)}</b><em>${finalStretch ? '?' : b}</em></div></div>
      <p class="lvl-hint" style="margin:6px 0 0">${lead} New plates this week (5 a day max, witnessed plates count double). Ends ${esc(sun.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }))}.${w + l + t ? ` Your record: <b>${w}-${l}${t ? `-${t}` : ''}</b>.` : ''} <button class="linkish" data-crew="rival-off">Stop rivals</button></p>
    </div>`;
  }

  // ---------- Clubs ----------
  const CHALLENGES = {
    plates: { title: 'Plate drive', how: (t) => `Check off ${t} new plates as a club this week.` },
    states: { title: 'State sweep', how: (t) => `Spot plates from ${t} different states as a club this week.` },
    bingo: { title: 'Bingo blitz', how: (t) => `Fill ${t} bingo squares between you (free squares don’t count).` },
  };
  function clubHtml(me) {
    if (!club) {
      return `<div class="card club-card">
        ${hint('club')}<h2 class="club-h">Clubs</h2>
        <p class="lvl-hint" style="margin-top:0">Team up with anyone (they don&rsquo;t have to be in your crew). Every week your club gets a shared goal. Hit it and everyone earns the <b>Club cap</b>. Win 3 weeks in a month for the <b>Season champ jacket</b>.</p>
        <form data-crew-form="club-join" class="add-friend"><label for="club-code">Join a club by code</label>
          <div class="inline"><input id="club-code" type="text" autocomplete="off" autocapitalize="characters" maxlength="8" required placeholder="ABC123"><button class="btn primary" type="submit">Join</button></div></form>
        <form data-crew-form="club-new" class="add-friend"><label for="club-name">Or start your own</label>
          <div class="inline"><input id="club-name" type="text" autocomplete="off" maxlength="24" minlength="2" required placeholder="Club name"><button class="btn" type="submit">Start</button></div></form>
      </div>`;
    }
    const ch = club.challenge;
    const info = CHALLENGES[ch.kind] || CHALLENGES.plates;
    const pct = ch.hidden ? 0 : Math.min(100, Math.round((ch.reached / ch.target) * 100));
    const end = new Date(`${club.week}T12:00:00`); end.setDate(end.getDate() + 6);
    const mem = [...club.members].sort((a, b) => (ch.contrib[b.id] || 0) - (ch.contrib[a.id] || 0));
    return `<div class="card club-card${ch.won ? ' won' : ''}">
      ${hint('club')}<div class="club-top"><h2 class="club-h">${esc(club.name)}</h2><span class="club-code">Code ${esc(club.code)}</span></div>
      <div class="club-goal">
        <span class="cg-k">This week: ${esc(info.title)}</span>
        <p>${esc(info.how(ch.target))}</p>
        <div class="cg-bar${ch.hidden ? ' hidden' : ''}"><i style="width:${pct}%"></i><span>${ch.hidden ? `Final stretch: hidden until Monday` : `${ch.reached} / ${ch.target}`}</span></div>
        <small>${ch.won ? 'Goal reached! Everyone in the club earned the Club cap.' : ch.hidden ? 'Sunday is the final stretch. Nobody can see the count, so just keep spotting. Results Monday.' : `Ends ${esc(end.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }))}. Reward: Club cap.`}</small>
        ${ch.kind === 'bingo' ? '' : '<small class="fair">Fair play: each person&rsquo;s first 5 new plates a day count. Plates a carmate witnessed count double.</small>'}
      </div>
      <div class="club-season"><span>Season (this month)</span><b>${[0, 1, 2].map((i) => `<i class="${i < club.season_wins ? 'on' : ''}">&#9733;</i>`).join('')}</b><small>${club.season_wins >= 3 ? 'Season champs! Jacket unlocked.' : `${3 - club.season_wins} more weekly win${3 - club.season_wins === 1 ? '' : 's'} for the Season champ jacket`}</small></div>
      <ul class="club-mem">${mem.map((m) => `<li><span class="row-av">${window.Avatar.render(m.avatar, { size: 34, title: m.name })}</span><b>${esc(m.name)}${m.id === me ? ' (you)' : ''}${m.id !== me ? reportBtn('user', m.id) : ''}</b><span>${ch.hidden ? '?' : (ch.contrib[m.id] || 0)}</span></li>`).join('')}</ul>
      <div class="club-acts"><button class="btn" data-crew="club-invite">Invite to club</button><button class="btn quiet" data-crew="club-leave">${confirmLeave ? 'Tap again to leave' : 'Leave club'}</button></div>
      ${club.wins.length ? `<p class="lvl-hint">Weekly wins: <b>${club.wins.length}</b></p>` : ''}
      ${renamingClub ? `<form data-crew-form="club-rename" class="add-friend"><label for="club-rename">New club name</label>
        <div class="inline"><input id="club-rename" type="text" autocomplete="off" maxlength="24" minlength="2" required value="${esc(club.name)}"><button class="btn primary" type="submit">Save</button></div></form>` : ''}
      <p class="lvl-hint name-tools">${renamingClub ? '' : '<button class="linkish" data-crew="club-rename">Rename club</button> &middot; '}${reportBtn('club', club.id, 'Report club name')}</p>
    </div>`;
  }

  // A friend's club, opened from their leaderboard card. Same info as the standings
  // (name, size, this week's goal, wins), plus which of your friends are in it.
  function showClub(id) {
    if (club && String(club.id) === String(id)) { scrollTarget = '.club-card'; location.hash = '#/me'; return; }
    const c = standings.find((x) => String(x.id) === String(id));
    const me = session.user.id;
    const names = board.profiles.filter((p) => p.id !== me && friendClubs[p.id] && String(friendClubs[p.id].club_id) === String(id)).map((p) => p.name);
    const nm = c ? c.name : (Object.values(friendClubs).find((x) => String(x.club_id) === String(id)) || {}).club_name || 'Club';
    const info = c ? (CHALLENGES[c.kind] || CHALLENGES.plates) : null;
    const pct = c && !c.hidden ? Math.min(100, Math.round((c.reached / Math.max(1, c.target)) * 100)) : 0;
    const rank = c ? standings.indexOf(c) + 1 : 0;
    P().openSheet(`
      <div class="club-view">
        <span class="cg-k">Club</span>
        <h2>${esc(nm)}</h2>
        ${c ? `<p class="cv-meta">${c.size} member${c.size === 1 ? '' : 's'} &middot; #${rank} of ${standings.length} this week${c.wins ? ` &middot; ${c.wins} weekly win${c.wins === 1 ? '' : 's'}` : ''}${c.season ? ` &middot; ${'&#9733;'.repeat(Math.min(3, c.season))} this month` : ''}</p>
        <div class="club-goal"><span class="cg-k">This week: ${esc(info.title)}</span><p>${esc(info.how(c.target))}</p>
          <div class="cg-bar${c.hidden ? ' hidden' : ''}"><i style="width:${pct}%"></i><span>${c.won ? 'Goal reached!' : c.hidden ? 'Final stretch: hidden until Monday' : `${c.reached} / ${c.target}`}</span></div></div>` : ''}
        ${names.length ? `<p class="cv-friends">From your crew: <b>${names.map(esc).join(', ')}</b></p>` : ''}
        <p class="lvl-hint">${club ? 'You&rsquo;re already in a club. You can only be in one at a time.' : 'Want in? Ask a member for the club code or invite link.'}</p>
      </div>
      <div class="actions">${standings.length > 1 ? '<button class="btn quiet" data-goto-standings>All standings</button>' : ''}<button class="btn primary" data-close>Done</button></div>`, (el) => {
      const g = el.querySelector('[data-goto-standings]');
      if (g) g.onclick = () => { P().closeSheet(); scrollTarget = '#club-standings'; location.hash = '#/me'; };
    });
  }

  // Every club's progress on this week's goal. Club names and sizes only, never players.
  function standingsHtml() {
    if (!standings.length || (standings.length === 1 && standings[0].mine)) return '';
    const info = CHALLENGES[standings[0].kind] || CHALLENGES.plates;
    return `<h2 class="section-title" id="club-standings">Club standings ${hint('standings')}</h2>
      <p class="lvl-hint" style="margin:0 0 8px">This week: ${esc(info.title)}. Every club races the same kind of goal, sized to the club.</p>
      <ol class="club-stand">${standings.slice(0, 20).map((c, i) => {
        const pct = c.hidden ? 0 : Math.min(100, Math.round((c.reached / Math.max(1, c.target)) * 100));
        return `<li class="${c.mine ? 'mine' : ''}${c.won ? ' won' : ''}"><span class="cs-rank">${i + 1}</span>
          <span class="cs-who"><b>${esc(c.name)}${c.mine ? ' (yours)' : ''}</b><small>${c.size} member${c.size === 1 ? '' : 's'}${c.wins ? ` &middot; ${c.wins} weekly win${c.wins === 1 ? '' : 's'}` : ''}${c.season ? ` &middot; ${'&#9733;'.repeat(Math.min(3, c.season))}` : ''}${c.mine ? '' : ` &middot; ${reportBtn('club', String(c.id), 'Report')}`}</small>
          <span class="cg-bar sm"><i style="width:${pct}%"></i><span>${c.won ? 'Goal reached!' : c.hidden ? 'Hidden until Monday' : `${c.reached} / ${c.target}`}</span></span></span>
</li>`;
      }).join('')}</ol>`;
  }

  // The crew feed: newest spots first, with reactions. Rare and shiny finds show the plate.
  let feedAll = false;        // "Show more" tapped
  let reactOpen = '';         // 'user|plate' whose reaction buttons are open
  function feedHtml(names, me) {
    const { plateIndex } = P();
    const seen = localStorage.getItem('platedex.rxSeen') || '';
    const forMe = reactions.filter((r) => r.spot_user === me).slice(0, 6);
    const fresh = forMe.filter((r) => r.created_at > seen).length;
    if (forMe.length) localStorage.setItem('platedex.rxSeen', forMe[0].created_at);
    const when = (d) => { const m = Math.round((Date.now() - new Date(d)) / 60000); return m < 60 ? `${Math.max(1, m)}m` : m < 1440 ? `${Math.round(m / 60)}h` : new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
    const items = [...board.spots].reverse().filter((s) => plateIndex[s.plate_id]).slice(0, 25);
    const shown = feedAll ? items : items.slice(0, 8);
    const forYou = forMe.length ? `<h2 class="section-title">For you${fresh ? ` <span class="rx-new">${fresh} new</span>` : ''}</h2>
      <ul class="feed rx-for">${forMe.map((r) => { const h = plateIndex[r.plate_id]; return h ? `<li${r.created_at > seen ? ' class="new"' : ''}><b>${esc(names[r.from_id] || 'A friend')}</b> said <em class="rx-chip">${REACTS[r.kind]}</em> to your ${esc(h.state.name)} ${esc(h.plate.name)} <small>${when(r.created_at)}</small></li>` : ''; }).join('')}</ul>` : '';
    return `${forYou}
      <h2 class="section-title">Crew feed</h2>
      ${items.length ? `<ul class="cfeed">${shown.map((s) => {
        const h = plateIndex[s.plate_id];
        const big = ['rare', 'shiny'].includes(h.plate.rarity);
        const rx = reactions.filter((r) => r.spot_user === s.user_id && r.plate_id === s.plate_id);
        const mineRx = rx.find((r) => r.from_id === me);
        const counts = Object.keys(REACTS).map((k) => [k, rx.filter((r) => r.kind === k).length]).filter(([, n]) => n);
        // Rare finds show every reaction. Everyday plates keep them behind one small button.
        const openRx = big || rx.length || reactOpen === `${s.user_id}|${s.plate_id}`;
        const who = s.user_id === me ? 'You' : (names[s.user_id] || 'Someone');
        return `<li class="cf-item${big ? ' big ' + h.plate.rarity : ''}">
          <div class="cf-line"><b>${esc(who)}</b> spotted ${esc(h.state.name)} ${esc(h.plate.name)}${h.plate.rarity === 'shiny' ? ' <span class="rarity shiny">&#9733; shiny</span>' : h.plate.rarity === 'rare' ? ' <span class="rarity rare">rare</span>' : ''} <small>${when(s.spotted_at)}</small></div>
          ${big ? `<div class="cf-plate">${P().plateArt(h.plate, h.state)}</div>` : ''}
          ${s.user_id === me
            ? (counts.length ? `<div class="cf-rx">${counts.map(([k, n]) => `<span class="rx-chip">${REACTS[k]}${n > 1 ? ` &times;${n}` : ''}</span>`).join('')}</div>` : '')
            : !openRx ? `<button class="rx-btn rx-more" data-rx-open="${esc(s.user_id)}|${esc(s.plate_id)}">React</button>`
            : `<div class="cf-rx">${Object.entries(REACTS).map(([k, label]) => { const n = rx.filter((r) => r.kind === k).length; return `<button class="rx-btn${mineRx && mineRx.kind === k ? ' on' : ''}" data-react="${esc(s.user_id)}|${esc(s.plate_id)}|${k}">${label}${n ? ` <i>${n}</i>` : ''}</button>`; }).join('')}</div>`}
        </li>`; }).join('')}</ul>${items.length > shown.length ? `<button class="btn feed-more" data-crew="feed-more">Show ${items.length - shown.length} more</button>` : ''}` : '<p class="empty">No plates yet. Go spot some.</p>'}`;
  }

  // Friends' finished road trips.
  function tripsHtml(names, me) {
    if (!trips.length) return '';
    const { plateIndex } = P();
    const dur = (a, b) => { const m = Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr ${m % 60 ? `${m % 60} min` : ''}`.trim(); };
    return `<h2 class="section-title">Road trips</h2>
      <ul class="feed">${trips.map((t) => { const b = t.best && plateIndex[t.best]; return `<li><b>${esc(t.user_id === me ? 'You' : (names[t.user_id] || 'Someone'))}</b> spotted ${t.spotted} plate${t.spotted === 1 ? '' : 's'} from ${t.states.length} state${t.states.length === 1 ? '' : 's'} in ${dur(t.started_at, t.ended_at)}${b ? `. Best find: ${esc(b.state.name)} ${esc(b.plate.name)}${b.plate.rarity === 'shiny' ? ' &#9733;' : ''}` : ''} <small>${new Date(t.ended_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></li>`; }).join('')}</ul>`;
  }

  // ---------- Crew goal: secret shiny ----------
  const SECRET = { id: 'dc-diplomat', goal: 25 };
  function crewStates() {
    const { plateIndex } = P();
    return new Set(board.spots.map((x) => plateIndex[x.plate_id]).filter(Boolean).map((h) => h.state.id));
  }
  function crewGoalHtml() {
    const hit = P().plateIndex[SECRET.id];
    if (hit) {
      const got = P().has(SECRET.id);
      return `<details class="goal-slim"><summary><b>Crew goal reached</b><small>${got ? 'You found the secret shiny' : 'Secret shiny unlocked'}</small></summary><div class="card goal-card won">${hint('goal')}
        <a class="goal-plate" href="#/state/${esc(hit.state.id)}">${P().plateArt(hit.plate, hit.state, { mask: !got })}</a>
        <p>${got ? 'You found the secret shiny. Diplomatic immunity not included.' : `Secret shiny unlocked: the <b>${esc(hit.plate.name)}</b> plate. It&rsquo;s under ${esc(hit.state.name)}. ${esc(hit.plate.spot)}`}</p>
      </div></details>`;
    }
    const n = Math.min(SECRET.goal, crewStates().size);
    return `<details class="goal-slim"><summary><b>Crew goal: secret shiny</b><small>${n} / ${SECRET.goal} states</small></summary><div class="card goal-card">${hint('goal')}
      <div class="goal-row"><div class="secret-plate" aria-hidden="true"><b>?</b></div>
        <p>Spot plates from <b>${SECRET.goal} different states</b> between you and your crew to reveal a <b>secret shiny</b> for everyone.</p></div>
      <div class="cg-bar"><i style="width:${Math.round((n / SECRET.goal) * 100)}%"></i><span>${n} / ${SECRET.goal} states</span></div>
    </div></details>`;
  }

  // ---------- Name safety ----------
  function reportBtn(kind, id, label = 'Report name') {
    if (!id || id === founderId) return '';
    return reported.has(`${kind}:${id}`) ? '<span class="reported">Reported</span>' : `<button class="linkish report" data-report="${kind}|${esc(id)}">${label}</button>`;
  }
  // Founder only: names people reported, with a one-tap reset.
  function reportsHtml() {
    if (!reports.length) return '';
    return `<div class="card reports-card">
      <h2 class="club-h">Name reports</h2>
      <p class="lvl-hint" style="margin-top:0">Only you see this. Reset swaps the name for a placeholder and asks them to pick a new one. Dismiss keeps it.</p>
      <ul class="suggest">${reports.map((r) => `
        <li><span class="who"><b>${esc(r.name)}</b><small>${r.kind === 'club' ? 'Club' : 'Player'} &middot; reported ${r.count} time${r.count === 1 ? '' : 's'}</small></span>
          <span class="req-btns"><button class="btn primary" data-resolve="${r.kind}|${esc(r.id)}|1">Reset name</button><button class="btn quiet" data-resolve="${r.kind}|${esc(r.id)}|0">Dismiss</button></span></li>`).join('')}</ul>
    </div>`;
  }

  // Everything for adding friends: my code and QR, and a box for theirs.
  // On Crew this opens from the "Add friends" button; with no friends yet it sits right on the page.
  function friendCodeHtml() {
    const fc = profile.friend_code ? `${profile.friend_code.slice(0, 3)}-${profile.friend_code.slice(3)}` : '';
    return `<div class="fc-row">
        <span class="who"><small>Your friend code</small><b class="fc">${esc(fc)}</b></span>
        <span class="ir-btns"><button class="btn primary" data-crew="share">Invite</button></span></div>
      <details class="fc-qr"><summary>Show my QR code</summary><div class="qr-code">${qrSvg()}</div></details>
      <form data-crew-form="friend" class="add-friend">
        <label for="crew-friend">Add a friend by their code</label>
        <div class="inline"><input id="crew-friend" type="text" autocomplete="off" autocapitalize="characters" maxlength="8" required placeholder="ABC-123"><button class="btn primary" type="submit"${busy ? ' disabled' : ''}>Add</button></div>
      </form>`;
  }
  // Friends of friends, with this week's points so competitive players can find each other.
  // On the Crew page, and inside "Add friends" (where the report links are left out to keep it short).
  function peopleHtml(inSheet) {
    if (!suggestions.length) return '';
    const founderName = (board.profiles.find((p) => p.id === board.founder) || {}).name || 'the founder';
    const row = (x) => {
      const pts = x.week_pts;
      const why = x.wants_me ? 'Asked to join your crew' : (x.mutual ? `${x.mutual} mutual friend${x.mutual === 1 ? '' : 's'}` : `Also in ${esc(founderName)}&rsquo;s crew`);
      return `
        <li><span class="row-av">${window.Avatar.render(x.avatar, { size: 40, title: x.name })}</span>
          <span class="who"><b>${esc(x.name)}</b>${pts ? `<span class="wk-pts">${pts} pt${pts === 1 ? '' : 's'} this week</span>` : ''}<small>${why}${inSheet ? '' : ` &middot; ${reportBtn('user', x.id)}`}</small></span>
          ${x.requested ? '<span class="req-sent">Asked</span>' : `<button class="btn${x.wants_me ? ' primary' : ''}" data-suggest="${esc(x.id)}">${x.wants_me ? 'Accept' : 'Ask'}</button>`}</li>`;
    };
    return `
      <h2 class="section-title">People you might know</h2>
      <ul class="suggest">${suggestions.map(row).join('')}</ul>
      <p class="lvl-hint" style="margin-top:6px">Tapping Ask sends a request. You&rsquo;re only added if they say yes.</p>`;
  }
  function openFriends() {
    P().openSheet(`<h2>Add friends</h2><div class="friend-sheet crew-card">${friendCodeHtml()}</div>${peopleHtml(true)}`, (el) => {
      wire(el);
      // The result shows on the Crew page, so get the sheet out of the way once it's sent.
      el.querySelector('form').addEventListener('submit', () => P().closeSheet());
    });
  }

  function boardHtml() {
    const { plateIndex } = P();
    const names = Object.fromEntries(board.profiles.map((p) => [p.id, p.name]));
    const rows = board.profiles.map((p) => {
      const mine = board.spots.filter((s) => s.user_id === p.id && plateIndex[s.plate_id]);
      return {
        id: p.id, name: p.name, avatar: p.avatar, plates: mine.length, levels: p.levels || {}, showcase: p.id === session.user.id && window.Showcase ? window.Showcase.effective() : (p.season || {}).case,
        shinies: mine.filter((s) => plateIndex[s.plate_id].plate.rarity === 'shiny').length,
        states: new Set(mine.map((s) => plateIndex[s.plate_id].state.id)).size,
      };
    });
    const race = window.Race ? window.Race.view(board.profiles, session.user.id) : { active: false, card: '', rows: {}, week: '', champ: '' };
    if (race.active) {
      for (const r of rows) Object.assign(r, { season: race.rows[r.id] || { pts: 0, plates: 0, live: 0, wins: '' } });
      rows.sort((a, b) => b.season.pts - a.season.pts || b.season.live - a.season.live || b.season.shinies - a.season.shinies || b.plates - a.plates || a.name.localeCompare(b.name));
    } else rows.sort((a, b) => b.plates - a.plates || b.shinies - a.shinies || a.name.localeCompare(b.name));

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

    const friendsCount = rows.length - 1;
    return `
      ${friendsCount ? '' : `<div class="card crew-card friend-card">${friendCodeHtml()}</div>`}
      ${requests.length ? `
      <h2 class="section-title">Crew requests</h2>
      <ul class="suggest">${requests.map((x) => `
        <li><span class="row-av">${window.Avatar.render(x.avatar, { size: 40, title: x.name })}</span>
          <span class="who"><b>${esc(x.name)}</b><small>wants to join your crew</small></span>
          <span class="req-btns"><button class="btn primary" data-answer="${esc(x.id)}" data-yes="1">Accept</button><button class="btn quiet" data-answer="${esc(x.id)}">Not now</button></span></li>`).join('')}</ul>` : ''}
      ${friendsCount ? '' : '<p class="empty" style="margin-top:14px">Your crew is just you so far. Share your code and add your friends&rsquo; codes to see each other here.</p>'}
      ${race.champ}
      ${race.card}
      ${race.active ? `<div class="lb-tabs" role="tablist" aria-label="Leaderboard">
        <button type="button" role="tab" data-lb="week" aria-selected="${lbTab === 'week'}" class="${lbTab === 'week' ? 'on' : ''}">This week</button>
        <button type="button" role="tab" data-lb="season" aria-selected="${lbTab === 'season'}" class="${lbTab === 'season' ? 'on' : ''}">Season</button>
      </div>
      <div class="lb-pane" data-lb-pane="week"${lbTab === 'week' ? '' : ' hidden'}>${race.week}</div>
      <div class="lb-pane" data-lb-pane="season"${lbTab === 'season' ? '' : ' hidden'}>
      <p class="lvl-hint" style="margin:0 0 10px">Season points are paid out when each week ends: 5 for 1st, 3 for 2nd, 1 for 3rd.</p>` : '<h2 class="section-title">Leaderboard</h2>'}
      <ol class="board">
        ${rows.map((r, i) => `
          <li class="board-row${r.id === me ? ' me' : ''}">
            <span class="shield${i === 0 ? ' done' : ''}">${i + 1}</span>
            <span class="row-av">${window.Avatar.render(r.avatar, { size: 44, title: r.name })}</span>
            <span class="who"><b>${esc(r.name)}${r.id === me ? ' (you)' : ''}</b><small>${r.id === board.founder && r.id !== me ? 'Your first friend &middot; ' : ''}${r.season ? `${r.season.plates} plate${r.season.plates === 1 ? '' : 's'} this season` : `${r.states} state${r.states === 1 ? '' : 's'}`}${r.id !== me && r.id !== board.founder ? ` &middot; ${reportBtn('user', r.id)}` : ''}</small>${friendClubs[r.id] ? `<button type="button" class="club-chip" data-club-view="${esc(String(friendClubs[r.id].club_id))}" aria-label="See the club ${esc(friendClubs[r.id].club_name)}"><i aria-hidden="true">&#9873;</i>${esc(friendClubs[r.id].club_name)}<span aria-hidden="true">&rsaquo;</span></button>` : ''}${r.season ? r.season.wins : ''}${window.Showcase ? window.Showcase.rowHtml(r.showcase) : frames(r.levels)}</span>
            ${r.season ? `<span class="nums"><b>${r.season.pts}</b>${r.season.pts === 1 ? 'pt' : 'pts'}</span>` : `<span class="nums"><b>${r.plates}</b> plate${r.plates === 1 ? '' : 's'}${r.shinies ? `<em>${r.shinies} &#9733;</em>` : ''}</span>`}
            ${r.id !== me ? `<button class="rm" data-remove="${esc(r.id)}" aria-label="Remove ${esc(r.name)} from your crew">${confirmRemove === r.id ? (r.id === board.founder ? 'Remove for good? Tap again' : 'Tap again to remove') : '&times;'}</button>` : ''}
          </li>`).join('')}
      </ol>
      ${race.active ? '</div>' : ''}
      ${crewGoalHtml()}
      ${rivalHtml(rows, me)}
      ${peopleHtml()}
      ${bingoBoardHtml(rows, me)}
      ${tripsHtml(names, me)}
      <h2 class="section-title">Shiny first finds</h2>
      ${firsts.length ? `<ul class="feed">${firsts.map((f) => `<li><span class="rarity shiny">&#9733;</span> <b>${esc(f.who)}</b> found ${esc(f.state.name)}&rsquo;s ${esc(f.plate.name)} first <small>${day(f.when)}</small></li>`).join('')}</ul>`
        : '<p class="empty">Nobody has found a shiny yet. Be the first.</p>'}
${feedHtml(names, me)}
      <div class="actions" style="display:flex;gap:10px;margin-top:22px">
        <button class="btn" data-crew="refresh">Refresh</button>
      </div>
      ${showQr ? qrHtml() : ''}`;
  }

  // ---------- Profile tab ----------
  // Everything only you see: your license, your closet, your club, and your account.
  function closetHtml() {
    const A = window.Avatar;
    const open = new Set(A.unlocked(myStats()));
    const special = [];
    for (const [slot, list] of Object.entries(A.OPTIONS)) {
      for (const [v, label, need] of list) {
        if (!need) continue;
        if (need === 'award' && !myAwards.has(`${slot}:${v}`)) continue;
        special.push({ slot, v, label, need, got: need === 'award' || open.has(need) });
      }
    }
    const got = special.filter((g) => g.got);
    const next = special.find((g) => !g.got && A.UNLOCKS[g.need]);
    const look = A.clean(profile.avatar);
    return `<div class="card closet-card">
      <div class="club-top"><h2 class="club-h">Your closet</h2><span class="club-code">${got.length} of ${special.length} earned</span></div>
      ${got.length ? `<ul class="closet">${got.map((g) => `<li class="${look[g.slot] === g.v ? 'on' : ''}">${A.render(Object.assign({}, look, { [g.slot]: g.v }), { size: 56, title: g.label })}<span>${esc(g.label)}</span></li>`).join('')}</ul>`
        : '<p class="lvl-hint" style="margin-top:0">Nothing special in here yet. Spot plates to earn gear.</p>'}
      ${next ? `<p class="lvl-hint closet-next">Next up: <b>${esc(next.label)}</b>. ${esc(A.UNLOCKS[next.need].label)}.</p>` : ''}
      <button class="btn primary closet-go" data-crew="edit">Change my look</button>
    </div>`;
  }

  function meHtml() {
    const { plateIndex } = P();
    const me = session.user.id;
    const mine = board.spots.filter((s) => s.user_id === me && plateIndex[s.plate_id]);
    const row = { plates: mine.length, shinies: mine.filter((s) => plateIndex[s.plate_id].plate.rarity === 'shiny').length };
    const fc = profile.friend_code ? `${profile.friend_code.slice(0, 3)}-${profile.friend_code.slice(3)}` : '';
    const founder = me === board.founder;
    const inbox = founder ? reportsHtml() + suggestionsHtml() : '';
    return `
      <div class="card crew-card">${licenseHtml(row, fc)}</div>
      ${window.Showcase ? window.Showcase.cardHtml(profile.name) : ''}
      ${frames(profile.levels) ? `<h2 class="section-title">State levels</h2><div class="me-frames">${frames(profile.levels)}</div>` : ''}
      ${closetHtml()}
      ${clubHtml(me)}
      ${standingsHtml()}
      ${inbox ? `<h2 class="section-title">Only you see these</h2>${inbox}` : ''}
      <h2 class="section-title">Account</h2>
      <a class="card me-link" href="#/info"><b>Honor code &amp; app help</b><small>How rarity works, refresh the app, replay the intro</small><span aria-hidden="true">&rsaquo;</span></a>
      <div class="actions" style="display:flex;gap:10px;margin-top:14px">
        <button class="btn quiet" data-crew="signout">Sign out</button>
      </div>
      ${founder ? '' : `<button class="delete-acct" data-crew="delete">${confirmDelete ? 'This deletes your account, plates and friends from the crew for good. Tap again to confirm.' : 'Delete my account'}</button>`}
      ${showQr ? qrHtml() : ''}`;
  }

  function licenseHtml(row, fc, preview) {
    const a = preview || profile.avatar;
    const plates = row ? row.plates : Object.keys(P().save.collected).length;
    const shinies = row ? row.shinies : 0;
    return `
      <div class="license">
        <div class="lic-strip"><span>Platedex</span><span>Spotter&rsquo;s license</span></div>
        <div class="lic-body">
          <div class="lic-photo">${window.Avatar.render(a, { size: 96, title: profile.name })}</div>
          <div class="lic-info">
            <b class="lic-name">${esc(profile.name)}</b>
            ${fc ? `<span class="lic-field"><small>Friend code</small><b class="fc">${esc(fc)}</b></span>` : ''}
            <span class="lic-field"><small>Plates spotted</small><b>${plates}${shinies ? ` &middot; ${shinies} &#9733;` : ''}</b></span>
          </div>
        </div>
        ${preview ? '' : `<div class="lic-actions"><button class="btn" data-crew="share">Invite</button><button class="btn" data-crew="qr">QR code</button><button class="btn quiet" data-crew="edit">Edit look</button></div>`}
      </div>`;
  }

  const AV_TABS = [['head', 'Face'], ['hair', 'Hair'], ['glasses', 'Glasses'], ['facial', 'Facial hair'], ['shirt', 'Shirt'], ['hat', 'Hat']];

  function builderHtml() {
    const A = window.Avatar;
    const open = new Set(A.unlocked(myStats()));
    const fc = profile.friend_code ? `${profile.friend_code.slice(0, 3)}-${profile.friend_code.slice(3)}` : '';
    const swatches = (key, colors) => `<div class="swatches">${Object.entries(colors).map(([k, c]) => {
      const on = String(draft[key]) === String(k);
      return `<button class="sw${on ? ' on' : ''}" style="background:${c}" data-av="${key}:${k}" aria-pressed="${on}" aria-label="${key === 'skin' ? `Skin tone ${Number(k) + 1}` : k}"></button>`;
    }).join('')}</div>`;
    let extra = '';
    if (avTab === 'head') extra = `<h3 class="av-sub">Skin tone</h3>${swatches('skin', Object.fromEntries(A.SKIN.map((c, i) => [i, c])))}`;
    if (avTab === 'hair' || avTab === 'facial') extra = `<h3 class="av-sub">Hair color</h3>${swatches('hairColor', A.HAIR_COLORS)}`;
    if (avTab === 'shirt') extra = `<h3 class="av-sub">Shirt color</h3>${swatches('shirtColor', A.SHIRT_COLORS)}`;
    // Award-only gear (the crown, contest prizes) is invisible unless it was given to you
    const opts = A.OPTIONS[avTab].filter((o) => o[2] !== 'award' || myAwards.has(`${avTab}:${o[0]}`)).map(([v, label, need]) => {
      const locked = need && need !== 'award' && !open.has(need);
      const on = draft[avTab] === v;
      return `<button class="av-opt${on ? ' on' : ''}${locked ? ' locked' : ''}" data-av="${avTab}:${v}"${locked ? ' disabled' : ''} aria-pressed="${on}">
        ${A.render(Object.assign({}, draft, { [avTab]: v }), { size: 64, title: label })}
        <span>${esc(label)}</span>${locked ? `<small>&#128274; ${esc(A.UNLOCKS[need].label)}</small>` : need ? `<small class="earned">&#9733; ${need === 'award' ? 'Awarded' : 'Earned'}</small>` : ''}
      </button>`;
    }).join('');
    return `
      ${profile.avatar ? '' : '<p class="crew-lede" style="margin:0 0 12px">Every spotter needs a license photo. Make it look like you, or not. Honor system.</p>'}
      ${licenseHtml(null, fc, draft)}
      <div class="av-tabs" role="tablist">${AV_TABS.map(([k, l]) => `<button role="tab" aria-selected="${avTab === k}" class="${avTab === k ? 'on' : ''}" data-avtab="${k}">${l}</button>`).join('')}</div>
      ${extra}
      <div class="av-opts">${opts}</div>
      <p class="av-hint">Locked gear unlocks as you spot more plates.</p>
      <div class="actions" style="display:flex;gap:10px;margin-top:16px">
        <button class="btn quiet" data-crew="shuffle">Shuffle</button>
        ${profile.avatar ? '<button class="btn quiet" data-crew="cancel-av">Cancel</button>' : ''}
        <button class="btn primary" data-crew="save-av" style="flex:1"${busy ? ' disabled' : ''}>${busy ? 'Saving&hellip;' : 'Save my license'}</button>
      </div>`;
  }

  function qrSvg() {
    let svg = '';
    try {
      const q = window.qrcode(0, 'M'); q.addData(inviteUrl()); q.make();
      svg = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    } catch (_) { svg = '<p>Couldn’t draw the code.</p>'; }
    return svg;
  }
  function qrHtml() {
    return `<div class="qr-sheet" role="dialog" aria-label="Your invite QR code">
      <div class="qr-card">
        <div class="lic-strip"><span>Platedex</span><span>Join my crew</span></div>
        <div class="qr-code">${qrSvg()}</div>
        <p>Have a friend point their phone camera at this. It opens Platedex and adds you as friends once they sign in.</p>
        <button class="btn primary" data-crew="qr-close">Done</button>
      </div></div>`;
  }

  function signInHtml() {
    if (!pendingEmail) {
      return `
        <div class="card crew-card">
          <p class="crew-lede">${localStorage.getItem(PENDING_ADD) ? 'You were invited to a crew! Sign in and you&rsquo;ll be friends right away.' : 'Sign in to share your dex with the crew and get on the leaderboard.'} We&rsquo;ll email you a sign-in code.</p>
          <form data-crew-form="email">
            <label for="crew-email">Email</label>
            <input id="crew-email" type="email" autocomplete="email" inputmode="email" required placeholder="you@example.com" value="${esc(localStorage.getItem('platedex.lastEmail') || '')}">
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
    const reset = profile && profile.must_rename;
    return `
      <div class="card crew-card">
        <p class="crew-lede">${reset ? 'Your name was reset by King Bres. Pick a new one and you&rsquo;re back in.' : 'What should the crew call you?'}</p>
        <form data-crew-form="name">
          <label for="crew-name">Name</label>
          <input id="crew-name" type="text" maxlength="24" required placeholder="Road Trip Rick" autocomplete="nickname">
          <button class="btn primary" type="submit"${busy ? ' disabled' : ''}>${reset ? 'Save my name' : 'Join the crew'}</button>
        </form>
      </div>`;
  }

  async function render(app) {
    if (session && profile && profile.avatar && !editing && localStorage.getItem(PENDING_ADD)) await addPendingFriend();
    if (session && profile && profile.avatar && !editing && localStorage.getItem(PENDING_CLUB)) {
      const code = localStorage.getItem(PENDING_CLUB); localStorage.removeItem(PENDING_CLUB);
      const { data, error } = await sb.rpc('join_club', { club_code: code });
      message = error ? (/leave/.test(error.message) ? 'You’re already in a club. Leave it first to join that one.' : 'That club invite didn’t work.') : `You joined ${data}!`;
      board = null;
    }
    const view = viewOf();
    const head = view === 'me' ? `
      <div class="topbar"><span class="eyebrow">Just for you</span><span class="brand">Platedex</span></div>
      <div class="hero"><h1>Your <span>profile</span></h1></div>` : `
      <div class="topbar"><span class="eyebrow">Your friends</span><span class="brand">Platedex</span></div>
      <div class="hero crew-hero"><h1>The <span>crew</span></h1>${board && board.profiles.length > 1 && !editing ? '<button class="btn" type="button" data-crew="friends">+ Add friends</button>' : ''}</div>
      ${message ? `<p class="crew-msg" role="alert">${esc(message)}</p>` : ''}`;
    if (!enabled) {
      app.innerHTML = `${head}<div class="card"><p class="crew-lede" style="margin:0">Crew features are almost ready. Soon you&rsquo;ll see your friends&rsquo; dex, a leaderboard and who found each shiny first.</p></div>`;
      return;
    }
    if (!session) { app.innerHTML = head + signInHtml(); wire(app); return; }
    if (!profile || profile.must_rename) { app.innerHTML = head + nameHtml(); wire(app); return; }
    if (editing || !profile.avatar) {
      if (!draft) draft = window.Avatar.clean(profile.avatar || window.Avatar.random());
      app.innerHTML = head + builderHtml(); wire(app); return;
    }
    if (!board) {
      app.innerHTML = `${head}<p class="empty">Loading the crew&hellip;</p>`;
      try { await fetchBoard(); } catch (_) { message = 'Couldn’t reach the crew. Check your signal.'; }
      if (viewOf() !== view) return;
    } else if (Date.now() - (board.at || 0) > 90 * 1000 && !boardLoading) {
      // Show what we have now, then quietly swap in the latest (friends' new spots, reactions).
      fetchBoard().then(() => {
        if (viewOf() !== view || editing) return;
        const a = document.activeElement;
        if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
        const y = window.scrollY; rerender().then(() => window.scrollTo(0, y));
      }, () => {});
    }
    app.innerHTML = head + (board ? (view === 'me' ? meHtml() : boardHtml()) : '');
    wire(app);
    newsDot();
    if (scrollTarget) { const t = document.querySelector(scrollTarget); scrollTarget = ''; if (t) setTimeout(() => t.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }
  }
  // The Crew tab and the Profile tab share this file: friends on one, just-you stuff on the other.
  function viewOf() { return location.hash === '#/me' ? 'me' : location.hash === '#/crew' ? 'crew' : ''; }
  let scrollTarget = '';

  function wire(app) {
    // Always redraw the page itself: these buttons can also sit in a sheet (Add friends).
    const rerender = () => { if (viewOf()) render(P().app); };
    // Leaderboard tabs: This week (live) and Season (paid out each Sunday). Just shows and hides.
    app.querySelectorAll('[data-lb]').forEach((b) => {
      b.onclick = () => {
        lbTab = b.dataset.lb;
        app.querySelectorAll('[data-lb]').forEach((x) => { const on = x.dataset.lb === lbTab; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); });
        app.querySelectorAll('[data-lb-pane]').forEach((x) => { x.hidden = x.dataset.lbPane !== lbTab; });
      };
    });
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
          else if (kind === 'club-rename') {
            const { error } = await sb.rpc('rename_club', { new_name: val });
            if (error) throw Object.assign(new Error(/not allowed/.test(error.message) ? 'That club name isn’t allowed. Pick another one.' : /duplicate|unique/.test(error.message) ? 'Another club already has that name.' : 'Couldn’t rename the club. Try again.'), { club: true });
            renamingClub = false; message = `Your club is now called ${val}.`;
          }
          else if (kind === 'club-join' || kind === 'club-new') {
            const { data, error } = kind === 'club-join' ? await sb.rpc('join_club', { club_code: val }) : await sb.rpc('create_club', { club_name: val });
            if (error) throw Object.assign(new Error(/no club/.test(error.message) ? 'No club with that code.' : /full/.test(error.message) ? 'That club is full.' : /leave/.test(error.message) ? 'Leave your club first.' : /not allowed/.test(error.message) ? 'That club name isn’t allowed. Pick another one.' : 'Couldn’t do that. Try again.'), { club: true });
            message = kind === 'club-join' ? `You joined ${data}!` : `Club started! Your club code is ${data}. Tap “Invite to club” to bring people in.`;
          }
        } catch (err) {
          message = (kind === 'friend' || (err && err.club)) ? err.message : kind === 'code' ? 'That code didn’t work. Check it and try again.'
            : kind === 'name' ? (err && err.stale ? err.message : err && err.code === '23505' ? 'Someone already goes by that name. Try another.' : err && /not allowed/.test(err.message || '') ? 'That name isn’t allowed. Pick another one.' : `Couldn’t save that name${err && err.message ? ` (${err.message})` : ''}. Try another.`)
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
        if (a === 'friends') { openFriends(); return; }
        if (a === 'feed-more') { feedAll = true; const y = window.scrollY; await render(app); window.scrollTo(0, y); return; }
        if (a === 'refresh') { board = null; message = ''; }
        if (a === 'restart') { pendingEmail = ''; message = ''; }
        if (a === 'signout') { await signOut(); }
        if (a === 'share') { await shareCode(); P().closeSheet(); }
        if (a === 'qr') { showQr = true; }
        if (a === 'club-invite' && club) {
          const url = `${location.origin}${location.pathname}?club=${club.code}`;
          const text = `Join my Platedex club "${club.name}"! We team up on a weekly license plate goal. ${url}`;
          try { if (navigator.share) await navigator.share({ title: 'Platedex club', text }); else { await navigator.clipboard.writeText(text); message = 'Club invite copied. Paste it to your friends.'; } } catch (_) { /* closed */ }
        }
        if (a === 'rival-on' || a === 'rival-off') {
          let st; try { st = JSON.parse(localStorage.getItem(RIVAL_KEY)) || {}; } catch (_) { st = {}; }
          st.on = a === 'rival-on';
          localStorage.setItem(RIVAL_KEY, JSON.stringify(st));
        }
        if (a === 'club-leave') {
          if (!confirmLeave) confirmLeave = true;
          else { confirmLeave = false; const { error } = await sb.rpc('leave_club'); message = error ? 'Couldn’t leave the club. Try again.' : 'You left the club. Any gear you earned is yours to keep.'; board = null; club = null; }
        }
        if (a === 'qr-close') { showQr = false; }
        if (a === 'club-rename') { renamingClub = true; }
        if (a === 'delete') {
          if (!confirmDelete) { confirmDelete = true; }
          else {
            confirmDelete = false;
            try { await deleteAccount(); } catch (err) { message = `Couldn’t delete the account${err && err.message ? ` (${err.message})` : ''}.`; }
          }
        }
        if (a === 'edit') { editing = true; draft = window.Avatar.clean(profile.avatar); window.scrollTo(0, 0); }
        if (a === 'cancel-av') { editing = false; draft = null; }
        if (a === 'shuffle') {
          const open = new Set(window.Avatar.unlocked(myStats()));
          const r = window.Avatar.random();
          for (const k of ['hat', 'glasses', 'shirt']) if (Math.random() < 0.5) {
            const earned = window.Avatar.OPTIONS[k].filter((o) => o[2] && open.has(o[2]));
            if (earned.length) r[k] = earned[Math.floor(Math.random() * earned.length)][0];
          }
          draft = r;
        }
        if (a === 'save-av') {
          busy = true; rerender();
          try { await saveAvatar(); message = ''; } catch (err) { message = `Couldn’t save your look${err && err.message ? ` (${err.message})` : ''}. Try again.`; }
          busy = false;
        }
        rerender();
      };
    });
    app.querySelectorAll('[data-av]').forEach((b) => {
      b.onclick = () => {
        const [k, v] = b.dataset.av.split(':');
        draft[k] = k === 'skin' ? Number(v) : v;
        const y = window.scrollY; rerender(); window.scrollTo(0, y);
      };
    });
    app.querySelectorAll('[data-avtab]').forEach((b) => {
      b.onclick = () => { avTab = b.dataset.avtab; const y = window.scrollY; rerender(); window.scrollTo(0, y); };
    });
    app.querySelectorAll('[data-suggest]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        const { data, error } = await sb.rpc('request_friend', { other: b.dataset.suggest });
        const [kind, who] = String(data || '').split(/:(.*)/s);
        message = error ? 'Couldn’t send that. Try their friend code instead.' : (kind === 'friends' ? `${who} is in your crew now.` : `Asked ${who}. They’ll be added if they say yes.`);
        // In the Add friends sheet, stay put so you can ask someone else too.
        if (b.closest('.sheet')) {
          P().toastMsg(message); message = '';
          if (error) { b.disabled = false; return; }
          b.outerHTML = `<span class="req-sent">${kind === 'friends' ? 'Added' : 'Asked'}</span>`;
        }
        board = null; rerender();
      };
    });
    app.querySelectorAll('[data-rx-open]').forEach((b) => {
      b.onclick = () => { reactOpen = b.dataset.rxOpen; const y = window.scrollY; rerender(); window.scrollTo(0, y); };
    });
    app.querySelectorAll('[data-react]').forEach((b) => {
      b.onclick = async () => {
        const [spotUser, plateId, kind] = b.dataset.react.split('|');
        const me = session.user.id;
        const cur = reactions.find((r) => r.spot_user === spotUser && r.plate_id === plateId && r.from_id === me);
        // Tap your reaction again to take it back.
        reactions = reactions.filter((r) => r !== cur);
        if (!cur || cur.kind !== kind) reactions.unshift({ spot_user: spotUser, plate_id: plateId, from_id: me, kind, created_at: new Date().toISOString() });
        const y = window.scrollY; rerender(); window.scrollTo(0, y);
        try {
          const { error } = (cur && cur.kind === kind)
            ? await sb.from('reactions').delete().eq('spot_user', spotUser).eq('plate_id', plateId).eq('from_id', me)
            : await sb.from('reactions').upsert({ spot_user: spotUser, plate_id: plateId, from_id: me, kind }, { onConflict: 'spot_user,plate_id,from_id' });
          if (error) throw error;
        } catch (_) { message = 'Couldn’t send that reaction. Try again.'; rerender(); }
      };
    });
    app.querySelectorAll('[data-answer]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        const yes = Boolean(b.dataset.yes);
        const { data, error } = await sb.rpc('answer_request', { other: b.dataset.answer, accept: yes });
        message = error ? 'Couldn’t answer that request. Try again.' : (yes ? `${data} is in your crew now.` : 'Request dismissed.');
        board = null; rerender();
      };
    });
    app.querySelectorAll('[data-report]').forEach((b) => {
      b.onclick = async () => {
        const [kind, target] = b.dataset.report.split('|');
        b.disabled = true;
        const { error } = await sb.rpc('report_name', { kind, target });
        if (error && !/already/.test(error.message || '')) message = /too many/.test(error.message || '') ? 'That’s a lot of reports today. Try again tomorrow.' : 'Couldn’t send that report. Try again.';
        else { reported.add(`${kind}:${target}`); message = 'Thanks. King Bres will take a look.'; }
        const y = window.scrollY; rerender(); window.scrollTo(0, y);
      };
    });
    app.querySelectorAll('[data-resolve]').forEach((b) => {
      b.onclick = async () => {
        const [kind, target, reset] = b.dataset.resolve.split('|');
        b.disabled = true;
        const { data, error } = await sb.rpc('founder_resolve', { kind, target, reset: reset === '1' });
        message = error ? 'Couldn’t do that. Try again.' : reset === '1' ? `Name reset${data ? ` to ${data}` : ''}. They’ll be asked to pick a new one.` : 'Report dismissed.';
        board = null; rerender();
      };
    });
    app.querySelectorAll('[data-votes]').forEach((b) => {
      b.onclick = () => { localStorage.setItem('platedex.sugVotes', String(Math.max(1, Math.min(9, needVotes() + Number(b.dataset.votes))))); rerender(); };
    });
    app.querySelectorAll('[data-sug]').forEach((b) => {
      b.onclick = async () => {
        const [ids, status] = b.dataset.sug.split('|');
        b.disabled = true;
        for (const id of ids.split(',')) await sb.rpc('founder_set_suggestion', { sid: Number(id), new_status: status });
        message = status === 'approved' ? 'Approved. It gets drawn at the next check and the finder gets the credit.' : status === 'exists' ? 'Marked as already in the game.' : 'Dismissed.';
        board = null; rerender();
      };
    });
    app.querySelectorAll('[data-club-view]').forEach((b) => {
      b.onclick = () => showClub(b.dataset.clubView);
    });
    app.querySelectorAll('[data-remove]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.remove;
        if (confirmRemove !== id) { armRemove(id); return; }
        cancelRemove(false);
        try { await removeFriend(id); board = null; message = ''; } catch (_) { message = 'Couldn’t remove that friend. Try again.'; }
        rerender();
      };
    });
  }

  // ---------- Road trip parties ----------
  const party = {
    async start() { const { data, error } = await sb.rpc('start_party'); if (error) throw error; return data; },
    async join(code) {
      const { data, error } = await sb.rpc('join_party', { party_code: code });
      if (error) throw new Error(/no party/.test(error.message) ? 'No trip with that code.' : /ended/.test(error.message) ? 'That trip already ended.' : /full/.test(error.message) ? 'That car is full (8 max).' : 'Couldn’t join. Try again.');
      return data;
    },
    async info(pid) { const { data, error } = await sb.rpc('party_info', { pid }); if (error) throw error; return data; },
    async spot(pid, ev) { if (!session) return; await sb.from('party_spots').insert({ party_id: pid, user_id: session.user.id, plate_id: ev.p, kind: ev.k === 'new' ? 'new' : 'again', at: ev.t }); },
    async unspot(pid, ev) { if (!session) return; await sb.from('party_spots').delete().eq('party_id', pid).eq('user_id', session.user.id).eq('plate_id', ev.p).eq('at', ev.t); },
    async end(pid) { await sb.rpc('end_party', { pid }); },
    async witness(sid) { const { data, error } = await sb.rpc('witness_spot', { sid }); if (error) throw error; return data; },
    get me() { return session ? session.user.id : null; },
  };

  // Put a piece of gear straight on (the gift popup's "Put them on").
  async function wear(part, value) {
    if (!session || !profile || !profile.avatar) return false;
    const prev = draft; draft = Object.assign(window.Avatar.clean(profile.avatar), { [part]: value });
    try { await saveAvatar(); return true; } catch (_) { return false; } finally { draft = prev; }
  }
  window.Crew = { enabled, init, wear, render, party, onCollect, onUncheck, onSighting, onLevels, onTrip, onBingo, onSeason, get requestCount() { return requests.length; }, suggest, finderOf: (id) => finders[id] || null,
    get isFinder() { return Boolean(session && Object.values(finders).some((f) => f.user_id === session.user.id)); }, get backedUpAt() { return session && backupReady ? localStorage.getItem('platedex.backedUpAt') : null; }, get signedIn() { return Boolean(session && profile); }, get avatar() { return (profile && profile.avatar) || null; },
    get isFounder() { return Boolean(session && founderId && founderId === session.user.id); } };
})();
