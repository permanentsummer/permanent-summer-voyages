/* PSV Explorer · secure multi-user hotel & activity quoting */
(() => {
'use strict';
const SB_URL = 'https://sjdrvboqweyxuujumbkc.supabase.co';
const SB_KEY = 'sb_publishable_hFc3X1cHLB9dE-pFEL7zMw_bjQ86I6D';
const MEDIA = 'https://media.permanentsummervoyages.com';
const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'implicit' } });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => (v === null || v === undefined || v === '' || isNaN(+v)) ? null : +v;
const fmtN = v => num(v) === null ? '–' : (+v).toLocaleString('en', { maximumFractionDigits: 1 });
const money = (v, c = 'EUR') => num(v) === null ? '–' : (+v).toLocaleString('en', { style: 'currency', currency: c || 'EUR', maximumFractionDigits: 0 });
const fdate = d => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }) : '–';
const ago = d => { if (!d) return '–'; const s = (Date.now() - new Date(d)) / 1000; if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; return Math.round(s / 86400) + ' d ago'; };
const slugOf = u => { const m = String(u || '').match(/\/venues\/([^/?#]+)/); return m ? m[1] : null; };
const cover = u => { const s = slugOf(u); return s ? `${MEDIA}/venues/${s}/cover-600.webp` : null; };
const photos = u => { const s = slugOf(u); return s ? [`${MEDIA}/venues/${s}/01.webp`, `${MEDIA}/venues/${s}/02.webp`, `${MEDIA}/venues/${s}/03.webp`] : []; };
const bg = u => u ? `background-image:url('${esc(u)}'),linear-gradient(135deg,#1f6f78,#2a9d8f)` : '';
let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); };
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } } };
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const errMsg = e => (e && (e.message || e.error_description)) || 'Something went wrong';

const S = { me: null, view: 'hotels', facets: null, hotels: { q: '', f: {}, page: 0, rows: [], total: 0, busy: false }, acts: { q: '', f: {}, page: 0, rows: [], total: 0, busy: false }, draft: null, offers: [], people: {} };
const STATUS = ['Worked with', 'Partner - rates on file', 'Contacted', 'Prospect'];
const SETTINGS = ['City', 'Beach', 'Remote', 'Village', 'Island', 'Mountain'];
const ACAT = ['Tours', 'Nature and outdoors', 'Food and drink', 'Sports', 'Team building', 'Indoors', 'Art and culture', 'Workshops', 'Impact', 'Wellness'];

/* ---------------- auth ---------------- */
const hashType = (new URLSearchParams(location.hash.slice(1))).get('type');
let mustSetPassword = hashType === 'invite' || hashType === 'recovery';

sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') { mustSetPassword = true; renderSetPassword(); } });

async function boot() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return renderLogin();
  if (mustSetPassword) return renderSetPassword();
  const { data: me, error } = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
  if (error || !me) { await sb.auth.signOut(); return renderLogin('Your account is not set up yet. Contact the admin.'); }
  if (!me.active) { await sb.auth.signOut(); return renderLogin('Your access has been disabled. Contact the admin.'); }
  S.me = me;
  const { data: f } = await sb.rpc('facets'); S.facets = f || {};
  await loadSettings();
  await loadProjects();
  renderShell();
}

function renderLogin(msg) {
  $('#app').innerHTML = `<div class="login"><form id="lf">
    <h1>PSV Explorer</h1><p>Permanent Summer Voyages · partners only</p>
    ${msg ? `<div class="note err">${esc(msg)}</div>` : ''}
    <label>Email</label><input id="le" type="email" autocomplete="username" required>
    <label>Password</label><input id="lp" type="password" autocomplete="current-password" required>
    <button class="btn" type="submit">Sign in</button>
    <button class="link" type="button" id="lfg">Forgot password?</button>
    <div id="lmsg"></div></form></div>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const b = $('#lf .btn'); b.disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: $('#le').value.trim(), password: $('#lp').value });
    b.disabled = false;
    if (error) $('#lmsg').innerHTML = `<div class="note err">${esc(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message)}</div>`;
    else boot();
  };
  $('#lfg').onclick = async () => {
    const email = $('#le').value.trim(); if (!email) { $('#lmsg').innerHTML = '<div class="note err">Type your email first.</div>'; return; }
    await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    $('#lmsg').innerHTML = '<div class="note ok">If this email has access, a reset link is on its way.</div>';
  };
}

function renderSetPassword() {
  $('#app').innerHTML = `<div class="login"><form id="sp">
    <h1>Choose your password</h1><p>At least 10 characters. You'll use it with your email to sign in.</p>
    <label>Your name</label><input id="sn" autocomplete="name">
    <label>New password</label><input id="s1" type="password" minlength="10" autocomplete="new-password" required>
    <label>Repeat password</label><input id="s2" type="password" minlength="10" autocomplete="new-password" required>
    <button class="btn" type="submit">Save and continue</button><div id="smsg"></div></form></div>`;
  $('#sp').onsubmit = async e => {
    e.preventDefault();
    if ($('#s1').value !== $('#s2').value) { $('#smsg').innerHTML = '<div class="note err">Passwords don\'t match.</div>'; return; }
    const { data, error } = await sb.auth.updateUser({ password: $('#s1').value, data: { full_name: $('#sn').value.trim() } });
    if (error) { $('#smsg').innerHTML = `<div class="note err">${esc(error.message)}</div>`; return; }
    if ($('#sn').value.trim()) await sb.rpc('set_my_name', { p_name: $('#sn').value.trim() });
    mustSetPassword = false; history.replaceState(null, '', location.pathname);
    boot();
  };
}

/* ---------------- shell ---------------- */
function watermark() {
  const t = `${S.me.email} · ${new Date().toISOString().slice(0, 10)}`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='200'><text x='10' y='110' transform='rotate(-18 180 100)' font-family='Inter,Arial' font-size='14' fill='%2314303a'>${t.replace(/[<&'"]/g, '')}</text></svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

function renderShell() {
  const admin = S.me.role === 'admin';
  $('#app').innerHTML = `
  <header>
    <button class="hbtn ghost mtog" id="ftog">☰</button>
    <div class="brand">PSV Explorer<small>Permanent Summer Voyages</small></div>
    <nav id="nav">
      <button data-v="today">Today</button><button data-v="pipeline">Pipeline</button><button data-v="hotels">Hotels</button><button data-v="acts">Activities</button>
      ${['admin', 'planner'].includes(S.me.role) ? '<button data-v="planning">Planning</button>' : ''}<button data-v="team">Team</button>${admin ? '<button data-v="admin">Admin</button>' : ''}
    </nav>
    <div class="hright"><span class="who">${esc(S.me.full_name || S.me.email)}</span>
      <button class="hbtn ghost" id="bell" title="Alerts">🔔</button><button class="hbtn ghost" id="nlBtn" title="New lead">+ Lead</button>
      <button class="hbtn" id="obtn" title="Current deal: shortlist, quote, contract"><span id="pjn">Project</span> <b id="oc">0</b></button>
      <button class="hbtn ghost" id="pw" title="My details, signature and password">Me</button><button class="hbtn ghost" id="out" title="Sign out">Sign out</button></div>
  </header>
  <div id="view"></div>
  <div class="scrim" id="scrim"></div>
  <div class="sheet" id="drawer"></div>
  <div class="sheet" id="panel"></div>
  <div class="sheet wide" id="mailer"></div>
  <div class="sheet wide" id="proposal"></div>
  <div class="sheet wide" id="deal"></div>
  <div class="overlay" id="guidePick" hidden></div>
  <div class="wm" style="background-image:${watermark()}"></div>`;
  $$('#nav button').forEach(b => b.onclick = () => go(b.dataset.v));
  $('#obtn').onclick = () => S.pj ? openDeal(S.pj.id) : openPanel();
  $('#bell').onclick = () => go('today');
  $('#nlBtn').onclick = () => openNewLead();
  refreshBell(); setInterval(refreshBell, 60000);
  $('#out').onclick = async () => { await sb.auth.signOut(); location.reload(); };
  $('#pw').onclick = openProfile;
  $('#scrim').onclick = () => closeSheet(topSheet());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#guidePick').hidden) { $('#guidePick').hidden = true; return; } closeSheet(topSheet()); } });
  document.addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });
  document.addEventListener('copy', e => { if (!e.target.closest || !e.target.closest('input,textarea')) { const sel = String(getSelection()); if (sel.length > 300) e.preventDefault(); } });
  updateCount();
  go(location.hash.replace('#', '') || 'today');
}

function go(v) {
  if (!['today', 'pipeline', 'hotels', 'acts', 'offers', 'planning', 'team', 'admin'].includes(v)) v = 'today';
  if (v === 'admin' && S.me.role !== 'admin') v = 'today';
  if (v === 'planning' && !['admin', 'planner'].includes(S.me.role)) v = 'today';
  S.view = v; history.replaceState(null, '', '#' + v);
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  closeSheets();
  ({ today: viewToday, pipeline: viewPipeline, hotels: viewHotels, acts: viewActs, offers: viewOffers, planning: viewPlanning, team: viewTeam, admin: viewAdmin })[v]();
}

let ZTOP = 31;
function openSheet(id) { const el = $('#' + id); if (!$$('.sheet.on').length) ZTOP = 31; $('#scrim').classList.add('on'); el.style.zIndex = ++ZTOP; el.classList.add('on'); }
function topSheet() { return $$('.sheet.on').sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0]; }
function closeSheet(el) { if (!el) return; el.classList.remove('on'); const left = $$('.sheet.on'); if (!left.length) { $('#scrim').classList.remove('on'); return; } const t = topSheet(); if (t && t.id === 'deal' && D && ['panel', 'proposal', 'mailer', 'drawer'].includes(el.id)) openDeal(D.o.id); }
function closeSheets() { $$('.sheet').forEach(s => s.classList.remove('on')); $('#scrim')?.classList.remove('on'); }

/* ---------------- search views ---------------- */
function chips(id, list, cur, labels) {
  return `<div class="chips" id="${id}">${list.map(v => `<span class="chip ${cur === v ? 'on' : ''}" data-v="${esc(v)}">${esc(labels ? labels[v] || v : v)}</span>`).join('')}</div>`;
}

function viewHotels() {
  const H = S.hotels, f = H.f, countries = S.facets.countries || [];
  $('#view').innerHTML = `<div class="wrap">
  <aside id="side">
    <h4>Country</h4><select id="f_c"><option value="">All countries</option>${countries.map(([c, n]) => `<option ${f.country === c ? 'selected' : ''} value="${esc(c)}">${esc(c)} (${n})</option>`).join('')}</select>
    <h4>Relationship</h4>${chips('f_st', STATUS, f.status)}
    <h4>Setting</h4>${chips('f_set', SETTINGS, f.setting)}
    <h4>Price level</h4>${chips('f_pl', ['$', '$$', '$$$'], f.pl)}
    <h4>Minimum size</h4><div class="row2"><input class="num" id="f_rooms" type="number" min="0" placeholder="Rooms ≥" value="${esc(f.rooms || '')}"><input class="num" id="f_mc" type="number" min="0" placeholder="Meeting pax ≥" value="${esc(f.mc || '')}"></div>
    <h4>Our rating</h4>${chips('f_rt', ['3', '4', '4.5'], f.rating, { 3: '3+', 4: '4+', 4.5: '4.5+' })}
    <h4>Has</h4>${chips('f_vp', ['1'], f.venue, { 1: 'Venue page & photos' })}
    <button class="reset" id="reset">Reset filters</button>
  </aside>
  <main>
    <div class="searchbar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#14303a" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="q" placeholder="Search ${fmtN(S.facets.hotels)} hotels: name, city, contact, email, notes…" value="${esc(H.q)}" autocomplete="off"></div>
    <div class="bar"><div class="count" id="count"></div>${S.me.role === 'admin' ? '<button class="btn alt" id="newH" style="margin-left:auto">+ New hotel</button>' : ''}</div>
    <div class="grid" id="grid"></div><button class="more" id="more" hidden>Show more</button>
  </main></div>`;
  const run = () => searchHotels(true);
  $('#q').oninput = debounce(e => { H.q = e.target.value; run(); }, 280);
  $('#q').focus();
  $('#f_c').onchange = e => { setF(H, 'country', e.target.value); run(); };
  bindChips('f_st', v => { setF(H, 'status', v); run(); });
  bindChips('f_set', v => { setF(H, 'setting', v); run(); });
  bindChips('f_pl', v => { setF(H, 'pl', v); run(); });
  bindChips('f_rt', v => { setF(H, 'rating', v); run(); });
  bindChips('f_vp', v => { setF(H, 'venue', v); run(); });
  $('#f_rooms').oninput = debounce(e => { setF(H, 'rooms', e.target.value); run(); }, 400);
  $('#f_mc').oninput = debounce(e => { setF(H, 'mc', e.target.value); run(); }, 400);
  $('#reset').onclick = () => { H.f = {}; H.q = ''; viewHotels(); };
  $('#more').onclick = () => searchHotels(false);
  $('#newH') && ($('#newH').onclick = () => editHotel(null));
  if (H.rows.length) paintHotels(); else run();
}

function setF(X, k, v) { if (v === '' || v === null || v === undefined) delete X.f[k]; else X.f[k] = v; }
function bindChips(id, cb) {
  $$('#' + id + ' .chip').forEach(c => c.onclick = () => {
    const on = c.classList.contains('on'); $$('#' + id + ' .chip').forEach(x => x.classList.remove('on'));
    if (!on) c.classList.add('on'); cb(on ? '' : c.dataset.v);
  });
}

let hSeq = 0;
async function searchHotels(reset) {
  const H = S.hotels; if (reset) { H.page = 0; H.rows = []; } else H.page++;
  const seq = ++hSeq;
  if (reset) $('#grid').innerHTML = Array(8).fill('<div class="skel"></div>').join('');
  const { data, error } = await sb.rpc('search_hotels', { q: H.q, f: H.f, page: H.page });
  if (seq !== hSeq || S.view !== 'hotels') return;
  if (error) { toast(errMsg(error)); $('#grid').innerHTML = `<div class="empty">${esc(errMsg(error))}</div>`; return; }
  H.rows = H.rows.concat(data || []); H.total = data?.[0]?.total || (reset ? 0 : H.total);
  paintHotels();
}

function paintHotels() {
  const H = S.hotels;
  $('#count').innerHTML = `${fmtN(H.total)}<span>hotel${H.total == 1 ? '' : 's'}${H.total > H.rows.length ? ` · showing ${H.rows.length}` : ''}</span>`;
  $('#grid').innerHTML = H.rows.length ? H.rows.map(hCard).join('') : '<div class="empty">No hotel matches. Try fewer words or remove a filter.</div>';
  $('#more').hidden = !(H.rows.length < H.total && H.page < 20);
  $$('#grid [data-open]').forEach(el => el.onclick = () => openHotel(el.dataset.open));
  $$('#grid [data-add]').forEach(el => el.onclick = () => toggleList('hotel', el.dataset.add));
}

function hCard(h) {
  const inOffer = inProj(h.k);
  return `<div class="card"><div class="cover" data-open="${esc(h.k)}" style="${bg(cover(h.venue_url))}">
    <span class="badge">${esc(h.status || 'Prospect')}</span>${h.has_rates ? '<span class="rates">Rates</span>' : ''}</div>
    <div class="body"><div class="name" data-open="${esc(h.k)}">${esc(h.name)}</div>
    <div class="sub">${esc([h.city, h.country].filter(Boolean).join(', '))}</div>
    <div class="meta">${h.rooms ? `<span>${h.rooms} rooms</span>` : ''}${h.meeting_cap ? `<span>${h.meeting_cap} pax meeting</span>` : ''}${h.rating ? `<span>★ ${fmtN(h.rating)}</span>` : ''}${h.price_level && h.price_level !== 'Uncategorised' ? `<span>${esc(h.price_level)}</span>` : ''}${h.setting ? `<span>${esc(h.setting)}</span>` : ''}</div>
    <div class="acts"><button data-open="${esc(h.k)}">Details</button><button class="add ${inOffer ? 'in' : ''}" data-add="${esc(h.k)}">${inOffer ? '✓ In project' : '+ Project'}</button></div></div></div>`;
}

const cache = { h: {}, a: {} };
async function getHotel(k) {
  if (cache.h[k]) return cache.h[k];
  const { data, error } = await sb.rpc('get_hotel', { p_k: k });
  if (error) { toast(errMsg(error)); return null; }
  return (cache.h[k] = data);
}

const LINES = v => String(v || '').split(/\s*\|\s*|\n/).map(s => s.trim()).filter(Boolean);
function contactLine(label, v) { return `<div class="contact"><small style="color:var(--muted);min-width:64px">${esc(label)}</small><span>${esc(v)}</span><button data-copy="${esc(v)}">Copy</button></div>`; }
function rcHTML(rc) {
  if (!rc) return '';
  if (typeof rc === 'string') return `<p>${esc(rc)}</p>`;
  const lab = k => ({ negotiate: 'To negotiate', cancellation: 'Cancellation', payment: 'Payment', meals: 'Meals & F&B', rooms: 'Rooms', rates: 'Rates', meeting: 'Meeting rooms', other: 'Other', conditions: 'Conditions', source: 'Source' }[k] || k.replace(/_/g, ' '));
  const block = v => {
    if (v == null) return '';
    if (typeof v !== 'object') return `<p>${esc(v)}</p>`;
    if (Array.isArray(v)) {
      if (!v.length) return '';
      if (v.every(r => Array.isArray(r))) return `<table>${v.map((r, i) => `<tr>${r.map(c => i === 0 && v.length > 2 && r.length > 2 ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
      if (v.every(r => r && typeof r === 'object')) { const ks = [...new Set(v.flatMap(Object.keys))]; return `<table><tr>${ks.map(k => `<th>${esc(k)}</th>`).join('')}</tr>${v.map(r => `<tr>${ks.map(k => `<td>${esc(typeof r[k] === 'object' ? JSON.stringify(r[k]) : r[k] ?? '')}</td>`).join('')}</tr>`).join('')}</table>`; }
      return `<ul>${v.map(x => `<li>${esc(typeof x === 'object' ? JSON.stringify(x) : x)}</li>`).join('')}</ul>`;
    }
    return Object.entries(v).map(([k, x]) => `<h6>${esc(lab(k))}</h6>${block(x)}`).join('');
  };
  const { negotiate, ...rest } = rc;
  return `<div class="rc">${negotiate ? `<div class="neg">⚑ ${esc(negotiate)}</div>` : ''}${block(rest)}</div>`;
}
function docsHTML(docs) {
  if (!Array.isArray(docs) || !docs.length) return '';
  return docs.map(d => `<div style="margin:4px 0">${d.u ? `<a href="${esc(d.u)}" target="_blank" rel="noopener">${esc(d.n || d.u)}</a>` : esc(d.n || '')} <small style="color:var(--muted)">${esc(d.at || '')}</small></div>`).join('');
}

async function openHotel(k) {
  const d = $('#drawer'); d.innerHTML = '<div class="sbody"><div class="skel"></div></div>'; openSheet('drawer');
  const h = await getHotel(k); if (!h) { closeSheets(); return; }
  const inOffer = inProj(k);
  const cc = String(h.cc || '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
  d.innerHTML = `<div class="shead"><h3>${esc(h.n)}</h3><button class="x" data-x>✕</button></div>
  <div class="hero" style="${bg(cover(h.vp))}"></div>
  <div class="sbody">
    <div class="sub" style="margin-bottom:10px">${esc([h.a, h.c].filter(Boolean).join(', '))} · ${esc(h.st || 'Prospect')}${h.ty ? ' · ' + esc(h.ty) : ''}</div>
    ${h.vt ? `<div class="note">Client-facing name: <b>${esc(h.vt)}</b>. The real hotel name is never shown to clients.</div>` : ''}
    <div class="kv"><div><b>${fmtN(h.rooms)}</b><small>Rooms</small></div><div><b>${fmtN(h.mc)}</b><small>Meeting pax</small></div><div><b>${fmtN(h.mr)}</b><small>Meeting rooms</small></div><div><b>${h.rt ? '★ ' + fmtN(h.rt) : '–'}</b><small>Our rating</small></div>
    <div><b>${h.cost ? money(h.cost) : '–'}</b><small>Ref. cost</small></div><div><b>${fmtN(h.sold)}</b><small>Groups sold</small></div><div><b>${esc(h.pl && h.pl !== 'Uncategorised' ? h.pl : '–')}</b><small>Price level</small></div><div><b style="font-size:13px">${esc(h.set || '–')}</b><small>Setting</small></div></div>
    <div class="btnrow"><button class="btn ${inOffer ? 'alt' : 'sea'}" id="dAdd">${inOffer ? '✓ In ' + esc(S.pj?.name || 'project') : '+ Add to project'}</button><button class="btn" id="dMail">✉ Email this hotel</button>${['admin', 'planner'].includes(S.me.role) ? '<button class="btn alt" id="dEdit">Edit card</button><button class="btn alt" id="dVer">✓ Mark verified</button>' : '<button class="btn alt" id="dSug">Suggest an edit</button>'}</div>
    <div class="sub" style="margin:-4px 0 8px">${h.vfd ? (daysTo(h.vfd) < -180 ? '<span class="warnc">⚠ Info last verified ' + fdate(h.vfd) + ' (over 6 months)</span>' : '✓ Info verified ' + fdate(h.vfd)) : '<span class="warnc">Info not verified yet</span>'}</div>
    <div class="sec"><h5>Contacts</h5>${h.cn ? `<p style="margin-bottom:6px"><b>${esc(h.cn)}</b></p>` : ''}${h.em ? contactLine('Email', h.em) : ''}${cc.map(c => contactLine('Cc', c)).join('')}${h.ph ? contactLine('Phone', h.ph) : ''}${!h.em && !h.ph && !cc.length ? '<p class="sub">No contact on file.</p>' : ''}</div>
    <div class="sec links">${h.web ? `<a href="${esc(h.web)}" target="_blank" rel="noopener">Website ↗</a>` : ''}${h.maps ? `<a href="${esc(h.maps)}" target="_blank" rel="noopener">Map ↗</a>` : ''}${h.vp ? `<a href="${esc(h.vp)}" target="_blank" rel="noopener">Venue page (client) ↗</a>` : ''}</div>
    ${h.kt ? `<div class="sec"><h5>Key terms</h5><p>${esc(h.kt)}</p></div>` : ''}
    ${h.rc ? `<div class="sec"><h5>Rates & conditions</h5>${rcHTML(h.rc)}</div>` : ''}
    ${h.nt ? `<div class="sec"><h5>Notes</h5><p>${LINES(h.nt).map(esc).join('\n')}</p></div>` : ''}
    ${h.docs ? `<div class="sec"><h5>Documents</h5>${docsHTML(h.docs)}</div>` : ''}
    ${h.upd ? `<div class="sec"><h5>Last update</h5><p class="sub">${esc(typeof h.upd === 'object' ? JSON.stringify(h.upd) : h.upd)}</p></div>` : ''}
  </div>`;
  bindDrawer();
  $('#dAdd').onclick = async () => { await toggleList('hotel', k); openHotel(k); };
  $('#dMail').onclick = () => openMailer([k], 'hotel', h.st === 'Prospect' ? 'partner' : 'rfp');
  $('#dEdit') && ($('#dEdit').onclick = () => editHotel(h));
  $('#dSug') && ($('#dSug').onclick = () => suggestEdit(h));
  $('#dVer') && ($('#dVer').onclick = async () => { const data = { ...h, vfd: dIso(new Date()) }; delete data.k; const { error } = await sb.from('hotels').update({ data }).eq('k', h.k); if (error) return toast(errMsg(error)); delete cache.h[h.k]; toast('Marked verified'); openHotel(h.k); });
}
function bindDrawer() {
  $$('#drawer [data-x]').forEach(b => b.onclick = closeSheets);
  $$('#drawer [data-copy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast('Copied'); } catch { toast('Copy failed'); } });
}

/* ---- admin edit ---- */
const HFIELDS = [['n', 'Hotel name (internal)', 'full'], ['vt', 'Client-facing name', 'full'], ['st', 'Relationship', 'sel', STATUS], ['ty', 'Type'], ['a', 'City / area'], ['c', 'Country'], ['set', 'Setting'], ['pl', 'Price level', 'sel', ['', '$', '$$', '$$$', 'Uncategorised']],
  ['rooms', 'Rooms', 'n'], ['mc', 'Meeting pax', 'n'], ['mr', 'Meeting rooms', 'n'], ['rt', 'Our rating', 'n'], ['cost', 'Ref. cost €', 'n'], ['sold', 'Groups sold', 'n'],
  ['cn', 'Contact person', 'full'], ['em', 'Email'], ['ph', 'Phone'], ['cc', 'Cc emails (one per line)', 'area'], ['web', 'Website', 'full'], ['maps', 'Google Maps link', 'full'], ['vp', 'Venue page URL', 'full'], ['kt', 'Key terms', 'area'], ['nt', 'Notes', 'area']];
function editHotel(h) {
  const isNew = !h; h = h || { st: 'Prospect' };
  const d = $('#drawer');
  d.innerHTML = `<div class="shead"><h3>${isNew ? 'New hotel' : 'Edit · ' + esc(h.n)}</h3><button class="x" data-x>✕</button></div><div class="sbody">
  <div class="form">${HFIELDS.map(([k, l, t, opts]) => {
    const v = h[k] ?? ''; const cls = (t === 'full' || t === 'area') ? 'full' : '';
    if (t === 'sel') return `<label class="${cls}">${l}<select data-k="${k}">${opts.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    if (t === 'area') return `<label class="full">${l}<textarea data-k="${k}" rows="3">${esc(v)}</textarea></label>`;
    return `<label class="${cls}">${l}<input data-k="${k}" ${t === 'n' ? 'type="number" step="any"' : ''} value="${esc(v)}"></label>`;
  }).join('')}
  <label class="full">Rates & conditions (JSON, advanced)<textarea id="eRc" rows="6" style="font-family:monospace;font-size:12px">${esc(h.rc ? JSON.stringify(h.rc, null, 1) : '')}</textarea></label></div>
  <div class="btnrow"><button class="btn sea" id="eSave">Save</button>${isNew ? '' : '<button class="btn danger" id="eDel">Archive hotel</button>'}<span id="eMsg"></span></div></div>`;
  bindDrawer();
  $('#eSave').onclick = async () => {
    const data = { ...h }; delete data.k;
    $$('#drawer [data-k]').forEach(el => { const k = el.dataset.k, t = HFIELDS.find(f => f[0] === k)[2]; let v = el.value.trim(); if (t === 'n') v = v === '' ? null : +v; if (v === '' || v === null) delete data[k]; else data[k] = v; });
    const rc = $('#eRc').value.trim();
    if (rc) { try { data.rc = JSON.parse(rc); } catch { $('#eMsg').innerHTML = '<span class="note err">Rates JSON is invalid</span>'; return; } } else delete data.rc;
    if (!data.n) { toast('Name is required'); return; }
    data.upd = new Date().toISOString().slice(0, 10) + ' · ' + (S.me.full_name || S.me.email);
    let r;
    if (isNew) { const k = 'h' + Date.now().toString(36); r = await sb.from('hotels').insert({ k, name: data.n, data }); h.k = k; }
    else r = await sb.from('hotels').update({ data }).eq('k', h.k);
    if (r.error) { toast(errMsg(r.error)); return; }
    delete cache.h[h.k]; toast('Saved'); S.hotels.rows = []; openHotel(h.k); if (S.view === 'hotels') searchHotels(true);
  };
  $('#eDel') && ($('#eDel').onclick = async () => {
    if (!confirm('Archive this hotel? It will disappear from search.')) return;
    const data = { ...h, del: true }; delete data.k;
    const r = await sb.from('hotels').update({ data }).eq('k', h.k);
    if (r.error) return toast(errMsg(r.error)); delete cache.h[h.k]; closeSheets(); toast('Archived'); searchHotels(true);
  });
}

/* ---------------- activities ---------------- */
function viewActs() {
  const A = S.acts, f = A.f, countries = S.facets.act_countries || [];
  $('#view').innerHTML = `<div class="wrap">
  <aside id="side">
    <h4>Country</h4><select id="a_c"><option value="">All countries</option>${countries.map(([c, n]) => `<option ${f.country === c ? 'selected' : ''} value="${esc(c)}">${esc(c)} (${n})</option>`).join('')}</select>
    <h4>Category</h4>${chips('a_cat', ACAT, f.cat)}
    <button class="reset" id="areset">Reset filters</button>
  </aside>
  <main>
    <div class="searchbar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#14303a" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="aq" placeholder="Search ${fmtN(S.facets.activities)} activities: name, city, provider…" value="${esc(A.q)}" autocomplete="off"></div>
    <div class="bar"><div class="count" id="count"></div></div>
    <div class="grid" id="grid"></div><button class="more" id="more" hidden>Show more</button>
  </main></div>`;
  const run = () => searchActs(true);
  $('#aq').oninput = debounce(e => { A.q = e.target.value; run(); }, 280); $('#aq').focus();
  $('#a_c').onchange = e => { setF(A, 'country', e.target.value); run(); };
  bindChips('a_cat', v => { setF(A, 'cat', v); run(); });
  $('#areset').onclick = () => { A.f = {}; A.q = ''; viewActs(); };
  $('#more').onclick = () => searchActs(false);
  if (A.rows.length) paintActs(); else run();
}
let aSeq = 0;
async function searchActs(reset) {
  const A = S.acts; if (reset) { A.page = 0; A.rows = []; } else A.page++;
  const seq = ++aSeq; if (reset) $('#grid').innerHTML = Array(8).fill('<div class="skel"></div>').join('');
  const { data, error } = await sb.rpc('search_activities', { q: A.q, f: A.f, page: A.page });
  if (seq !== aSeq || S.view !== 'acts') return;
  if (error) { toast(errMsg(error)); $('#grid').innerHTML = `<div class="empty">${esc(errMsg(error))}</div>`; return; }
  A.rows = A.rows.concat(data || []); A.total = data?.[0]?.total || (reset ? 0 : A.total); paintActs();
}
function paintActs() {
  const A = S.acts;
  $('#count').innerHTML = `${fmtN(A.total)}<span>activit${A.total == 1 ? 'y' : 'ies'}${A.total > A.rows.length ? ` · showing ${A.rows.length}` : ''}</span>`;
  $('#grid').innerHTML = A.rows.length ? A.rows.map(a => {
    const inOffer = inProj(a.k);
    return `<div class="card"><div class="body"><div class="name" data-open="${esc(a.k)}">${esc(a.name)}</div>
    <div class="sub">${esc([a.city, a.country].filter(Boolean).join(', '))}</div>
    <div class="meta">${(a.category || '').split(',').filter(Boolean).map(c => `<span>${esc(c.trim())}</span>`).join('')}${a.duration ? `<span>${esc(a.duration)}</span>` : ''}${a.capacity ? `<span>${esc(a.capacity)} pax</span>` : ''}</div>
    ${a.price ? `<div class="sub"><b>${esc(a.price)}</b></div>` : ''}${a.venue ? `<div class="sub">at ${esc(a.venue)}</div>` : ''}
    <div class="acts"><button data-open="${esc(a.k)}">Details</button><button class="add ${inOffer ? 'in' : ''}" data-add="${esc(a.k)}">${inOffer ? '✓ In project' : '+ Project'}</button></div></div></div>`;
  }).join('') : '<div class="empty">No activity matches.</div>';
  $('#more').hidden = !(A.rows.length < A.total && A.page < 20);
  $$('#grid [data-open]').forEach(el => el.onclick = () => openAct(el.dataset.open));
  $$('#grid [data-add]').forEach(el => el.onclick = () => toggleList('act', el.dataset.add));
}
async function getAct(k) {
  if (cache.a[k]) return cache.a[k];
  const { data, error } = await sb.rpc('get_activity', { p_k: k });
  if (error) { toast(errMsg(error)); return null; } return (cache.a[k] = data);
}
async function openAct(k) {
  const d = $('#drawer'); d.innerHTML = '<div class="sbody"><div class="skel"></div></div>'; openSheet('drawer');
  const a = await getAct(k); if (!a) { closeSheets(); return; }
  d.innerHTML = `<div class="shead"><h3>${esc(a.n)}</h3><button class="x" data-x>✕</button></div><div class="sbody">
  <div class="sub">${esc([a.loc, a.c].filter(Boolean).join(', '))}${a.cat ? ' · ' + esc(a.cat) : ''}</div>
  <div class="kv" style="margin-top:12px"><div><b style="font-size:13px">${esc(a.price || '–')}</b><small>Price</small></div><div><b style="font-size:13px">${esc(a.dur || '–')}</b><small>Duration</small></div><div><b style="font-size:13px">${esc(a.cap || '–')}</b><small>Capacity</small></div><div><b style="font-size:13px">${esc(a.vw || '–')}</b><small>Near / venue</small></div></div>
  <div class="btnrow"><button class="btn sea" id="dAdd">${inProj(k) ? '✓ In project' : '+ Add to project'}</button><button class="btn" id="dMail">✉ Email this provider</button></div>
  ${a.d ? `<div class="sec"><h5>Description</h5><p>${esc(a.d)}</p></div>` : ''}
  ${a.inc ? `<div class="sec"><h5>Included</h5><p>${esc(a.inc)}</p></div>` : ''}
  <div class="sec"><h5>Provider</h5>${a.co ? `<p><b>${esc(a.co)}</b></p>` : ''}${a.cn ? `<p>${esc(a.cn)}</p>` : ''}${a.em ? contactLine('Email', a.em) : ''}${a.ph ? contactLine('Phone', a.ph) : ''}${a.addr ? contactLine('Address', a.addr) : ''}</div>
  <div class="sec links">${a.web ? `<a href="${esc(a.web)}" target="_blank" rel="noopener">Website ↗</a>` : ''}</div>
  ${a.nt ? `<div class="sec"><h5>Notes</h5><p>${esc(a.nt)}</p></div>` : ''}</div>`;
  bindDrawer();
  $('#dAdd').onclick = async () => { await toggleList('act', k); openAct(k); };
  $('#dMail').onclick = () => openMailer([k], 'act', 'actreq');
}

/* ================= PROJECTS (shortlists per client request) ================= */
const PROP_URL = 'https://permanentsummervoyages.com/proposal/';
const MAXO = 6;
const BLOCKED = /surf.?office|fabor|muchada|clenaghan|straton|giselle\.?alonso|einstein|alvaro\.?perez|markovic|ricardo\.?marques|svacov|uhelova|danielle\.?ventura/i;
const emailsOf = s => String(s || '').split(/[;,\s]+/).map(x => x.trim()).filter(x => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x) && !BLOCKED.test(x));
const emptyData = () => ({ keys: [], acts: [], brief: {}, pr: null, versions: [] });
S.projects = []; S.pj = null;

async function loadProjects() {
  let q = sb.from('offers').select('*').order('updated_at', { ascending: false }).limit(300);
  if (S.me.role === 'admin') q = q.eq('owner', S.me.id);
  const { data, error } = await q;
  if (error) { toast(errMsg(error)); return; }
  S.projects = (data || []).map(p => ({ ...p, data: { ...emptyData(), ...(p.data || {}) } }));
  const want = store.get('psv_active_' + S.me.id);
  S.pj = S.projects.find(p => p.id === want) || null;
  updateCount();
}
function setActive(p) { S.pj = p; store.set('psv_active_' + S.me.id, p ? p.id : null); updateCount(); refreshGrids(); }
async function newProject(name) {
  const { data, error } = await sb.from('offers').insert({ name: name || 'New project', data: emptyData() }).select().single();
  if (error) { toast(errMsg(error)); return null; }
  const p = { ...data, data: { ...emptyData(), ...(data.data || {}) } };
  S.projects.unshift(p); setActive(p); return p;
}
let saveT = {};
function saveProject(p, now) {
  p = p || S.pj; if (!p) return Promise.resolve();
  clearTimeout(saveT[p.id]);
  const run = async () => {
    const pr = p.data.pr;
    const row = { name: p.name, data: p.data, updated_at: new Date().toISOString() };
    if (pr) Object.assign(row, { client_name: pr.company || '', client_email: pr.email || '', title: pr.company ? `${pr.company} · ${pr.pax || '?'} pax` : p.name, dates: pr.ci && pr.co ? `${pr.ci} → ${pr.co}` : null, pax: num(pr.pax), items: (pr.opts || []).map(o => ({ type: 'hotel', k: o.k, label: o.t || '' })) });
    if (p._total != null) row.total = p._total;
    if (p._net != null) row.net = p._net;
    if (pr && pr.ci) { row.arrival = pr.ci; row.departure = pr.co || null; }
    if (p._link) row.link = p._link;
    const { error } = await sb.from('offers').update(row).eq('id', p.id);
    if (error) toast('Not saved: ' + errMsg(error));
    const s = $('#prSaved'); if (s) s.textContent = error ? 'Not saved' : 'Saved';
  };
  if (now) return run();
  saveT[p.id] = setTimeout(run, 700); return Promise.resolve();
}
async function ensureProject() { if (S.pj) return S.pj; return await newProject('My shortlist'); }
function updateCount() { const c = $('#oc'), n = $('#pjn'); const p = S.pj; if (c) c.textContent = p ? p.data.keys.length + p.data.acts.length : 0; if (n) n.textContent = p ? p.name : 'Project'; }
function refreshGrids() { if (S.view === 'hotels' && S.hotels.rows.length) paintHotels(); if (S.view === 'acts' && S.acts.rows.length) paintActs(); }
const inProj = k => !!(S.pj && (S.pj.data.keys.includes(k) || S.pj.data.acts.includes(k)));
async function toggleList(kind, k) {
  const p = await ensureProject(); if (!p) return;
  const L = kind === 'act' ? p.data.acts : p.data.keys, i = L.indexOf(k);
  if (i >= 0) L.splice(i, 1); else L.push(k);
  saveProject(p); updateCount(); refreshGrids();
  toast(i >= 0 ? 'Removed from ' + p.name : 'Added to ' + p.name);
  if ($('#panel')?.classList.contains('on')) openPanel();
}

async function openPanel() {
  const d = $('#panel'); openSheet('panel');
  const p = S.pj;
  const hs = p ? (await Promise.all(p.data.keys.map(getHotel))).filter(Boolean) : [];
  const as = p ? (await Promise.all(p.data.acts.map(getAct))).filter(Boolean) : [];
  d.innerHTML = `<div class="shead"><h3>Projects</h3><button class="x" data-x>✕</button></div><div class="sbody">
  <div class="btnrow"><select id="pjSel" class="inp" style="flex:1">${S.projects.length ? '' : '<option value="">No project yet</option>'}${S.projects.map(x => `<option value="${x.id}" ${p && x.id === p.id ? 'selected' : ''}>${esc(x.name)} · ${x.data.keys.length} hotels${x.status !== 'draft' ? ' · ' + x.status : ''}</option>`).join('')}</select>
  <button class="btn sea" id="pjNew">+ New lead</button></div>${p ? `<div class="btnrow"><button class="btn" id="pjDeal">Open deal (contact, contract, payments)</button></div>` : ''}
  ${p ? `<div class="btnrow"><input id="pjName" class="inp" style="flex:1" value="${esc(p.name)}" placeholder="Project name, e.g. Acme offsite May 2027"><button class="btn danger" id="pjDel">Delete</button></div>
  <h3 class="mini">Hotels & venues (${hs.length})</h3>
  ${hs.length ? hs.map(h => `<div class="sl"><div class="ph" style="${bg(cover(h.vp))}"></div><div style="min-width:0"><b>${esc(h.n)}</b><div class="sub">${esc([h.a, h.c].filter(Boolean).join(', '))} · ${esc(h.st || 'Prospect')}${hasRates(h) ? ' · <span class="ok">rates on file</span>' : ''}</div></div><button class="rm" data-rmh="${esc(h.k)}" title="Remove">✕</button></div>`).join('') : '<div class="note">Use “+ Project” on hotel cards to add them here.</div>'}
  <h3 class="mini">Activities (${as.length})</h3>
  ${as.length ? as.map(a => `<div class="sl"><div style="min-width:0"><b>${esc(a.n)}</b><div class="sub">${esc([a.loc, a.c].filter(Boolean).join(', '))}${a.price ? ' · ' + esc(a.price) : ''}</div></div><button class="rm" data-rma="${esc(a.k)}">✕</button></div>`).join('') : '<div class="note">Use “+ Project” on activity cards to add them.</div>'}
  <div class="btnrow" style="margin-top:16px"><button class="btn hot" id="pjQuote" ${hs.length ? '' : 'disabled'}>📄 Build quote & proposal</button><button class="btn sea" id="pjMail" ${hs.length ? '' : 'disabled'}>✉ Email ${hs.length} hotel${hs.length === 1 ? '' : 's'}</button>${as.length ? `<button class="btn sea" id="pjMailA">✉ Email ${as.length} activit${as.length === 1 ? 'y' : 'ies'}</button>` : ''}<button class="btn alt" id="pjLinks">Copy venue page links</button></div>
  ${p.data.versions?.length ? `<h3 class="mini">Proposal versions</h3>${p.data.versions.slice().reverse().map(v => `<div class="hist"><b>${esc(v.kind)}</b> <small>${ago(v.at)}</small><br><a href="${esc(v.link)}" target="_blank" rel="noopener">Open this version ↗</a></div>`).join('')}` : ''}` : '<div class="note">Create a project for each client request. Add hotels and activities to it, email the hotels, then build the quote and send the proposal.</div>'}
  </div>`;
  bindDrawerIn(d);
  $('#pjSel', d) && ($('#pjSel', d).onchange = e => { setActive(S.projects.find(x => x.id === e.target.value) || null); openPanel(); });
  $('#pjNew', d).onclick = () => { closeSheets(); openNewLead(); };
  if (!p) return;
  $('#pjDeal', d) && ($('#pjDeal', d).onclick = () => openDeal(p.id));
  $('#pjName', d).oninput = e => { p.name = e.target.value; saveProject(p); updateCount(); };
  $('#pjDel', d).onclick = async () => { if (!confirm(`Delete project “${p.name}”? This cannot be undone.`)) return; const { error } = await sb.from('offers').delete().eq('id', p.id); if (error) return toast(errMsg(error)); S.projects = S.projects.filter(x => x.id !== p.id); setActive(S.projects[0] || null); openPanel(); };
  $$('[data-rmh]', d).forEach(b => b.onclick = () => toggleList('hotel', b.dataset.rmh));
  $$('[data-rma]', d).forEach(b => b.onclick = () => toggleList('act', b.dataset.rma));
  $('#pjQuote', d).onclick = () => openProposal();
  $('#pjMail', d).onclick = () => openMailer(p.data.keys, 'hotel', 'rfp');
  $('#pjMailA', d) && ($('#pjMailA', d).onclick = () => openMailer(p.data.acts, 'act', 'actreq'));
  $('#pjLinks', d).onclick = () => { const L = hs.filter(h => h.vp).map(h => h.vp); L.length ? copyText(L.join('\n'), 'Venue links copied') : toast('None of these hotels has a venue page yet'); };
}
function bindDrawerIn(d) {
  $$('[data-x]', d).forEach(b => b.onclick = () => closeSheet(b.closest('.sheet')));
  $$('[data-copy]', d).forEach(b => b.onclick = () => copyText(b.dataset.copy));
}
async function copyText(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg || 'Copied'); } catch { toast('Copy failed'); } }
async function copyHtml(html, text, msg) {
  try { await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]); toast(msg || 'Copied'); }
  catch { copyText(text, msg); }
}

/* ================= EMAIL TEMPLATES ================= */
const TPL = {
rfp:{name:'Group RFP',desc:'Full group / MICE request for proposal',f:['client','pax','ci','co','sgl','dbl','meals','meet','extras','deadline'],
en:{s:'Group request – {client} – {dates} – {pax} pax | Permanent Summer Voyages',b:`{greet}

I hope you're well. {rel?}

I'm working on a group request for {client} and {hotel} is on our shortlist in {city}. Could you share your best group offer for the following:

• Dates: {dates} ({nights} nights)
• Group size: {pax} guests
• Rooms: {rooms}
• Meals: {meals?}
• Meeting space: {meet?}
• Other requests: {extras?}

Please include your net group rates (or commission), F&B prices, cancellation and deposit terms, and let us know if you could hold an option for us. We aim to present our proposal to the client by {deadline}, so a reply before then would be greatly appreciated.

Thank you in advance,
{sig}`},
fr:{s:'Demande groupe – {client} – {dates} – {pax} pers. | Permanent Summer Voyages',b:`{greet}

J'espère que vous allez bien. {rel?}

Je travaille actuellement sur une demande de groupe pour {client} et {hotel} fait partie de notre sélection ({city}). Pourriez-vous nous transmettre votre meilleure offre pour :

• Dates : {dates} ({nights} nuits)
• Nombre de personnes : {pax}
• Chambres : {rooms}
• Repas : {meals?}
• Salle de réunion : {meet?}
• Autres demandes : {extras?}

Merci d'indiquer vos tarifs groupe nets (ou votre commission), les prix F&B, les conditions d'annulation et d'acompte, et si vous pouvez nous poser une option. Nous souhaitons présenter notre proposition au client d'ici le {deadline} ; une réponse avant cette date serait très appréciée.

Merci d'avance,
{sig}`}},
rates:{name:'Request for rates',desc:'Ask for their agent / net rates',f:[],
en:{s:'Agent rates request | Permanent Summer Voyages × {hotel}',b:`{greet}

I hope you're doing well. I'm {first} from Permanent Summer Voyages, an independent travel agency looking after leisure and business travellers from Mauritius, Europe and worldwide. {rel?}

We regularly have clients asking for properties like {hotel} and I'd love to be able to quote you quickly. Could you please send me:

• Your agent / net rates for this season and next
• Your cancellation and payment conditions
• Any current offers, packages or upgrades we can share with our clients

Many thanks, and I look forward to working together.

Best regards,
{sig}`},
fr:{s:'Demande de tarifs agence | Permanent Summer Voyages × {hotel}',b:`{greet}

J'espère que vous allez bien. Je suis {first}, de Permanent Summer Voyages, agence de voyages indépendante qui accompagne des voyageurs loisirs et affaires de l'île Maurice, d'Europe et du monde entier. {rel?}

Nos clients nous demandent régulièrement des établissements comme {hotel} et j'aimerais pouvoir vous proposer rapidement. Pourriez-vous m'envoyer :

• Vos tarifs agence / nets pour cette saison et la suivante
• Vos conditions d'annulation et de paiement
• Vos offres, packages ou surclassements en cours à partager avec nos clients

Merci d'avance, au plaisir de travailler ensemble.

Bien cordialement,
{sig}`}},
partner:{name:'Partnership intro',desc:'Introduce the agency, ask for agent contract & net rates',f:[],
en:{s:'Partnership request – Permanent Summer Voyages × {hotel}',b:`{greet}

My name is {first}, {title} of Permanent Summer Voyages. We are an independent travel agency backed by over 35 years of travel expertise, handling leisure, corporate and group travel for clients in Mauritius and Europe travelling worldwide, as well as European travellers heading to Mauritius.

{hotel} in {city} is exactly the kind of property our clients ask for, and we'd love to add you to our preferred partners. {rel?}

Could you please share:
• Your travel agent / net rates or commission structure
• Your group and MICE conditions
• Your agency contract or onboarding form
• The best contact for reservations and groups

I look forward to working together.

Best regards,
{sig}`},
fr:{s:'Demande de partenariat – Permanent Summer Voyages × {hotel}',b:`{greet}

Je m'appelle {first}, {title} de Permanent Summer Voyages. Nous sommes une agence de voyages indépendante forte de plus de 35 ans d'expertise, spécialisée dans les voyages loisirs, affaires et groupes pour une clientèle mauricienne et européenne voyageant dans le monde entier, ainsi que pour les voyageurs européens à destination de l'île Maurice.

{hotel} ({city}) correspond parfaitement aux attentes de nos clients et nous serions ravis de vous compter parmi nos partenaires privilégiés. {rel?}

Pourriez-vous nous transmettre :
• Vos tarifs agence / nets ou votre structure de commission
• Vos conditions groupes et MICE
• Votre contrat agence ou formulaire de référencement
• Le meilleur contact pour les réservations et les groupes

Au plaisir de collaborer avec vous.

Bien cordialement,
{sig}`}},
comp:{name:'Site inspection',desc:'Complimentary stay / fam visit request',f:['vfrom','vnights'],
en:{s:'Site inspection request – {hotel} – {vfrom}',b:`{greet}

I trust this email finds you well.

I'm {first}, {title} of Permanent Summer Voyages, and I'm currently visiting partner properties in {city} ahead of proposing them to our leisure, corporate and group clients.

We've found that knowing a property first-hand makes a real difference when recommending it, and {hotel} is one we'd love to present to our clients with confidence. Would you be able to offer me a complimentary {vnights}-night stay from {vfrom} to carry out this site inspection?

I'd be happy to share feedback with your team and feature the property in our client proposals.

Thank you in advance,
{sig}`},
fr:{s:'Demande de visite d\'inspection – {hotel} – {vfrom}',b:`{greet}

J'espère que vous allez bien.

Je suis {first}, {title} de Permanent Summer Voyages, et je visite actuellement nos établissements partenaires ({city}) avant de les proposer à nos clients loisirs, affaires et groupes.

Connaître un établissement de l'intérieur fait toute la différence au moment de le recommander, et {hotel} est un hôtel que nous aimerions présenter à nos clients en toute confiance. Seriez-vous en mesure de m'offrir un séjour de {vnights} nuit(s) à partir du {vfrom} afin de réaliser cette visite d'inspection ?

Ce sera avec plaisir que je partagerai mes retours avec votre équipe et mettrai l'établissement en avant dans nos propositions clients.

Merci d'avance,
{sig}`}},
actreq:{name:'Activity request',desc:'Availability & group rate for an activity',f:['client','pax','ci','co','extras','deadline'],
en:{s:'Group activity request – {activity} – {dates} – {pax} pax',b:`{greet}

I hope you're well. I'm {first} from Permanent Summer Voyages, organising a company retreat for {client} ({pax} people) from {dates}.

We'd love to include {activity} in their programme. Could you please share:
• Availability during those dates
• Your group rate per person (net / agency rate if available)
• What is included, duration and meeting point
• Your booking and cancellation conditions
• Other requests: {extras?}

We aim to send the proposal to our client by {deadline}, so a reply before then would be greatly appreciated.

Thank you in advance,
{sig}`},
fr:{s:'Demande d\'activité groupe – {activity} – {dates} – {pax} pers.',b:`{greet}

J'espère que vous allez bien. Je suis {first}, de Permanent Summer Voyages ; nous organisons un séminaire pour {client} ({pax} personnes) du {dates}.

Nous aimerions inclure {activity} dans leur programme. Pourriez-vous nous indiquer :
• Vos disponibilités sur ces dates
• Votre tarif groupe par personne (tarif net / agence si possible)
• Ce qui est inclus, la durée et le point de rendez-vous
• Vos conditions de réservation et d'annulation
• Autres demandes : {extras?}

Nous souhaitons envoyer la proposition au client d'ici le {deadline} ; une réponse avant cette date serait très appréciée.

Merci d'avance,
{sig}`}},
quotedc:{name:'Quoted + confidentiality',desc:'Your venue is in our proposal, please revert the client to us',f:['client','pax','ci','co'],
en:{s:'{hotel} proposed to {client} | {dates}',b:`{greet}

I hope you're doing well.

Good news: we have just proposed {hotel} to our client {client} for their group of {pax} people, from {dates}.

Just to be transparent, nothing is confirmed yet. We haven't confirmed availability with you at this stage and the dates may still change depending on the client's feedback. I'll come back to you as soon as I hear from them.

One small favour: we build these groups ourselves, so if {client} (or another agency for the same group) gets in touch with you directly, could you kindly revert the request to us? We don't ask for exclusivity, it's simply what allows us to keep bringing you groups like this one.

Thank you for your support, I'll keep you posted.

Best regards,
{sig}`},
fr:{s:'{hotel} proposé à {client} | {dates}',b:`{greet}

J'espère que vous allez bien.

Bonne nouvelle : nous venons de proposer {hotel} à notre client {client} pour son groupe de {pax} personnes, du {dates}.

Pour être transparent, rien n'est encore confirmé. Nous n'avons pas encore validé les disponibilités avec vous et les dates peuvent encore évoluer selon le retour du client. Je reviens vers vous dès que j'ai sa réponse.

Une petite demande : nous développons ces groupes nous-mêmes, donc si {client} (ou une autre agence pour le même groupe) vous contacte directement, pourriez-vous nous renvoyer la demande ? Nous ne demandons pas d'exclusivité, c'est simplement ce qui nous permet de continuer à vous apporter des groupes comme celui-ci.

Merci pour votre soutien, je vous tiens au courant.

Bien cordialement,
{sig}`}},
followup:{name:'Follow-up',desc:'Chase a pending request',f:['client','ci','co','deadline'],
en:{s:'Follow-up – {client} – {dates}',b:`{greet}

I hope you're well. I'm following up on my request for {client} at {hotel} ({dates}).

Have you had a chance to look at it? Our client is expecting a proposal by {deadline}, so your offer would be very welcome before then.

Thank you,
{sig}`},
fr:{s:'Relance – {client} – {dates}',b:`{greet}

J'espère que vous allez bien. Je me permets de revenir vers vous concernant ma demande pour {client} auprès de {hotel} ({dates}).

Avez-vous eu l'occasion de l'étudier ? Notre client attend une proposition d'ici le {deadline} ; votre offre serait donc la bienvenue avant cette date.

Merci,
{sig}`}},
confirm:{name:'Client confirmed',desc:'Go ahead: ask for contract, proforma & deposit',f:['client','pax','ci','co','deadline'],
en:{s:'Confirmation – {client} – {dates}',b:`{greet}

Great news, our client {client} has confirmed {hotel} for {dates} ({pax} guests)! 🎉

Could you please send us the booking confirmation or contract, together with the proforma and deposit details? We'll share the rooming list by {deadline}.

Thank you for your support, we're looking forward to it.

Best regards,
{sig}`},
fr:{s:'Confirmation – {client} – {dates}',b:`{greet}

Excellente nouvelle : notre client {client} a confirmé {hotel} pour le séjour du {dates} ({pax} personnes) ! 🎉

Pourriez-vous nous envoyer la confirmation de réservation ou le contrat, ainsi que la facture proforma et les modalités d'acompte ? Nous vous transmettrons la rooming list d'ici le {deadline}.

Merci pour votre soutien, nous nous réjouissons de cette collaboration.

Bien cordialement,
{sig}`}},
decline:{name:'Not selected',desc:'The client chose another option',f:['client'],
en:{s:'Update – {client}',b:`{greet}

Thank you for your offer and your follow-up.

After careful consideration, our client {client} has decided to go with a different option this time. I'm confident we'll have the opportunity to work together on another project soon.

I appreciate your support throughout this process.

Best regards,
{sig}`},
fr:{s:'Suivi – {client}',b:`{greet}

Merci pour votre offre et votre relance.

Après réflexion, notre client {client} a choisi une autre option cette fois-ci. Nous aurons certainement l'occasion de collaborer sur un prochain projet.

Merci pour votre aide tout au long de ce processus.

Bien cordialement,
{sig}`}}};
const TPL_SCOPE = { hotel: ['rfp', 'rates', 'partner', 'comp', 'quotedc', 'followup', 'confirm', 'decline'], act: ['actreq', 'quotedc', 'followup', 'confirm', 'decline'] };
const FLD = { client: ['Client / group', 'text', 'e.g. Acme Corp, product team'], pax: ['Guests', 'number'], ci: ['Check-in', 'date'], co: ['Check-out', 'date'], sgl: ['Single rooms', 'number'], dbl: ['Double / twin rooms', 'number'], meals: ['Meals', 'meals'], meet: ['Meeting room', 'meet'], extras: ['Other requests', 'text', 'Transfers, sea view, dietary needs…'], deadline: ['Reply needed by', 'date'], vfrom: ['Visit date', 'date'], vnights: ['Nights', 'number'] };
const FR_COUNTRIES = ['France', 'Belgium', 'Switzerland', 'Luxembourg', 'Monaco', 'Morocco', 'Tunisia', 'Algeria', 'Senegal', 'Ivory Coast', 'Réunion', 'Martinique', 'Guadeloupe', 'French Polynesia', 'New Caledonia', 'Mauritius', 'Seychelles', 'Madagascar', 'Quebec'];
const fdL = (d, l) => { if (!d) return ''; try { return new Date(d + 'T12:00').toLocaleDateString(l === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return d; } };
function getBrief() { const b = S.pj?.data.brief || store.get('psv_brief') || {}; return Object.assign({ client: '', pax: '', ci: '', co: '', sgl: '', dbl: '', b: true, l: false, d: false, meet: false, mpax: '', extras: '', deadline: '', vfrom: '', vnights: '2' }, b); }
function putBrief(B) { if (S.pj) { S.pj.data.brief = B; saveProject(); } store.set('psv_brief', B); }
function sigText(lang) { const me = S.me, fr = lang === 'fr', t = fr ? (me.title_fr || me.title) : me.title; return [me.full_name || '', (t ? t + ' · ' : '') + 'Permanent Summer Voyages', me.phone, me.sig_email || me.email].filter(Boolean).join('\n'); }
function vars(h, lang, B, isAct) {
  const fr = lang === 'fr', n = B.ci && B.co ? Math.round((new Date(B.co) - new Date(B.ci)) / 864e5) : '';
  const first = (h.cn || '').trim().split(/\s+/)[0];
  const meals = [B.b && (fr ? 'petit-déjeuner' : 'breakfast'), B.l && (fr ? 'déjeuner' : 'lunch'), B.d && (fr ? 'dîner' : 'dinner')].filter(Boolean).join(', ');
  const rooms = [+B.sgl ? `${B.sgl} single` : '', +B.dbl ? `${B.dbl} double/twin` : ''].filter(Boolean).join(', ');
  let city = isAct ? (String(h.loc || '').split(',')[0] || h.c || '') : ((String(h.a || '').split(',')[0].trim()) || h.c || ''); if (fr && city === 'Mauritius') city = "l'île Maurice";
  const team = isAct ? (h.co || h.n) : h.n;
  return { greet: first ? (fr ? `Bonjour ${first},` : `Hi ${first},`) : (fr ? `Bonjour à l'équipe ${team},` : `Hi team,`), hotel: h.n, activity: h.n, city, first: (S.me.full_name || '').split(' ')[0], title: fr ? (S.me.title_fr || 'co-fondateur') : (S.me.title || 'co-founder'),
    client: B.client || (fr ? 'notre client' : 'our client'), pax: B.pax, dates: B.ci && B.co ? (fr ? `${fdL(B.ci, 'fr')} au ${fdL(B.co, 'fr')}` : `${fdL(B.ci)} to ${fdL(B.co)}`) : '', nights: n, rooms, meals,
    meet: B.meet ? (fr ? 'oui' : 'yes') + (B.mpax ? (fr ? `, ${B.mpax} personnes` : `, for ${B.mpax} people`) : '') + (fr ? ', merci de préciser capacité et tarif' : ', please share capacity and rate') : '', extras: B.extras, deadline: fdL(B.deadline, lang), vfrom: fdL(B.vfrom, lang), vnights: B.vnights || '2',
    rel: h.st === 'Worked with' ? (fr ? `C'est toujours un plaisir de retravailler avec ${h.n}.` : `It's always a pleasure to work with ${h.n} again.`) : '', sig: sigText(lang) };
}
function renderTpl(tpl, h, lang, B, isAct) {
  const t = TPL[tpl][lang], V = vars(h, lang, B, isAct);
  const fill = (s, dropLines) => s.split('\n').filter(line => { if (!dropLines) return true; const opt = [...line.matchAll(/\{(\w+)\?\}/g)]; return !opt.some(m => !V[m[1]]) || !/^\s*•/.test(line); })
    .join('\n').replace(/\{(\w+)(\?)?\}/g, (m, k, o) => { const v = V[k]; if (v !== '' && v != null) return v; return o ? '' : `[${k}]`; }).replace(/ +\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const subj = fill(t.s, false).replace(/ – \[\w+\]/g, '').replace(/\s+–\s*$/, '');
  return { subj, body: fill(t.b, true) };
}

/* ---- mailer ---- */
const M = { keys: [], kind: 'hotel', tpl: 'rfp', lang: 'auto', active: 0, custom: {}, done: {}, items: {} };
async function openMailer(keys, kind, tpl) {
  M.kind = kind || 'hotel'; M.keys = keys.slice(); M.active = 0; M.custom = {}; M.done = {};
  if (tpl) M.tpl = tpl; if (!TPL_SCOPE[M.kind].includes(M.tpl)) M.tpl = TPL_SCOPE[M.kind][0];
  const d = $('#mailer'); d.innerHTML = '<div class="sbody"><div class="skel"></div></div>'; openSheet('mailer');
  const got = await Promise.all(M.keys.map(k => M.kind === 'act' ? getAct(k) : getHotel(k)));
  M.items = {}; M.keys = M.keys.filter((k, i) => got[i] && (M.items[k] = got[i]));
  const { data: logs } = await sb.from('email_log').select('target_k,tpl,at').in('target_k', M.keys).order('at', { ascending: false }).limit(200);
  M.hist = {}; (logs || []).forEach(l => (M.hist[l.target_k] = M.hist[l.target_k] || []).push(l));
  drawMailer();
}
const langFor = h => M.lang === 'auto' ? (FR_COUNTRIES.includes(h.c) ? 'fr' : 'en') : M.lang;
function composeFor(k) {
  if (M.custom[k]) return { ...M.custom[k] };
  const h = M.items[k], lang = langFor(h), r = renderTpl(M.tpl, h, lang, getBrief(), M.kind === 'act');
  return { to: emailsOf(h.em).join(', '), cc: M.kind === 'act' ? '' : emailsOf(h.cc).join(', '), subj: r.subj, body: r.body };
}
function briefFields() {
  const fs = TPL[M.tpl].f, B = getBrief();
  if (!fs.length) return '<div class="note">No brief needed: this email is personalised from each card.</div>';
  return `<div class="form">${fs.map(f => {
    const [l, t, ph] = FLD[f];
    if (t === 'meals') return `<label class="full">${l}<span class="checks">${[['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner']].map(([k, x]) => `<label><input type="checkbox" data-bk="${k}" ${B[k] ? 'checked' : ''}> ${x}</label>`).join('')}</span></label>`;
    if (t === 'meet') return `<label>${l}<span class="checks"><label><input type="checkbox" data-bk="meet" ${B.meet ? 'checked' : ''}> Needed</label><input data-b="mpax" type="number" min="0" placeholder="people" value="${esc(B.mpax)}" style="width:90px"></span></label>`;
    return `<label class="${t === 'text' ? 'full' : ''}">${l}<input data-b="${f}" type="${t}" placeholder="${esc(ph || '')}" value="${esc(B[f] || '')}"></label>`;
  }).join('')}</div>`;
}
function drawMailer() {
  const d = $('#mailer'), multi = M.keys.length > 1, k = M.keys[M.active], h = M.items[k];
  if (!h) { d.innerHTML = `<div class="shead"><h3>Email</h3><button class="x" data-x>✕</button></div><div class="sbody"><div class="note err">No contact found.</div></div>`; bindDrawerIn(d); return; }
  const c = composeFor(k);
  d.innerHTML = `<div class="shead"><h3>Email ${multi ? `${M.keys.length} ${M.kind === 'act' ? 'providers' : 'hotels'}` : esc(h.n)}</h3><button class="x" data-x>✕</button></div><div class="sbody">
  <div class="tpls">${TPL_SCOPE[M.kind].map(t => `<div class="tpl ${t === M.tpl ? 'on' : ''}" data-tpl="${t}"><b>${esc(TPL[t].name)}</b><small>${esc(TPL[t].desc)}</small></div>`).join('')}</div>
  <div class="btnrow"><label class="sub">Language <select id="mLang" class="inp" style="width:auto;display:inline-block"><option value="auto">Auto (French for French speaking countries)</option><option value="en">English</option><option value="fr">Français</option></select></label></div>
  ${briefFields()}
  ${multi ? `<div class="mtabs">${M.keys.map((x, i) => `<button class="${i === M.active ? 'on' : ''}" data-mi="${i}">${M.done[x] ? '✓ ' : ''}${esc(M.items[x].n)}</button>`).join('')}</div>` : ''}
  <div class="form">
    <label class="full">To<input id="mTo" value="${esc(c.to)}"></label>
    ${M.kind === 'act' ? '' : `<label class="full">Cc<input id="mCc" value="${esc(c.cc)}"></label>`}
    <label class="full">Subject<input id="mSubj" value="${esc(c.subj)}"></label>
    <label class="full">Message<textarea id="mBody" class="out">${esc(c.body)}</textarea></label>
  </div>
  ${!c.to ? '<div class="note err">No email address on file for this contact. Add one in the To field.</div>' : ''}
  ${(M.hist[k] || []).length ? `<div class="note">Already emailed: ${M.hist[k].slice(0, 3).map(l => `${esc(TPL[l.tpl]?.name || l.tpl)} ${ago(l.at)}`).join(', ')}</div>` : ''}
  <div class="btnrow"><button class="btn sea" id="mGmail">Open in Gmail</button><button class="btn" id="mMailto">Open in my email app</button><button class="btn alt" id="mCopy">Copy email</button>${multi ? `<button class="btn alt" id="mNext" style="margin-left:auto">Next ${M.kind === 'act' ? 'provider' : 'hotel'} →</button>` : ''}</div>
  <div class="note">Your email opens ready to send from your own mailbox. It is logged on this ${M.kind === 'act' ? 'activity' : 'hotel'} for the team.</div></div>`;
  bindDrawerIn(d);
  $('#mLang', d).value = M.lang; $('#mLang', d).onchange = e => { M.lang = e.target.value; M.custom = {}; drawMailer(); };
  $$('[data-tpl]', d).forEach(t => t.onclick = () => { M.tpl = t.dataset.tpl; M.custom = {}; drawMailer(); });
  $$('[data-mi]', d).forEach(b => b.onclick = () => { keep(); M.active = +b.dataset.mi; drawMailer(); });
  const B = getBrief();
  $$('[data-b]', d).forEach(el => el.oninput = el.onchange = debounce(() => { B[el.dataset.b] = el.value; putBrief(B); M.custom = {}; refill(); }, 250));
  $$('[data-bk]', d).forEach(el => el.onchange = () => { B[el.dataset.bk] = el.checked; putBrief(B); M.custom = {}; refill(); });
  const keep = () => { const x = { to: $('#mTo', d).value, cc: $('#mCc', d)?.value || '', subj: $('#mSubj', d).value, body: $('#mBody', d).value }; const auto = composeFor(k); if (x.to !== auto.to || x.cc !== auto.cc || x.subj !== auto.subj || x.body !== auto.body) M.custom[k] = x; };
  ['#mTo', '#mCc', '#mSubj', '#mBody'].forEach(s => $(s, d) && ($(s, d).oninput = keep));
  function refill() { const c2 = composeFor(k); $('#mTo', d).value = c2.to; $('#mCc', d) && ($('#mCc', d).value = c2.cc); $('#mSubj', d).value = c2.subj; $('#mBody', d).value = c2.body; }
  const cur = () => ({ to: emailsOf($('#mTo', d).value), cc: emailsOf($('#mCc', d)?.value || ''), subj: $('#mSubj', d).value, body: $('#mBody', d).value });
  const done = async (via) => { const m = cur(); M.done[k] = 1; await sb.from('email_log').insert({ offer_id: S.pj?.id || null, target_k: k, target_name: h.n, tpl: M.tpl, subject: m.subj, recipients: [...m.to, ...m.cc].join(', ') }); if (multi && M.active < M.keys.length - 1) setTimeout(() => { M.active++; drawMailer(); }, 400); else drawMailer(); };
  $('#mGmail', d).onclick = () => { const m = cur(); if (!m.to.length) return toast('Add a recipient'); const u = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(m.to.join(',')) + (m.cc.length ? '&cc=' + encodeURIComponent(m.cc.join(',')) : '') + '&su=' + encodeURIComponent(m.subj) + '&body=' + encodeURIComponent(m.body); window.open(u, '_blank', 'noopener'); done('gmail'); };
  $('#mMailto', d).onclick = () => { const m = cur(); if (!m.to.length) return toast('Add a recipient'); location.href = 'mailto:' + m.to.join(',') + '?' + (m.cc.length ? 'cc=' + encodeURIComponent(m.cc.join(',')) + '&' : '') + 'subject=' + encodeURIComponent(m.subj) + '&body=' + encodeURIComponent(m.body); done('mailto'); };
  $('#mCopy', d).onclick = () => { const m = cur(); copyText(`To: ${m.to.join(', ')}${m.cc.length ? '\nCc: ' + m.cc.join(', ') : ''}\nSubject: ${m.subj}\n\n${m.body}`, 'Email copied'); };
  $('#mNext', d) && ($('#mNext', d).onclick = () => { keep(); M.active = (M.active + 1) % M.keys.length; drawMailer(); });
}

/* ================= QUOTE BUILDER & PROPOSAL ================= */
const DG = () => window.DGUIDES || [];
const GCTR = { algarve: [37.12, -8.25, 80], lisbonne: [38.72, -9.14, 28], ericeira: [38.96, -9.41, 15], porto: [41.15, -8.61, 70], madere: [32.75, -16.95, 70], acores: [37.8, -25.5, 300], majorque: [39.62, 2.95, 85], barcelone: [41.39, 2.17, 25], seville: [37.39, -5.98, 35], rome: [41.9, 12.5, 35], toscane: [43.45, 11.2, 90], 'milan-come': [45.75, 9.15, 55], pouilles: [40.85, 17.0, 140], vienne: [48.21, 16.37, 30], prague: [50.08, 14.43, 30], budapest: [47.5, 19.05, 30], serbie: [44.0, 20.7, 260], croatie: [43.6, 16.3, 170], istanbul: [41.02, 28.98, 35], georgie: [42.0, 43.8, 300], marrakech: [31.5, -8.1, 60], taghazout: [30.55, -9.71, 25], athenes: [37.9, 23.75, 55], crete: [35.25, 24.9, 160], peloponnese: [37.4, 22.3, 130], cyclades: [37.05, 25.3, 60], cracovie: [50.06, 19.94, 30], zakopane: [49.3, 19.95, 40], gdansk: [54.42, 18.6, 35], 'ile-maurice': [-20.25, 57.55, 80] };
const kmTo = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
const ownArea = h => { const ps = String(h && h.a || '').split(',').map(x => x.trim()).filter(Boolean); return ps.find(x => !/\s(Area|Countryside)$/i.test(x)) || ps[0] || ''; };
const areaName = h => h ? (ownArea(h) || h.c || '').replace(/\s+(Area|Countryside)$/i, '') : '';
const guideName = (dg, lang) => { const g = DG().find(x => x[0] === dg); return g ? (lang === 'fr' ? g[2] : g[1]) : ''; };
function guessDest(h) {
  if (!h) return ''; if (h.dg && DG().some(x => x[0] === h.dg)) return h.dg;
  const la = +h.lat, ln = +h.lng;
  if (h.lat != null && h.lng != null && !isNaN(la) && !isNaN(ln)) { let best = '', bd = 1e9; for (const [s, [a, b, r]] of Object.entries(GCTR)) { const d = kmTo(la, ln, a, b); if (d <= r && d < bd) { bd = d; best = s; } } if (best) return best; }
  const own = areaName(h).toLowerCase(); const g = DG().find(([s, en]) => en.toLowerCase() === own); return g ? g[0] : '';
}
const locs = h => [...new Set([h.a, h.c].filter(Boolean).flatMap(s => String(s).split(',').map(x => x.trim())))].join(' · ');
const setsOf = h => String(h.set || '').split(',').map(x => x.trim()).filter(Boolean);
const RCF = [['rc_sgl', 'Single room / night'], ['rc_dbl', 'Double/twin room / night'], ['rc_bf', 'Breakfast pp'], ['rc_lu', 'Lunch pp'], ['rc_di', 'Dinner pp'], ['rc_cb', 'Coffee break pp'], ['rc_mtg', 'Meeting room / day'], ['rc_trf', 'Transfer pp (return)'], ['rc_tax', 'City tax pp / night'], ['rc_mg', 'Margin %']];
const hasRates = h => !!(h && (h.rc || RCF.some(([f]) => f !== 'rc_mg' && num(h[f]))));
const fmtE = v => '€' + Math.round(v || 0).toLocaleString('en-GB');
const PT = {
  en: { intro: 'Thank you for the call. Based on your brief, we have selected the venues below for your team. Each option is an all-in estimate; we are happy to adjust dates, room set-up or meals.', acc: (n, s, d) => `Accommodation for ${n} night${n > 1 ? 's' : ''}: ${[s ? s + ' single room' + (s > 1 ? 's' : '') : '', d ? d + ' double/twin room' + (d > 1 ? 's' : '') : ''].filter(Boolean).join(' + ')}`, bf: (p, n) => `Breakfast for ${p} people × ${n} day${n > 1 ? 's' : ''}`, lu: (p, n) => `Lunch for ${p} people × ${n} day${n > 1 ? 's' : ''}`, di: (p, n) => `Dinner for ${p} people × ${n} night${n > 1 ? 's' : ''}`, mtg: n => `Private meeting room for ${n} day${n > 1 ? 's' : ''}`, cb: (p, n) => `${n} coffee break${n > 1 ? 's' : ''} per person`, trf: 'Return airport transfers', fl: f => `Return flights${f ? ' from ' + f : ''}`, tax: 'Local taxes and fees', plan: 'Dedicated planner and single point of contact' },
  fr: { intro: 'Merci pour notre échange. Sur la base de votre brief, nous avons sélectionné les lieux ci-dessous pour votre équipe. Chaque option est une estimation tout compris ; nous pouvons ajuster dates, chambres ou repas.', acc: (n, s, d) => `Hébergement ${n} nuit${n > 1 ? 's' : ''} : ${[s ? s + ' chambre' + (s > 1 ? 's' : '') + ' single' : '', d ? d + ' chambre' + (d > 1 ? 's' : '') + ' double/twin' : ''].filter(Boolean).join(' + ')}`, bf: (p, n) => `Petit-déjeuner pour ${p} personnes × ${n} jour${n > 1 ? 's' : ''}`, lu: (p, n) => `Déjeuner pour ${p} personnes × ${n} jour${n > 1 ? 's' : ''}`, di: (p, n) => `Dîner pour ${p} personnes × ${n} soir${n > 1 ? 's' : ''}`, mtg: n => `Salle de réunion privée pendant ${n} jour${n > 1 ? 's' : ''}`, cb: (p, n) => `${n} pause${n > 1 ? 's' : ''} café par personne`, trf: 'Transferts aéroport aller-retour', fl: f => `Vols aller-retour${f ? ' depuis ' + f : ''}`, tax: 'Taxes locales', plan: 'Un organisateur dédié, un seul interlocuteur' }
};
let PR = null, PH = {}, PA = {};
function rcOf(h) { const o = {}; RCF.forEach(([f]) => o[f] = h && h[f] != null && h[f] !== '' ? h[f] : ''); if (o.rc_mg === '') o.rc_mg = ''; return o; }
const mkOpt = k => ({ k, c: rcOf(PH[k]), dg: guessDest(PH[k]), dn: '', pitch: '' });
const nightsOf = p => p.ci && p.co ? Math.max(0, Math.round((new Date(p.co) - new Date(p.ci)) / 864e5)) : 0;
const cnt = (p, k, def) => { const v = p.cnt[k]; return v === '' || v == null ? def : +v; };
function calc(p, o) {
  const n = nightsOf(p), pax = +p.pax || 0, c = o.c, N = x => +x || 0;
  const C = { bf: cnt(p, 'bf', n), lu: cnt(p, 'lu', Math.max(n - 1, 0)), di: cnt(p, 'di', n), mtg: cnt(p, 'mtg', Math.max(n - 1, 0)), cb: cnt(p, 'cb', Math.max(n - 1, 0)) };
  const L = [['Rooms', n * (N(p.sgl) * N(c.rc_sgl) + N(p.dbl) * N(c.rc_dbl))], ['Breakfasts', pax * C.bf * N(c.rc_bf)], ['Lunches', pax * C.lu * N(c.rc_lu)], ['Dinners', pax * C.di * N(c.rc_di)], ['Coffee breaks', pax * C.cb * N(c.rc_cb)], ['Meeting room', C.mtg * N(c.rc_mtg)], ['City tax', pax * n * N(c.rc_tax)], ['Transfers', pax * N(c.rc_trf || p.trf_pp)], ['Flights', pax * N(p.flight_pp)]];
  (p.extras || []).forEach(e => { const v = e.act ? N(e.ppc) * pax : N(e.c); if (e.l || v) L.push([e.l || 'Extra', v]); });
  const mg = c.rc_mg === '' || c.rc_mg == null ? N(p.margin ?? 15) : N(c.rc_mg);
  const net = L.reduce((a, x) => a + x[1], 0), sell = Math.ceil(net * (1 + mg / 100) / 10) * 10;
  return { n, pax, C, L, net, sell, mg, pp: pax ? sell / pax : 0 };
}
function includesOf(p, o, r, lang) {
  const T = PT[lang], c = o.c, N = x => +x || 0, out = [];
  if (r.n && (N(p.sgl) || N(p.dbl))) out.push(T.acc(r.n, N(p.sgl), N(p.dbl)));
  if (r.C.bf && N(c.rc_bf)) out.push(T.bf(r.pax, r.C.bf)); if (r.C.lu && N(c.rc_lu)) out.push(T.lu(r.pax, r.C.lu)); if (r.C.di && N(c.rc_di)) out.push(T.di(r.pax, r.C.di));
  if (r.C.mtg && N(c.rc_mtg)) out.push(T.mtg(r.C.mtg)); if (r.C.cb && N(c.rc_cb)) out.push(T.cb(r.pax, r.C.cb));
  if (N(c.rc_trf || p.trf_pp)) out.push(T.trf); if (N(p.flight_pp)) out.push(T.fl(p.flight_from));
  (p.extras || []).forEach(e => { if (e.l && (+e.c || +e.ppc)) out.push(e.l); }); if (N(c.rc_tax)) out.push(T.tax); out.push(T.plan); return out;
}
const vname = (h, p) => p.names ? h.n : (h.vt || h.n);
const optDest = (o, lang) => (o.dn || '').trim() || guideName(o.dg, lang) || areaName(PH[o.k]);
function destList(p, lang) { const seen = new Set(), out = []; p.opts.forEach(o => { const n = optDest(o, lang); if (n && !seen.has(n)) { seen.add(n); out.push({ n, dg: o.dg || '' }); } }); return out; }
function recIdx(p) { if (p.rec != null && p.rec !== '' && p.opts[+p.rec]) return +p.rec; let best = 0, bp = 1e12; p.opts.forEach((o, i) => { const r = calc(p, o); if (r.sell && r.pp < bp) { bp = r.pp; best = i; } }); return best; }
const SET_EMO = { Beach: '🌊', Island: '🏝️', Mountain: '⛰️', Mountains: '⛰️', City: '🏙️', Village: '🏡', Countryside: '🌿', Remote: '🌴', Lake: '🏞️', Forest: '🌲', Desert: '🏜️' };
const emoOf = h => SET_EMO[setsOf(h)[0]] || '☀️';
function autoPitch(h, lang) {
  const fr = lang === 'fr', s = setsOf(h)[0] || '', area = areaName(h);
  let type = String(h.ty || '').split(',')[0].trim().toLowerCase() || (fr ? 'lieu' : 'venue');
  if (/[^s]s$/.test(type)) type = type.slice(0, -1);
  const A = /^[aeiou]/.test(type) ? 'An' : 'A';
  const where = fr ? { Beach: 'les pieds dans l\'eau', Island: 'au cœur de l\'île', Mountain: 'en pleine montagne', City: 'au cœur de la ville', Village: 'dans un village plein de charme', Remote: 'loin de tout' }[s] || 'dans un cadre superbe' : { Beach: 'right by the beach', Island: 'on the island', Mountain: 'up in the mountains', City: 'in the heart of the city', Village: 'in a charming village', Remote: 'tucked away from it all' }[s] || 'in a beautiful setting';
  const close = fr ? { Beach: 'Votre équipe travaille le matin et se baigne après le déjeuner.', Island: 'Le soleil, la mer et assez d\'espace pour bien travailler ensemble.', Mountain: 'Idéal pour des sessions concentrées et de belles marches.', City: 'Parfait si votre équipe aime bien manger et sortir le soir.', Village: 'Calme et intimiste, parfait pour réfléchir et partager de longs dîners.', Remote: 'Un vrai break pour se déconnecter et revenir avec des idées claires.' }[s] || 'Une très bonne base pour bien travailler et profiter de la destination.' : { Beach: 'Your team works in the morning and is in the sea after lunch.', Island: 'Sun, sea and plenty of space to work well together.', Mountain: 'Perfect for focused sessions and long walks to clear the head.', City: 'Great if your team loves good food and evenings out after the sessions.', Village: 'Quiet and intimate, made for big thinking and long dinners together.', Remote: 'A real reset to unplug and come back with clear ideas.' }[s] || 'A great base to work well together and enjoy the destination.';
  const size = h.rooms ? (fr ? ` avec ${h.rooms} chambres` : ` with ${h.rooms} rooms`) : ''; const meet = h.mc ? (fr ? ` et un espace de réunion jusqu'à ${h.mc} personnes` : ` and a meeting space for up to ${h.mc} people`) : '';
  if (s === 'City' && area) return fr ? `Un ${type} au cœur de ${area}${size}${meet}. ${close}` : `${A} ${type} in the heart of ${area}${size}${meet}. ${close}`;
  return fr ? `Un ${type} ${where}${area ? ' près de ' + area : ''}${size}${meet}. ${close}` : `${A} ${type} ${where}${area ? ' near ' + area : ''}${size}${meet}. ${close}`;
}
function newPR(keys) {
  const B = getBrief();
  return { company: B.client || '', contact: '', email: '', lang: 'en', pax: B.pax || '', ci: B.ci || '', co: B.co || '', sgl: B.sgl || '', dbl: B.dbl || '', cnt: { bf: '', lu: '', di: '', mtg: '', cb: '' }, flight_from: '', flight_pp: '', trf_pp: '', extras: [], margin: 15, names: false, intro: '', note: '', recWhy: '', rec: '', opts: keys.slice(0, 3).map(mkOpt) };
}
async function openProposal() {
  const p = S.pj; if (!p || !p.data.keys.length) { toast('Add hotels to the project first'); return; }
  const d = $('#proposal'); d.innerHTML = '<div class="sbody"><div class="skel"></div></div>'; openSheet('proposal');
  (await Promise.all(p.data.keys.map(getHotel))).forEach(h => h && (PH[h.k] = h));
  (await Promise.all(p.data.acts.map(getAct))).forEach(a => a && (PA[a.k] = a));
  PR = p.data.pr || newPR(p.data.keys.filter(k => PH[k]));
  if (p.contact_id && (!PR.contact || !PR.email)) { const { data: c } = await sb.from('contacts').select('name,email,lang').eq('id', p.contact_id).maybeSingle(); if (c) { PR.contact = PR.contact || c.name || ''; PR.email = PR.email || c.email || ''; if (!p.data.pr && c.lang === 'fr') PR.lang = 'fr'; } }
  if (!PR.company) PR.company = p.client_name || ''; if (!PR.pax && p.pax) PR.pax = p.pax; if (!PR.ci && p.arrival) PR.ci = p.arrival; if (!PR.co && p.departure) PR.co = p.departure;
  PR.opts = PR.opts.filter(o => PH[o.k]);
  if (!PR.opts.length) PR.opts = p.data.keys.filter(k => PH[k]).slice(0, 3).map(mkOpt);
  p.data.pr = PR; drawProposal();
}
function prSave() { if (!S.pj || !PR) return; S.pj.data.pr = PR; const r = PR.opts.length ? calc(PR, PR.opts[recIdx(PR)]) : null; S.pj._total = r ? r.sell : null; S.pj._net = r ? Math.round(r.net) : null; saveProject(); }
function getP(o, path) { return path.split('.').reduce((a, k) => a == null ? '' : a[k], o) ?? ''; }
function setP(o, path, v) { const ks = path.split('.'); let a = o; ks.slice(0, -1).forEach(k => a = a[k]); a[ks[ks.length - 1]] = v; }
function drawProposal() {
  const p = PR, n = nightsOf(p), d = $('#proposal'), pj = S.pj;
  const inp = (path, label, type = 'text', ph = '', cls = '') => `<label class="${cls}">${label}<input data-p="${path}" type="${type}" step="any" placeholder="${esc(ph)}" value="${esc(getP(p, path))}"></label>`;
  const pool = pj.data.keys.filter(k => PH[k] && !p.opts.some(o => o.k === k));
  const acts = pj.data.acts.filter(k => PA[k]);
  d.innerHTML = `<div class="shead"><h3>Quote · ${esc(pj.name)}</h3><span class="sub" id="prSaved"></span><button class="x" data-x>✕</button></div><div class="sbody">
  <div class="steps"><span class="on">1 Brief</span><span>2 Venues & prices</span><span>3 Send</span></div>
  <div class="form"><h6>Client</h6>${inp('company', 'Company / group name *')}${inp('contact', 'Contact name')}${inp('email', 'Client email', 'email')}<label>Language<select data-p="lang"><option value="en">English</option><option value="fr">Français</option></select></label>
  <h6>Group & dates</h6>${inp('pax', 'Number of people *', 'number')}${inp('ci', 'Check-in *', 'date')}${inp('co', 'Check-out *', 'date')}<div></div>${inp('sgl', 'Single rooms', 'number')}${inp('dbl', 'Double / twin rooms', 'number')}
  <h6>Programme ${n ? `<span class="sub">· ${n} nights · pre-filled from the dates, change any value</span>` : ''}</h6>${inp('cnt.bf', 'Breakfasts (days)', 'number', String(n || ''))}${inp('cnt.lu', 'Lunches (days)', 'number', String(Math.max(n - 1, 0) || ''))}${inp('cnt.di', 'Dinners (nights)', 'number', String(n || ''))}${inp('cnt.mtg', 'Meeting room (days)', 'number', String(Math.max(n - 1, 0) || ''))}${inp('cnt.cb', 'Coffee breaks per person', 'number', String(Math.max(n - 1, 0) || ''))}${inp('margin', 'Default margin %', 'number')}
  <h6>Travel & extras (same for every option)</h6>${inp('flight_from', 'Flights from', 'text', 'e.g. Paris CDG')}${inp('flight_pp', 'Flight cost pp (net, return)', 'number')}${inp('trf_pp', 'Transfer pp if venue has none', 'number')}<div></div>
  ${p.extras.map((e, i) => e.act ? `${inp('extras.' + i + '.l', '🎯 Activity (shown to client)')}${inp('extras.' + i + '.ppc', 'Activity net € per person', 'number')}` : `${inp('extras.' + i + '.l', 'Extra ' + (i + 1) + ' (label shown to client)', 'text', 'e.g. Sunset boat trip')}${inp('extras.' + i + '.c', 'Extra ' + (i + 1) + ' total cost (net)', 'number')}`).join('')}
  ${acts.length ? `<div class="full"><div class="sub" style="margin-bottom:6px">Activities in this project (click to include):</div><div class="chips">${acts.map(k => `<span class="chip ${p.extras.some(e => e.act === k) ? 'on' : ''}" data-pact="${esc(k)}">${esc(PA[k].n)}${PA[k].price ? ' · ' + esc(PA[k].price) : ''}</span>`).join('')}</div></div>` : ''}
  <div class="full"><button class="btn alt" id="prAddX">+ Add extra line</button></div></div>
  <h6 class="secth">Venue options: net costs in EUR (pre-filled from each hotel's rate card)</h6>
  <div class="opts" id="prOpts"></div>
  ${pool.length && p.opts.length < MAXO ? `<div class="btnrow"><select id="prAdd" class="inp" style="width:auto"><option value="">+ Add another option from this project…</option>${pool.map(k => `<option value="${esc(k)}">${esc(PH[k].n)}</option>`).join('')}</select></div>` : ''}
  <div class="form"><h6>Presentation</h6><label>Venue names shown to the client<select data-p="names"><option value="false">Client-facing names (recommended)</option><option value="true">Real hotel names</option></select></label><div></div>
  <label class="full">Why you recommend your pick (one or two sentences)<textarea data-p="recWhy" rows="2" placeholder="${esc(p.lang === 'fr' ? 'C\'est celle qui coche le plus de cases par rapport à ce que vous m\'avez décrit, avec le meilleur rapport qualité prix.' : 'It ticks the most boxes from what you told me, with the best value for your budget.')}">${esc(p.recWhy || '')}</textarea></label>
  <label class="full">Intro text in the proposal (optional)<textarea data-p="intro" rows="2" placeholder="${esc(PT[p.lang].intro)}">${esc(p.intro)}</textarea></label>
  <label class="full">Note under the prices (optional)<input data-p="note" value="${esc(p.note || '')}" placeholder="${p.lang === 'fr' ? 'Estimation selon les disponibilités actuelles. Prix final confirmé à la réservation.' : 'Estimate based on current availability. Final price confirmed at booking.'}"></label></div>
  <h6 class="secth">Send</h6>
  <div class="btnrow"><a class="btn alt" id="prPrev" href="#" target="_blank" rel="noopener">👁 Preview proposal</a><button class="btn hot" id="prSend">✉ Email the proposal to the client</button><button class="btn alt" id="prCopy">Copy client link</button><button class="btn alt" id="prNotify">✉ Tell the ${p.opts.length} venue${p.opts.length > 1 ? 's' : ''} they're quoted</button><button class="btn alt" id="prVer">Save as version</button></div>
  <div id="prNote"></div><div id="prMail"></div>
  <div class="note">The client gets a branded web proposal (destination, activities, each venue with photos, package and one all-in price per option, rounded up to the next €10) with a Download PDF button. Net costs and margins never leave this page. You'll see in “Projects” when the client opens it.</div>
  </div>`;
  bindDrawerIn(d);
  $('[data-p="lang"]', d).value = p.lang; $('[data-p="names"]', d).value = String(!!p.names);
  $$('[data-p]', d).forEach(el => el[el.tagName === 'SELECT' || el.type === 'date' ? 'onchange' : 'oninput'] = () => {
    let v = el.value; if (el.dataset.p === 'names') v = v === 'true'; setP(p, el.dataset.p, v); prSave();
    if (['ci', 'co', 'lang', 'names'].includes(el.dataset.p)) drawProposal(); else { drawOpts(); refreshLink(); }
  });
  $('#prAddX', d).onclick = () => { p.extras.push({ l: '', c: '' }); prSave(); drawProposal(); };
  $$('[data-pact]', d).forEach(ch => ch.onclick = () => { const k = ch.dataset.pact, a = PA[k], i = p.extras.findIndex(e => e.act === k); if (i >= 0) p.extras.splice(i, 1); else { const m = String(a.price || '').match(/(\d[\d.,]*)/); p.extras.push({ act: k, l: a.n, ppc: m ? m[1].replace(',', '') : '' }); } prSave(); drawProposal(); });
  $('#prAdd', d) && ($('#prAdd', d).onchange = e => { if (!e.target.value) return; p.opts.push(mkOpt(e.target.value)); prSave(); drawProposal(); });
  $('#prCopy', d).onclick = async () => { if (!check()) return; const l = await clientLink(); copyText(l, 'Client link copied'); markSent('Link copied', l); };
  $('#prSend', d).onclick = showClientMail;
  $('#prNotify', d).onclick = () => { if (!check()) return; const B = getBrief(); Object.assign(B, { client: p.company, pax: p.pax, ci: p.ci, co: p.co }); putBrief(B); openMailer(p.opts.map(o => o.k), 'hotel', 'quotedc'); };
  $('#prVer', d).onclick = async () => { if (!check()) return; await addVersion('Saved version', await clientLink()); toast('Version saved'); };
  drawOpts(); refreshLink();
}
function drawOpts() {
  const p = PR, box = $('#prOpts'); if (!box) return; const ri = recIdx(p), admin = S.me.role === 'admin';
  box.innerHTML = p.opts.map((o, i) => {
    const h = PH[o.k], r = calc(p, o), dgo = DG().find(x => x[0] === o.dg);
    return `<div class="opt ${i === ri ? 'rec' : ''}">
    <div class="ohead"><span>OPTION ${i + 1}${i === ri ? ' · ★ PICK' : ''}</span>${p.opts.length > 1 ? `<button class="rm" data-rmo="${i}" title="Remove option">✕</button>` : ''}</div>
    <div class="ophoto" style="${bg(cover(h.vp))}"></div>
    <b>${esc(h.n)}</b><div class="sub">${esc(locs(h))}${h.vp ? '' : ' · <span class="warnc">no venue page</span>'}</div>
    ${h.vt && !p.names ? `<div class="sub">Client sees: <i>${esc(h.vt)}</i></div>` : ''}
    <div class="row2" style="margin:8px 0"><select data-odg="${i}" title="Destination guide used in the web proposal"><option value="">No destination guide</option>${dgo ? `<option value="${esc(dgo[0])}" selected>${esc(dgo[1])} · ${esc(dgo[3])}</option>` : ''}<option value="__pick">Choose…</option></select><input data-odn="${i}" value="${esc(o.dn || '')}" placeholder="${esc(guideName(o.dg, p.lang) || areaName(h) || 'Destination name')}" title="Destination name shown to the client"></div>
    ${hasRates(h) && h.rc ? `<details class="rcinfo"><summary>Rates on file</summary>${rcHTML(h.rc)}</details>` : ''}
    <div class="rcf">${RCF.map(([f, l]) => `<label class="${f === 'rc_mg' ? 'mg' : ''}"><span>${l}</span><input data-o="${i}" data-f="${f}" type="number" step="any" value="${esc(o.c[f])}" placeholder="${f === 'rc_mg' ? esc(p.margin) : ''}"></label>`).join('')}</div>
    <div class="calc">${r.L.filter(x => x[1]).map(x => `<div><span>${esc(x[0])}</span><span>${fmtE(x[1])}</span></div>`).join('') || '<span class="sub">Enter dates, people and prices</span>'}
    <div class="tl"><span>Net</span><b>${fmtE(r.net)}</b></div><div class="sell"><span>Client price (+${r.mg}%)</span><b>${fmtE(r.sell)}</b></div><div class="sub" style="display:flex;justify-content:space-between"><span>per person</span><span>${fmtE(r.pp)}</span></div></div>
    <label class="sub" style="display:block;margin-top:8px">Pitch shown to the client<textarea data-pitch="${i}" rows="4">${esc(o.pitch || autoPitch(h, p.lang))}</textarea></label>
    <label class="pick"><input type="radio" name="prrec" data-rec="${i}" ${i === ri ? 'checked' : ''}> ★ My pick for the client</label>
    ${admin ? `<button class="btn alt small" data-saverc="${i}">Save these prices to the hotel</button>` : ''}
    </div>`;
  }).join('');
  $$('[data-rmo]', box).forEach(b => b.onclick = () => { p.opts.splice(+b.dataset.rmo, 1); if (+p.rec >= p.opts.length) p.rec = ''; prSave(); drawProposal(); });
  $$('[data-odg]', box).forEach(el => el.onchange = () => { const o = p.opts[+el.dataset.odg]; if (el.value === '__pick') { pickGuide(o); return; } o.dg = el.value; prSave(); drawOpts(); refreshLink(); });
  $$('[data-odn]', box).forEach(el => el.oninput = () => { p.opts[+el.dataset.odn].dn = el.value; prSave(); refreshLink(); });
  $$('[data-o]', box).forEach(el => el.oninput = () => { p.opts[+el.dataset.o].c[el.dataset.f] = el.value; prSave(); refreshLink(); clearTimeout(drawOpts._t); drawOpts._t = setTimeout(() => { const a = document.activeElement, o = a?.dataset?.o, f = a?.dataset?.f; drawOpts(); if (o != null) { const x = $(`#prOpts [data-o="${o}"][data-f="${f}"]`); x && x.focus(); } }, 600); });
  $$('[data-pitch]', box).forEach(el => el.oninput = () => { p.opts[+el.dataset.pitch].pitch = el.value; prSave(); });
  $$('[data-rec]', box).forEach(el => el.onchange = () => { p.rec = +el.dataset.rec; prSave(); drawOpts(); });
  $$('[data-saverc]', box).forEach(b => b.onclick = async () => {
    const o = p.opts[+b.dataset.saverc], h = PH[o.k], data = { ...h }; delete data.k;
    RCF.forEach(([f]) => { if (o.c[f] === '' || o.c[f] == null) delete data[f]; else data[f] = +o.c[f]; }); if (o.dg) data.dg = o.dg;
    const { error } = await sb.from('hotels').update({ data }).eq('k', o.k); if (error) return toast(errMsg(error));
    delete cache.h[o.k]; PH[o.k] = { ...data, k: o.k }; toast('Prices saved to ' + h.n);
  });
}
function pickGuide(o) {
  const d = $('#guidePick'); const list = DG();
  d.innerHTML = `<div class="card" style="padding:16px;max-width:520px;margin:10vh auto;max-height:70vh;display:flex;flex-direction:column"><b>Destination guide</b><input id="gq" class="inp" placeholder="Search destination or country…" style="margin:8px 0"><div id="gl" style="overflow:auto"></div><div class="btnrow"><button class="btn alt" id="gx">Cancel</button></div></div>`;
  d.hidden = false;
  const paint = q => { q = q.toLowerCase(); $('#gl').innerHTML = list.filter(g => !q || (g[1] + ' ' + g[2] + ' ' + g[3]).toLowerCase().includes(q)).slice(0, 80).map(g => `<div class="sl" data-g="${esc(g[0])}" style="cursor:pointer"><b>${esc(g[1])}</b><span class="sub" style="margin-left:auto">${esc(g[3])}</span></div>`).join(''); $$('#gl [data-g]').forEach(x => x.onclick = () => { o.dg = x.dataset.g; d.hidden = true; prSave(); drawOpts(); refreshLink(); }); };
  paint(''); $('#gq').oninput = e => paint(e.target.value); $('#gq').focus(); $('#gx').onclick = () => { d.hidden = true; drawOpts(); };
}
function check() {
  const p = PR, msg = t => { $('#prNote').innerHTML = `<div class="note err">${t}</div>`; return false; };
  if (!p.company) return msg('Add the company / group name.'); if (!(+p.pax > 0)) return msg('Add the number of people.'); if (!nightsOf(p)) return msg('Add check-in and check-out dates.');
  if (!p.opts.some(o => calc(p, o).sell > 0)) return msg('Enter at least one price for a venue option.');
  if (S.me.role !== 'admin') { const low = p.opts.map((o, i) => [i, calc(p, o)]).filter(([i, r]) => r.sell > 0 && r.mg < SET.margin_floor); if (low.length) return msg(`Margin below the ${SET.margin_floor}% floor on option ${low.map(x => x[0] + 1).join(', ')}. Raise the margin or ask the admin.`); }
  $('#prNote').innerHTML = ''; return true;
}
const actCache = {};
async function actsNear(country, inProjKeys) {
  const mine = inProjKeys.map(k => PA[k]).filter(a => a && a.c === country);
  let list = mine;
  if (list.length < 6 && country) {
    if (!actCache[country]) { const { data } = await sb.rpc('search_activities', { q: '', f: { country }, page: 0 }); actCache[country] = data || []; }
    list = list.concat(actCache[country].filter(a => !list.some(m => m.k === a.k)).map(a => ({ n: a.name, dur: a.duration, cap: a.capacity, d: '', cat: a.category })));
  }
  const emo = a => { const t = (a.n + ' ' + (a.cat || '')).toLowerCase(); return /surf|kayak|sail|boat|snorkel|paddle|dive|swim/.test(t) ? '🌊' : /wine|tasting|food|cook|chef|olive/.test(t) ? '🍷' : /yoga|spa|wellness|massage/.test(t) ? '🧘' : /hike|bike|horse|nature|forest|mountain|jeep|buggy/.test(t) ? '🌿' : /art|paint|pottery|workshop|music|culture/.test(t) ? '🎨' : /tour|walk|city|guided/.test(t) ? '🧭' : '🤝'; };
  return list.slice(0, 6).map(a => ({ n: a.n, du: a.dur && a.dur !== 'TBD' ? String(a.dur) : '', cp: a.cap && a.cap !== 'TBD' ? String(a.cap) : '', d: String(a.d || '').slice(0, 115), e: emo(a) }));
}
async function propPayload() {
  const p = PR, lang = p.lang, me = S.me;
  const opts = p.opts.map(o => { const h = PH[o.k], r = calc(p, o); return { s: (h.vp || '').replace(/\/$/, '').split('/venues/')[1] || '', t: h.vt || h.n, h: p.names ? h.n : undefined, loc: locs(h), r: h.rooms, m: h.mr, mc: h.mc, bd: h.beds, st: setsOf(h).join(' · '), ty: h.ty, v: h.vi || [], in: includesOf(p, o, r, lang), T: r.sell, P: Math.round(r.pp), u: h.vp, d: o.dg || '', dn: (o.dg && !(o.dn || '').trim()) ? '' : optDest(o, lang) }; });
  const ds = [];
  for (let i = 0; i < opts.length; i++) { const o = opts[i]; let g = ds.find(x => x.d === o.d && x.dn === o.dn); if (!g) { g = { d: o.d, dn: o.dn, c: PH[p.opts[i].k].c }; ds.push(g); } }
  for (const g of ds) { g.x = await actsNear(g.c, S.pj.data.acts); delete g.c; }
  return { l: lang, c: p.company, x: +p.pax, a: p.ci, b: p.co, ds, i: p.intro || PT[lang].intro, n: p.note || '', s: { n: me.full_name, t: lang === 'fr' ? (me.title_fr || me.title) : me.title, e: me.sig_email || me.email, p: me.phone }, o: opts };
}
async function payloadHash() {
  const j = JSON.stringify(await propPayload()); const s = new Blob([j]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const b = new Uint8Array(await new Response(s).arrayBuffer()); let bin = ''; b.forEach(c => bin += String.fromCharCode(c));
  return '#d=' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const clientLink = async () => PROP_URL + '?o=' + S.pj.public_token + (await payloadHash());
function refreshLink() { clearTimeout(refreshLink._t); refreshLink._t = setTimeout(async () => { const a = $('#prPrev'); if (!a) return; try { a.href = PROP_URL + (await payloadHash()); } catch { } }, 300); }
async function addVersion(kind, link) { const p = S.pj; p.data.versions = p.data.versions || []; const last = p.data.versions[p.data.versions.length - 1]; if (!last || last.link !== link) p.data.versions.push({ kind, link, at: Date.now() }); p._link = link; prSave(); await saveProject(p, true); }
async function markSent(kind, link) {
  const p = S.pj; await addVersion(kind, link);
  if (p.status === 'draft') { const { error } = await sb.from('offers').update({ status: 'sent', sent_at: new Date().toISOString(), link }).eq('id', p.id); if (!error) { p.status = 'sent'; p.sent_at = new Date().toISOString(); } }
  if (['new', 'contacted', 'qualified'].includes(p.stage || 'new')) { const fu = bizDays(2); await sb.from('offers').update({ stage: 'proposal', next_action: 'Follow up on the proposal', next_action_at: fu }).eq('id', p.id); p.stage = 'proposal'; p.next_action_at = fu; await sb.from('tasks').insert({ offer_id: p.id, title: 'Follow up on the proposal', due_at: fu }); }
  await logEvent(p.id, 'email', kind + ' (proposal)');
}
function clientMail(link) {
  const p = PR, lang = p.lang, fr = lang === 'fr', first = (p.contact || '').trim().split(/\s+/)[0], n = nightsOf(p);
  const fd = d => new Date(d + 'T12:00').toLocaleDateString(fr ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' });
  const e = esc, nodash = s => String(s || '').replace(/\s[–—-]\s/g, ', ');
  const dests = destList(p, lang), multi = dests.length > 1, ri = recIdx(p), N = p.opts.length, hasFl = +p.flight_pp > 0;
  const NW = ({ en: ['no', 'one', 'two', 'three', 'four', 'five', 'six'], fr: ['aucune', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six'] })[lang][N] || String(N);
  const FR_PREP = { algarve: 'en', crete: 'en', acores: 'aux', pouilles: 'dans les', cyclades: 'dans les', peloponnese: 'dans le' };
  const parts = dests.map(x => fr ? `${FR_PREP[x.dg] || 'à'} ${x.n}` : x.n); const dj = parts.length < 2 ? (parts[0] || '') : parts.slice(0, -1).join(', ') + (fr ? ' et ' : ' and ') + parts[parts.length - 1]; const dp = dj ? (fr ? dj : 'in ' + dj) : '';
  const call = fr ? 'https://permanentsummervoyages.com/reserver-un-appel/' : 'https://permanentsummervoyages.com/book-a-call/';
  const opts = p.opts.map((o, i) => { const h = PH[o.k], r = calc(p, o), dn = optDest(o, lang), where = [areaName(h), h.c].filter(Boolean).join(', '); return { i, h, r, emo: emoOf(h), title: vname(h, p), pitch: nodash(o.pitch || autoPitch(h, lang)), where: multi && dn && !where.toLowerCase().includes(dn.toLowerCase()) ? dn + ' · ' + where : where }; });
  const why = nodash(p.recWhy || (fr ? 'C\'est celle qui coche le plus de cases par rapport à ce que vous m\'avez décrit, avec le meilleur rapport qualité prix.' : 'It ticks the most boxes from what you told me, with the best value for your budget.'));
  const T = fr ? { subj: `Votre séminaire${dp ? ' ' + dp : ''} : ${N} option${N > 1 ? 's' : ''} pour ${p.company}`, hi: `Bonjour${first ? ' ' + first : ''},`, intro: `Merci encore pour notre échange. Comme promis, j'ai sélectionné ${NW} option${N > 1 ? 's' : ''} pour votre équipe${dp ? ' ' + dp : ''} : ${p.pax} personnes, du ${fd(p.ci)} au ${fd(p.co)} (${n} nuit${n > 1 ? 's' : ''}).`, incl: `Chaque prix est tout compris : hébergement, repas, salle de réunion${hasFl ? ', vols' : ''} et toute l'organisation, avec un seul interlocuteur du début à la fin. Les lieux sont disponibles à ces dates, mais les chambres ne sont pas encore bloquées, donc plus vite nous choisissons, plus c'est simple de les sécuriser.`, btn: 'Voir votre proposition complète', opt: 'Option', all: 'tout compris', pp: 'par personne', see: 'Voir le lieu', pick: 'Mon conseil', pickTag: 'mon conseil', next: `Si cela vous convient, répondez simplement avec l'option qui vous plaît et je confirme tout de suite les disponibilités avec le lieu. On peut aussi ajuster les dates, les chambres ou les repas, ou en parler rapidement par téléphone`, callTxt: 'ici', bye: 'À très vite,' }
    : { subj: `Your team retreat${dp ? ' ' + dp : ''}: ${N} option${N > 1 ? 's' : ''} for ${p.company}`, hi: `Hi${first ? ' ' + first : ''},`, intro: `Thanks again for your time on the call. As promised, I've put together ${NW} option${N > 1 ? 's' : ''} for your team${dp ? ' ' + dp : ''}: ${p.pax} people, ${fd(p.ci)} to ${fd(p.co)} (${n} night${n > 1 ? 's' : ''}).`, incl: `Every price below is all in: rooms, meals, meeting room${hasFl ? ', flights' : ''} and all the planning, with one point of contact from start to finish. The venues have availability on your dates but rooms aren't on hold yet, so the sooner we pick one, the easier it is to secure it.`, btn: 'View your full proposal', opt: 'Option', all: 'all in', pp: 'per person', see: 'See the venue', pick: 'My recommendation', pickTag: 'my recommendation', next: `If it works for you, just reply with the option you prefer and I'll confirm availability with the venue straight away. Happy to adjust dates, rooms or meals too, or to jump on a quick call`, callTxt: 'here', bye: 'Talk soon,' };
  const me = S.me, t = fr ? (me.title_fr || me.title) : me.title;
  const sig = [me.full_name, (t ? t + ' · ' : '') + 'Permanent Summer Voyages', me.phone, me.sig_email || me.email].filter(Boolean);
  const firstName = (me.full_name || '').split(' ')[0]; const colon = fr ? ' :' : ':';
  const P = (x, st) => `<p style="margin:0 0 16px${st || ''}">${x}</p>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;max-width:620px">${P(e(T.hi))}${P(e(T.intro))}${P(e(T.incl))}${P(`👉 <a href="${e(link)}"><b>${e(T.btn)}</b></a>`, ';margin-bottom:24px')}
  ${opts.map(o => P(`<b>${o.emo} ${e(T.opt)} ${o.i + 1}${colon} ${e(o.title)}</b>${o.i === ri ? ` (${e(T.pickTag)})` : ''}<br>📍 ${e(o.where)}<br>${e(o.pitch)}<br><b>${fmtE(o.r.sell)}</b> ${e(T.all)}, ${fmtE(o.r.pp)} ${e(T.pp)}${o.h.vp ? ` · <a href="${e(o.h.vp)}">${e(T.see)}</a>` : ''}`, ';margin-bottom:22px')).join('')}
  ${P(`<b>${e(T.pick)}${colon}</b> ${e(fr ? `l'option ${ri + 1}, ${opts[ri].title}.` : `option ${ri + 1}, ${opts[ri].title}.`)} ${e(why)}`)}${P(`${e(T.next)} <a href="${call}">${e(T.callTxt)}</a>.`)}${P(`${e(T.bye)}<br>${e(firstName)}`)}${P(sig.map(e).join('<br>'), ';font-size:13px;opacity:.75')}</div>`;
  const text = [T.hi, '', T.intro, '', T.incl, '', T.btn + ': ' + link, '', ...opts.flatMap(o => [`${o.emo} ${T.opt} ${o.i + 1}${colon} ${o.title}${o.i === ri ? ' (' + T.pickTag + ')' : ''}`, '📍 ' + o.where, o.pitch, `${fmtE(o.r.sell)} ${T.all}, ${fmtE(o.r.pp)} ${T.pp}${o.h.vp ? ' · ' + T.see + ': ' + o.h.vp : ''}`, '']), `${T.pick}${colon} ${fr ? "l'option" : 'option'} ${ri + 1}, ${opts[ri].title}. ${why}`, '', `${T.next}: ${call}`, '', T.bye, firstName, '', ...sig].join('\n');
  return { subj: T.subj, body: text, html };
}
async function showClientMail() {
  if (!check()) return;
  const link = await clientLink(), m = clientMail(link), to = emailsOf(PR.email), box = $('#prMail');
  box.innerHTML = `<div class="mailprev"><div class="sub">To: <b>${esc(to.join(', ') || 'add the client email above')}</b><br>Subject: <b>${esc(m.subj)}</b></div><div class="mbody">${m.html}</div>
  <div class="btnrow"><button class="btn hot" id="cmCopy">1. Copy formatted email</button><button class="btn sea" id="cmGmail">2. Open Gmail compose</button><button class="btn alt" id="cmMailto">Open in my email app</button><button class="btn alt" id="cmClose">Close</button></div>
  <div class="note">Best result: click 1, then 2, and paste into the Gmail message (Ctrl/Cmd+V) to keep the formatting and links. The email app button sends plain text.</div></div>`;
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('#cmCopy').onclick = () => copyHtml(m.html, m.body, 'Formatted email copied: paste it into your message');
  $('#cmGmail').onclick = async () => { window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to.join(',')) + '&su=' + encodeURIComponent(m.subj), '_blank', 'noopener'); await markSent('Emailed to client', link); logClient(m, to); };
  $('#cmMailto').onclick = async () => { location.href = 'mailto:' + to.join(',') + '?subject=' + encodeURIComponent(m.subj) + '&body=' + encodeURIComponent(m.body); await markSent('Emailed to client', link); logClient(m, to); };
  $('#cmClose').onclick = () => box.innerHTML = '';
}
function logClient(m, to) { sb.from('email_log').insert({ offer_id: S.pj.id, target_k: 'client', target_name: PR.company, tpl: 'proposal', subject: m.subj, recipients: to.join(', ') }); toast('Marked as sent. You will see when the client opens it.'); }

/* ================= PROJECTS LIST ================= */
async function loadPeople() {
  if (S.me.role !== 'admin') return;
  const { data } = await sb.from('profiles').select('id,full_name,email,role,active');
  S.people = Object.fromEntries((data || []).map(p => [p.id, p]));
}
async function viewOffers() {
  const admin = S.me.role === 'admin';
  $('#view').innerHTML = `<div class="page"><h2>${admin ? 'All projects & offers' : 'My projects & offers'}</h2>
  <div class="btnrow">${admin ? '<select id="oAgent" class="inp" style="width:auto"><option value="">All freelancers</option></select>' : ''}
  <select id="oSt" class="inp" style="width:auto"><option value="">All statuses</option><option value="draft">Draft</option><option value="sent">Sent</option><option value="viewed">Opened by client</option><option value="won">Won</option><option value="lost">Lost</option></select>
  <button class="btn sea" id="oNew" style="margin-left:auto">+ New project</button></div><div id="olist"><div class="skel"></div></div></div>`;
  $('#oNew').onclick = async () => { openNewLead(); return; const n = ''; await newProject(n.trim() || 'New project'); openPanel(); };
  await loadPeople();
  if (admin) $('#oAgent').innerHTML += Object.values(S.people).map(p => `<option value="${p.id}">${esc(p.full_name || p.email)}</option>`).join('');
  const { data, error } = await sb.from('offers').select('id,owner,name,client_name,status,total,currency,view_count,last_viewed_at,created_at,sent_at,link,data').order('updated_at', { ascending: false }).limit(1000);
  if (error) { $('#olist').innerHTML = `<div class="empty">${esc(errMsg(error))}</div>`; return; }
  const rows0 = data || [];
  const paint = () => {
    const ag = admin ? $('#oAgent').value : '', st = $('#oSt').value;
    const rows = rows0.filter(o => (!ag || o.owner === ag) && (!st || o.status === st));
    $('#olist').innerHTML = rows.length ? `<table class="list"><tr><th>Updated</th>${admin ? '<th>Freelancer</th>' : ''}<th>Project</th><th>Client</th><th>Hotels</th><th>Quote</th><th>Status</th><th>Client views</th><th></th></tr>
    ${rows.map(o => `<tr class="click" data-o="${o.id}"><td>${fdate(o.created_at)}</td>${admin ? `<td>${esc(S.people[o.owner]?.full_name || S.people[o.owner]?.email || '')}</td>` : ''}<td><b>${esc(o.name || '–')}</b></td><td>${esc(o.client_name || '–')}</td><td>${(o.data?.keys || []).length}</td><td>${o.total ? money(o.total, o.currency) : '–'}</td>
    <td><span class="pill ${o.status}">${o.status === 'viewed' ? 'opened' : o.status}</span></td><td>${o.view_count}${o.last_viewed_at ? `<div class="sub">${ago(o.last_viewed_at)}</div>` : ''}</td>
    <td style="white-space:nowrap">${o.link ? `<button class="btn alt small" data-cp="${esc(o.link)}">Link</button> ` : ''}${o.status !== 'draft' ? `<button class="btn alt small" data-won="${o.id}">Won</button> <button class="btn alt small" data-lost="${o.id}">Lost</button>` : ''}</td></tr>`).join('')}</table>`
      : '<div class="empty">No project yet. Create one, add hotels with “+ Project”, then build the quote.</div>';
    $$('#olist [data-o]').forEach(tr => tr.onclick = e => { if (e.target.closest('button')) return; const o = S.projects.find(x => x.id === tr.dataset.o); if (o) { setActive(o); openPanel(); } else toast('Open it from the freelancer\'s account'); });
    $$('#olist [data-won]').forEach(b => b.onclick = () => setStatus(b.dataset.won, 'won'));
    $$('#olist [data-lost]').forEach(b => b.onclick = () => setStatus(b.dataset.lost, 'lost'));
    $$('#olist [data-cp]').forEach(b => b.onclick = () => copyText(b.dataset.cp, 'Client link copied'));
  };
  if (admin) $('#oAgent').onchange = paint; $('#oSt').onchange = paint; paint();
}
async function setStatus(id, status) {
  const { error } = await sb.from('offers').update({ status, closed_at: new Date().toISOString() }).eq('id', id);
  if (error) return toast(errMsg(error)); const p = S.projects.find(x => x.id === id); if (p) p.status = status; toast('Marked ' + status); viewOffers();
}

/* ================= MY SIGNATURE ================= */
function openProfile() {
  const d = $('#drawer'), me = S.me; openSheet('drawer');
  d.innerHTML = `<div class="shead"><h3>My details & signature</h3><button class="x" data-x>✕</button></div><div class="sbody">
  <div class="note">Used in every email template and in the client proposal (your contact block).</div>
  <div class="form"><label class="full">Full name<input data-pf="full_name" value="${esc(me.full_name)}"></label><label>Title (EN)<input data-pf="title" value="${esc(me.title)}" placeholder="Travel advisor"></label><label>Title (FR)<input data-pf="title_fr" value="${esc(me.title_fr)}" placeholder="Conseiller voyages"></label>
  <label>Phone<input data-pf="phone" value="${esc(me.phone)}" placeholder="+351 …"></label><label>Email shown to clients<input data-pf="sig_email" value="${esc(me.sig_email)}" placeholder="${esc(me.email)}"></label></div>
  <div class="btnrow"><button class="btn sea" id="pfSave">Save</button><button class="btn alt" id="pfPw">Change password</button></div></div>`;
  bindDrawerIn(d);
  $('#pfSave').onclick = async () => { const o = {}; $$('[data-pf]', d).forEach(el => o[el.dataset.pf] = el.value.trim()); const { error } = await sb.rpc('set_my_profile', { p: o }); if (error) return toast(errMsg(error)); Object.assign(S.me, o); toast('Saved'); closeSheets(); };
  $('#pfPw').onclick = () => { mustSetPassword = true; renderSetPassword(); };
}

/* ================= BACK OFFICE: CRM, DEALS, CONTRACTS, PAYMENTS, PLANNING, HUB ================= */
const STAGES = [['new', 'New lead'], ['contacted', 'Contacted'], ['qualified', 'Qualified'], ['proposal', 'Proposal sent'], ['negotiation', 'Negotiation'], ['contract', 'Contract'], ['won', 'Won'], ['nurture', 'Nurture'], ['lost', 'Lost'], ['planning', 'Planning'], ['live', 'Live'], ['closed', 'Closed']];
const STAGE_L = Object.fromEntries(STAGES);
const SALES_STAGES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'contract', 'won'];
const DELIVERY = ['won', 'planning', 'live', 'closed'];
const OPEN_STAGES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'contract'];
const PROB = { new: .1, contacted: .15, qualified: .25, proposal: .4, negotiation: .6, contract: .8, won: 1 };
const SOURCES = ['Personal network', 'LinkedIn', 'Referral', 'Event', 'Cold email', 'Phone', 'Inbound website', 'Other'];
const LOST = ['Price', 'Dates / availability', 'Chose a competitor', 'No budget', 'Project cancelled', 'No answer', 'Other'];
const PSV_SITE = 'https://permanentsummervoyages.com/';
const isPl = () => ['admin', 'planner'].includes(S.me.role);
const isAdm = () => S.me.role === 'admin';
const SET = { commission_rate: .3, margin_floor: 15, company: {} };
async function loadSettings() { const { data } = await sb.from('app_settings').select('key,value'); (data || []).forEach(r => SET[r.key] = r.value); SET.commission_rate = +SET.commission_rate || .3; SET.margin_floor = +SET.margin_floor || 15; }
const dIso = d => { if (!d) return ''; const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const bizDays = n => { const x = new Date(); x.setHours(10, 0, 0, 0); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x.toISOString(); };
const daysTo = d => d ? Math.ceil((new Date(d + (String(d).length === 10 ? 'T12:00' : '')) - Date.now()) / 864e5) : null;
const nameOf = id => S.people[id]?.full_name || S.people[id]?.email || (id === S.me.id ? (S.me.full_name || 'Me') : '');
async function loadAllPeople() { const { data } = await sb.from('profiles').select('id,full_name,email,role,active,phone,sig_email'); S.people = Object.fromEntries((data || []).map(p => [p.id, p])); }
async function logEvent(offerId, kind, body) { await sb.from('deal_events').insert({ offer_id: offerId, kind, body }); }
function modal(html, wide) { const d = $('#guidePick'); d.innerHTML = `<div class="mcard ${wide ? 'wide' : ''}">${html}</div>`; d.hidden = false; d.onclick = e => { if (e.target === d) d.hidden = true; }; return d; }
const closeModal = () => { $('#guidePick').hidden = true; };
function ask(title, fields, okLabel = 'Save') {
  return new Promise(res => {
    const f = fields.map((x, i) => `<label class="${x.full ? 'full' : ''}">${esc(x.label)}${x.options ? `<select data-ask="${i}">${x.options.map(o => `<option ${o === x.value ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>` : x.type === 'textarea' ? `<textarea data-ask="${i}" rows="4">${esc(x.value || '')}</textarea>` : `<input data-ask="${i}" type="${x.type || 'text'}" value="${esc(x.value ?? '')}" ${x.type === 'number' ? 'step="any"' : ''}>`}</label>`).join('');
    const d = modal(`<div class="shead"><h3>${esc(title)}</h3><button class="x" data-cx>✕</button></div><div class="sbody"><div class="form">${f}</div><div class="btnrow"><button class="btn sea" id="askOk">${esc(okLabel)}</button><button class="btn alt" data-cx>Cancel</button><span id="askMsg"></span></div></div>`);
    const done = v => { closeModal(); res(v); };
    $$('[data-cx]', d).forEach(b => b.onclick = () => done(null)); d.onclick = e => { if (e.target === d) done(null); };
    const first = $('[data-ask="0"]', d); first && setTimeout(() => first.focus(), 30);
    $('#askOk', d).onclick = () => { const out = {}; let miss = ''; fields.forEach((x, i) => { const v = $(`[data-ask="${i}"]`, d).value.trim(); out[x.k] = v; if (x.req && !v) miss = x.label; }); if (miss) { $('#askMsg', d).innerHTML = `<span class="warnc">${esc(miss)} is required</span>`; return; } done(out); };
    $$('input', d).forEach(i => i.onkeydown = e => { if (e.key === 'Enter') $('#askOk', d).click(); });
  });
}
const val = (r, s) => { const e = $(s, r); return e ? e.value.trim() : ''; };

/* ---------- NEW LEAD ---------- */
function openNewLead(prefill = {}) {
  const d = modal(`<div class="shead"><h3>New lead</h3><button class="x" data-cx>✕</button></div><div class="sbody">
  <div class="form"><h6>Company</h6>
  <label class="full">Company name *<input id="nlCo" value="${esc(prefill.company || '')}" placeholder="e.g. Nordlight"></label><div id="nlTaken" class="full"></div>
  <label>Website / domain<input id="nlDom" placeholder="nordlight.io"></label><label>Industry<input id="nlInd" placeholder="Software, consulting…"></label>
  <label>Country<input id="nlCty"></label><label>City<input id="nlCity"></label>
  <label>Company size<select id="nlSize"><option></option><option>1-10</option><option>11-50</option><option>51-200</option><option>201-1000</option><option>1000+</option></select></label><label>LinkedIn page<input id="nlLi"></label>
  <h6>Contact person</h6>
  <label>Full name *<input id="nlName"></label><label>Role<input id="nlRole" placeholder="CEO, People lead…"></label>
  <label>Email<input id="nlEmail" type="email"></label><label>Phone / WhatsApp<input id="nlPhone" placeholder="+351…"></label>
  <label>LinkedIn profile<input id="nlLip"></label><label>Language<select id="nlLang"><option value="en">English</option><option value="fr">Français</option><option value="pt">Português</option></select></label>
  <h6>Opportunity</h6>
  <label>Source<select id="nlSrc">${SOURCES.map(s => `<option>${s}</option>`).join('')}</select></label><label>Stage<select id="nlStage"><option value="new">New lead (not contacted yet)</option><option value="contacted">Contacted</option><option value="qualified">Qualified (brief known)</option></select></label>
  <label>Guests (estimate)<input id="nlPax" type="number" min="1"></label><label>Budget per person € (estimate)<input id="nlBud" type="number" min="0"></label>
  <label>Arrival (if known)<input id="nlArr" type="date"></label><label>Departure<input id="nlDep" type="date"></label>
  <label class="full">Destination ideas, needs, notes<textarea id="nlNotes" rows="3"></textarea></label>
  <label>Next action *<input id="nlNext" value="Call to qualify" ></label><label>When *<input id="nlNextAt" type="datetime-local" value="${dIso(addDays(new Date(), 1))}T10:00"></label></div>
  <div class="btnrow"><button class="btn hot" id="nlSave">Create lead</button><span id="nlMsg"></span></div></div>`, true);
  $$('[data-cx]', d).forEach(b => b.onclick = closeModal);
  let taken = null;
  const chk = debounce(async () => { const n = val(d, '#nlCo'), dm = val(d, '#nlDom'); if (n.length < 2 && !dm) { $('#nlTaken').innerHTML = ''; taken = null; return; } const { data } = await sb.rpc('company_taken', { p_name: n, p_domain: dm }); taken = data; $('#nlTaken').innerHTML = data ? (data.mine ? `<div class="note">You already own <b>${esc(data.name)}</b>. A new deal will be added to it.</div>` : `<div class="note err"><b>${esc(data.name)}</b> already belongs to ${esc(data.owner || 'another freelancer')}. Leads stay with the person who registered them first.</div>`) : '<div class="note ok">Available</div>'; }, 350);
  $('#nlCo').oninput = chk; $('#nlDom').oninput = chk;
  $('#nlSave').onclick = async () => {
    const co = val(d, '#nlCo'), nm = val(d, '#nlName'), next = val(d, '#nlNext'), nextAt = val(d, '#nlNextAt');
    if (!co || !nm) return $('#nlMsg').innerHTML = '<span class="warnc">Company and contact name are required</span>';
    if (!next || !nextAt) return $('#nlMsg').innerHTML = '<span class="warnc">Set the next action and its date</span>';
    if (taken && !taken.mine) return $('#nlMsg').innerHTML = '<span class="warnc">This company belongs to another freelancer</span>';
    $('#nlSave').disabled = true;
    let companyId;
    if (taken && taken.mine) companyId = taken.id;
    if (!companyId) { const { data, error } = await sb.from('companies').insert({ name: co, domain: val(d, '#nlDom'), website: val(d, '#nlDom'), industry: val(d, '#nlInd'), country: val(d, '#nlCty'), city: val(d, '#nlCity'), size: val(d, '#nlSize'), linkedin: val(d, '#nlLi') }).select().single(); if (error) { $('#nlSave').disabled = false; return $('#nlMsg').innerHTML = `<span class="warnc">${esc(/duplicate|unique/i.test(error.message) ? 'This company already exists in the database' : error.message)}</span>`; } companyId = data.id; }
    const { data: ct, error: e2 } = await sb.from('contacts').insert({ company_id: companyId, name: nm, role: val(d, '#nlRole'), email: val(d, '#nlEmail'), phone: val(d, '#nlPhone'), linkedin: val(d, '#nlLip'), lang: val(d, '#nlLang') }).select().single();
    if (e2) { $('#nlSave').disabled = false; return $('#nlMsg').innerHTML = `<span class="warnc">${esc(e2.message)}</span>`; }
    const pax = num(val(d, '#nlPax')), bud = num(val(d, '#nlBud'));
    const brief = { client: co, pax: pax || '', ci: val(d, '#nlArr'), co: val(d, '#nlDep') };
    const row = { name: `${co}${val(d, '#nlArr') ? ' · ' + new Date(val(d, '#nlArr') + 'T12:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : ''}`, client_name: co, client_email: val(d, '#nlEmail'), company_id: companyId, contact_id: ct.id, stage: val(d, '#nlStage'), source: val(d, '#nlSrc'), pax, value_est: pax && bud ? pax * bud : null, arrival: val(d, '#nlArr') || null, departure: val(d, '#nlDep') || null, next_action: next, next_action_at: new Date(nextAt).toISOString(), data: { ...emptyData(), brief, notes: val(d, '#nlNotes'), budget_pp: bud } };
    const { data: deal, error: e3 } = await sb.from('offers').insert(row).select().single();
    if (e3) { $('#nlSave').disabled = false; return $('#nlMsg').innerHTML = `<span class="warnc">${esc(e3.message)}</span>`; }
    await logEvent(deal.id, 'created', `Lead created (${row.source})${row.data.notes ? ': ' + row.data.notes : ''}`);
    await sb.from('tasks').insert({ offer_id: deal.id, title: next, due_at: row.next_action_at });
    closeModal(); toast('Lead created'); const p = { ...deal, data: { ...emptyData(), ...deal.data } }; S.projects.unshift(p); setActive(p); openDeal(deal.id);
  };
}

/* ---------- TODAY ---------- */
async function viewToday() {
  $('#view').innerHTML = '<div class="page"><div class="skel"></div></div>';
  const since = addDays(new Date(), -2).toISOString(), endToday = new Date(); endToday.setHours(23, 59, 59);
  let dq = sb.from('offers').select('id,name,client_name,stage,next_action,next_action_at,total,value_est,view_count,last_viewed_at,owner,arrival,status').order('next_action_at', { ascending: true, nullsFirst: true }).limit(500);
  if (isPl()) dq = dq.eq('owner', S.me.id);
  const [nt, tk, dl, fin] = await Promise.all([
    sb.from('notifications').select('*').eq('user_id', S.me.id).order('at', { ascending: false }).limit(30),
    sb.from('tasks').select('*').eq('owner', S.me.id).is('done_at', null).order('due_at', { ascending: true }).limit(100),
    dq, myCommission(S.me.id)]);
  const deals = dl.data || [], open = deals.filter(o => OPEN_STAGES.includes(o.stage));
  const due = (tk.data || []).filter(t => !t.due_at || new Date(t.due_at) <= endToday);
  const later = (tk.data || []).filter(t => t.due_at && new Date(t.due_at) > endToday).slice(0, 8);
  const stale = open.filter(o => !o.next_action_at || new Date(o.next_action_at) < new Date());
  const opened = deals.filter(o => o.last_viewed_at && o.last_viewed_at > since);
  const unread = (nt.data || []).filter(n => !n.read_at);
  const pipe = open.reduce((s, o) => s + (+o.value_est || +o.total || 0) * (PROB[o.stage] || 0), 0);
  const wonM = deals.filter(o => ['won', 'planning', 'live', 'closed'].includes(o.stage) && o.total).reduce((s, o) => s + +o.total, 0);
  $('#view').innerHTML = `<div class="page"><div class="btnrow" style="margin-bottom:14px"><h2 style="margin:0">Today, ${esc((S.me.full_name || '').split(' ')[0])}</h2><button class="btn hot" id="tdNew" style="margin-left:auto">+ New lead</button></div>
  <div class="stats"><div><b>${open.length}</b><small>Open deals</small></div><div><b>${money(pipe)}</b><small>Weighted pipeline</small></div><div><b>${money(wonM)}</b><small>Won (all time)</small></div><div><b>${money(fin.earned + fin.pending)}</b><small>My commission (${money(fin.earned)} earned, ${money(fin.paid)} paid)</small></div></div>
  ${unread.length ? `<h3>Alerts <button class="btn alt small" id="tdRead">Mark all read</button></h3>${unread.map(n => `<div class="alert ${n.kind}" data-od="${n.offer_id || ''}"><b>${{ opened: '👀', accepted: '✅', signed: '✍️', client_request: '💬' }[n.kind] || '🔔'}</b> ${esc(n.body)} <small>${ago(n.at)}</small></div>`).join('')}` : ''}
  <div class="cols2"><div>
  <h3>To do today (${due.length})</h3>${due.length ? due.map(t => taskRow(t)).join('') : '<div class="note">Nothing due. Time to add new leads!</div>'}
  ${later.length ? `<h3>Coming up</h3>${later.map(t => taskRow(t)).join('')}` : ''}
  </div><div>
  <h3>Deals needing a next action (${stale.length})</h3>${stale.length ? stale.slice(0, 15).map(o => `<div class="drow" data-od="${o.id}"><b>${esc(o.client_name || o.name)}</b> <span class="pill">${STAGE_L[o.stage]}</span><div class="sub ${o.next_action_at ? 'warnc' : ''}">${o.next_action_at ? 'Overdue: ' + esc(o.next_action || '') + ' (' + fdate(o.next_action_at) + ')' : 'No next action set'}</div></div>`).join('') : '<div class="note ok">Every deal has a planned next step.</div>'}
  <h3>Proposals opened in the last 48 h</h3>${opened.length ? opened.map(o => `<div class="drow" data-od="${o.id}"><b>${esc(o.client_name || o.name)}</b> <span class="sub">opened ${o.view_count}× · last ${ago(o.last_viewed_at)}</span></div>`).join('') : '<div class="note">None yet.</div>'}
  </div></div></div>`;
  $('#tdNew').onclick = () => openNewLead();
  $('#tdRead') && ($('#tdRead').onclick = async () => { await sb.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', S.me.id).is('read_at', null); viewToday(); refreshBell(); });
  $$('#view [data-od]').forEach(x => x.onclick = e => { if (e.target.closest('button,input')) return; x.dataset.od && openDeal(x.dataset.od); });
  bindTasks($('#view'), viewToday);
}
function taskRow(t) { const late = t.due_at && new Date(t.due_at) < new Date(); return `<div class="drow task" data-od="${t.offer_id || ''}"><input type="checkbox" data-tdone="${t.id}"> <span>${esc(t.title)}</span> <small class="${late ? 'warnc' : 'sub'}">${t.due_at ? fdate(t.due_at) + ' ' + new Date(t.due_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : ''}</small></div>`; }
function bindTasks(root, after) { $$('[data-tdone]', root).forEach(c => c.onclick = async e => { e.stopPropagation(); await sb.from('tasks').update({ done_at: new Date().toISOString() }).eq('id', c.dataset.tdone); toast('Done ✓'); after && after(); }); }
async function refreshBell() { const { count } = await sb.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', S.me.id).is('read_at', null); const b = $('#bell'); if (b) { b.textContent = count ? '🔔 ' + count : '🔔'; b.classList.toggle('hot', !!count); } }

/* ---------- PIPELINE ---------- */
async function viewPipeline() {
  $('#view').innerHTML = '<div class="page wide"><div class="skel"></div></div>';
  await loadAllPeople();
  const { data, error } = await sb.from('offers').select('id,owner,name,client_name,stage,total,value_est,next_action,next_action_at,view_count,last_viewed_at,arrival,pax,status,updated_at').order('updated_at', { ascending: false }).limit(1000);
  if (error) return $('#view').innerHTML = `<div class="empty">${esc(errMsg(error))}</div>`;
  const all = data || [], f = S.pf || (S.pf = { owner: isPl() ? '' : S.me.id, q: '' });
  const paint = () => {
    const rows = all.filter(o => (!f.owner || o.owner === f.owner) && (!f.q || (o.name + ' ' + o.client_name).toLowerCase().includes(f.q.toLowerCase())));
    const col = st => { const L = rows.filter(o => o.stage === st); const v = L.reduce((s, o) => s + (+o.total || +o.value_est || 0), 0); return `<div class="kcol" data-st="${st}"><div class="khead">${STAGE_L[st]} <span>${L.length}${v ? ' · ' + money(v) : ''}</span></div>${L.map(o => { const late = o.next_action_at && new Date(o.next_action_at) < new Date(); return `<div class="kcard" draggable="true" data-od="${o.id}"><b>${esc(o.client_name || o.name)}</b><div class="sub">${esc(o.name)}</div><div class="meta">${o.pax ? `<span>${o.pax} pax</span>` : ''}${o.total || o.value_est ? `<span>${money(o.total || o.value_est)}</span>` : ''}${o.view_count ? `<span>👀 ${o.view_count}</span>` : ''}${isPl() ? `<span>${esc(nameOf(o.owner).split(' ')[0])}</span>` : ''}</div><div class="sub ${late || !o.next_action_at ? 'warnc' : ''}">${o.next_action_at ? '→ ' + esc(o.next_action || '') + ' · ' + fdate(o.next_action_at) : '⚠ no next action'}</div></div>`; }).join('')}</div>`; };
    $('#kb').innerHTML = SALES_STAGES.map(col).join('');
    $('#kb2').innerHTML = ['nurture', 'lost'].map(col).join('');
    $$('#view .kcard').forEach(c => { c.onclick = () => openDeal(c.dataset.od); c.ondragstart = e => e.dataTransfer.setData('text', c.dataset.od); });
    $$('#view .kcol').forEach(k => { k.ondragover = e => { e.preventDefault(); k.classList.add('over'); }; k.ondragleave = () => k.classList.remove('over'); k.ondrop = async e => { e.preventDefault(); k.classList.remove('over'); const id = e.dataTransfer.getData('text'); const o = all.find(x => x.id === id); if (!o || o.stage === k.dataset.st) return; const ok = await setStage(id, k.dataset.st, o.stage); if (ok) { o.stage = k.dataset.st; paint(); } }; });
  };
  $('#view').innerHTML = `<div class="page wide"><div class="btnrow"><h2 style="margin:0">Pipeline</h2><input id="pfQ" class="inp" style="width:220px;margin-left:16px" placeholder="Search deals…" value="${esc(f.q)}">${isPl() ? `<select id="pfO" class="inp" style="width:auto"><option value="">Everyone</option>${Object.values(S.people).map(p => `<option value="${p.id}" ${f.owner === p.id ? 'selected' : ''}>${esc(p.full_name || p.email)}</option>`).join('')}</select>` : ''}<button class="btn hot" id="pfNew" style="margin-left:auto">+ New lead</button></div>
  <div class="note">Drag a card to change its stage. Every open deal needs a next action with a date.</div>
  <div class="kanban" id="kb"></div><h3>Nurture & lost</h3><div class="kanban small" id="kb2"></div></div>`;
  $('#pfNew').onclick = () => openNewLead();
  $('#pfQ').oninput = debounce(e => { f.q = e.target.value; paint(); }, 200);
  $('#pfO') && ($('#pfO').onchange = e => { f.owner = e.target.value; paint(); });
  paint();
}
async function setStage(id, st, from) {
  let extra = {};
  if (st === 'lost') { const a = await ask('Why was it lost?', [{ k: 'r', label: 'Reason', options: LOST, value: 'Price' }, { k: 'n', label: 'Details (optional)', full: true }], 'Mark as lost'); if (!a) return false; extra.lost_reason = a.r + (a.n ? ': ' + a.n : ''); extra.status = 'lost'; }
  if (st === 'won') extra.status = 'won';
  if (st === 'nurture') { const a = await ask('Get back in touch later', [{ k: 'd', label: 'Recontact on', type: 'date', value: dIso(addDays(new Date(), 60)), req: true }], 'Move to nurture'); if (!a) return false; extra.next_action = 'Recontact'; extra.next_action_at = new Date(a.d + 'T10:00').toISOString(); }
  const { error } = await sb.from('offers').update({ stage: st, ...extra }).eq('id', id);
  if (error) { toast(errMsg(error)); return false; }
  await logEvent(id, 'stage', `Stage: ${STAGE_L[from] || from} → ${STAGE_L[st]}${extra.lost_reason ? ' (' + extra.lost_reason + ')' : ''}`);
  const p = S.projects.find(x => x.id === id); if (p) Object.assign(p, { stage: st, ...extra });
  toast('Moved to ' + STAGE_L[st]); return true;
}

/* ---------- DEAL SHEET ---------- */
const DTABS = [['ov', 'Overview'], ['sh', 'Shortlist & quote'], ['ct', 'Contract'], ['pay', 'Payments'], ['pl', 'Planning'], ['hub', 'Retreat Hub'], ['tl', 'Timeline']];
let D = null;
async function openDeal(id, tab) {
  const d = $('#deal'); d.innerHTML = '<div class="sbody"><div class="skel"></div></div>'; openSheet('deal');
  const { data: o, error } = await sb.from('offers').select('*').eq('id', id).single();
  if (error || !o) { d.innerHTML = `<div class="sbody"><div class="note err">${esc(errMsg(error) || 'Not found')}</div></div>`; return; }
  o.data = { ...emptyData(), ...(o.data || {}) };
  const [co, ct] = await Promise.all([o.company_id ? sb.from('companies').select('*').eq('id', o.company_id).single() : { data: null }, o.company_id ? sb.from('contacts').select('*').eq('company_id', o.company_id).order('created_at') : { data: [] }]);
  if (!Object.keys(S.people).length) await loadAllPeople();
  D = { o, co: co.data, contacts: ct.data || [], tab: tab || (D && D.o.id === id ? D.tab : 'ov') };
  const p = S.projects.find(x => x.id === id); if (p) Object.assign(p, o); else S.projects.unshift(o);
  if (o.owner === S.me.id || isPl()) setActive(S.projects.find(x => x.id === id));
  drawDeal();
}
function drawDeal() {
  const { o } = D, d = $('#deal');
  d.innerHTML = `<div class="shead"><div style="min-width:0"><h3>${esc(o.client_name || o.name)}</h3><div class="sub">${esc(o.name)} · owner ${esc(nameOf(o.owner))}${o.planner ? ' · planner ' + esc(nameOf(o.planner)) : ''}</div></div>
  <select id="dStage" class="inp" style="width:auto;margin-left:auto">${STAGES.map(([k, l]) => `<option value="${k}" ${o.stage === k ? 'selected' : ''}>${l}</option>`).join('')}</select><button class="x" data-x>✕</button></div>
  <div class="dtabs">${DTABS.map(([k, l]) => `<button class="${D.tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div><div class="sbody" id="dBody"></div>`;
  bindDrawerIn(d);
  $('#dStage', d).onchange = async e => { const from = o.stage; if (await setStage(o.id, e.target.value, from)) { o.stage = e.target.value; drawDeal(); } else e.target.value = from; };
  $$('[data-tab]', d).forEach(b => b.onclick = () => { D.tab = b.dataset.tab; drawDeal(); });
  ({ ov: tabOverview, sh: tabShortlist, ct: tabContract, pay: tabPayments, pl: tabPlanning, hub: tabHub, tl: tabTimeline })[D.tab]($('#dBody', d));
}
async function saveDeal(patch, msg) { const { error } = await sb.from('offers').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', D.o.id); if (error) { toast(errMsg(error)); return false; } Object.assign(D.o, patch); const p = S.projects.find(x => x.id === D.o.id); if (p) Object.assign(p, patch); if (msg) toast(msg); return true; }

function tabOverview(b) {
  const { o, co, contacts } = D, pc = contacts.find(c => c.id === o.contact_id) || contacts[0] || {};
  b.innerHTML = `<div class="cols2"><div>
  <h3 class="mini">Next action</h3><div class="form"><label>What *<input id="ovNext" value="${esc(o.next_action || '')}"></label><label>When *<input id="ovNextAt" type="datetime-local" value="${o.next_action_at ? new Date(new Date(o.next_action_at) - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ''}"></label></div>
  <div class="btnrow">${[['call', '📞 Log call'], ['email', '✉ Log email'], ['whatsapp', '💬 Log WhatsApp'], ['meeting', '🤝 Log meeting'], ['note', '📝 Note']].map(([k, l]) => `<button class="btn alt small" data-log="${k}">${l}</button>`).join('')}</div>
  <h3 class="mini">Write to the client</h3><div class="btnrow"><button class="btn sea" id="ovMail">✉ Email templates</button>${pc.phone ? `<button class="btn alt" id="ovWa">💬 WhatsApp</button>` : ''}</div>
  <h3 class="mini">Opportunity</h3><div class="form">
  <label>Deal name<input data-o="name" value="${esc(o.name || '')}"></label><label>Source<select data-o="source">${SOURCES.map(s => `<option ${o.source === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
  <label>Guests<input data-o="pax" type="number" value="${esc(o.pax ?? '')}"></label><label>Estimated value €<input data-o="value_est" type="number" value="${esc(o.value_est ?? '')}"></label>
  <label>Arrival<input data-o="arrival" type="date" value="${esc(o.arrival || '')}"></label><label>Departure<input data-o="departure" type="date" value="${esc(o.departure || '')}"></label>
  <label class="full">Brief & notes<textarea data-od="notes" rows="4">${esc(o.data.notes || '')}</textarea></label>
  ${o.stage === 'lost' ? `<label class="full">Lost reason<input data-o="lost_reason" value="${esc(o.lost_reason || '')}"></label>` : ''}</div>
  <div class="btnrow"><button class="btn" id="ovSave">Save</button>${isPl() && ['won', 'planning'].includes(o.stage) ? `<button class="btn sea" id="ovHand">→ Hand over to planning</button>` : ''}${o.stage === 'won' && !isPl() ? '<span class="note">Won! The planner takes over from here.</span>' : ''}</div>
  </div><div>
  <h3 class="mini">Company</h3>${co ? `<div class="card pad"><b>${esc(co.name)}</b><div class="sub">${esc([co.industry, co.size && co.size + ' people', co.city, co.country].filter(Boolean).join(' · '))}</div>${co.website ? `<a href="${esc(/^http/.test(co.website) ? co.website : 'https://' + co.website)}" target="_blank" rel="noopener">${esc(co.website)}</a>` : ''}${co.linkedin ? ` · <a href="${esc(co.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}</div>` : '<div class="note">No company linked.</div>'}
  <h3 class="mini">Contacts</h3>${contacts.map(c => `<div class="card pad ${c.id === o.contact_id ? 'main' : ''}"><b>${esc(c.name)}</b> <span class="sub">${esc(c.role || '')}</span>${c.id === o.contact_id ? ' <span class="pill">main</span>' : ''}<div class="sub">${c.email ? contactLine('Email', c.email) : ''}${c.phone ? contactLine('Phone', c.phone) : ''}${c.linkedin ? `<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ''}</div>${c.id !== o.contact_id ? `<button class="btn alt small" data-main="${c.id}">Make main contact</button>` : ''}</div>`).join('')}
  ${co ? `<button class="btn alt small" id="ovAddC">+ Add contact</button>` : ''}
  <h3 class="mini">Accepted option</h3>${o.accepted ? `<div class="card pad"><b>Option ${o.accepted.option + 1}: ${esc(o.accepted.title)}</b><div class="sub">accepted ${fdate(o.accepted.at)}</div>${billingHtml(o.accepted.billing)}</div>` : '<div class="note">Not accepted yet. The client accepts from the proposal page.</div>'}
  </div></div>`;
  bindDrawerIn(b);
  $('#ovSave', b).onclick = async () => {
    const patch = { next_action: val(b, '#ovNext'), next_action_at: val(b, '#ovNextAt') ? new Date(val(b, '#ovNextAt')).toISOString() : null };
    if (OPEN_STAGES.includes(o.stage) && (!patch.next_action || !patch.next_action_at)) return toast('Set the next action and its date');
    $$('[data-o]', b).forEach(el => { let v = el.value.trim(); if (el.type === 'number') v = v === '' ? null : +v; if (el.type === 'date') v = v || null; patch[el.dataset.o] = v; });
    const data = { ...o.data, notes: $('[data-od="notes"]', b).value }; patch.data = data;
    if (patch.next_action_at && patch.next_action_at !== o.next_action_at) await sb.from('tasks').insert({ offer_id: o.id, title: patch.next_action, due_at: patch.next_action_at, owner: o.owner });
    if (await saveDeal(patch, 'Saved')) drawDeal();
  };
  $$('[data-log]', b).forEach(x => x.onclick = async () => { const L = { call: 'Log a call', email: 'Log an email', whatsapp: 'Log a WhatsApp', meeting: 'Log a meeting', note: 'Add a note' }[x.dataset.log]; const a = await ask(L, [{ k: 't', label: 'Summary', type: 'textarea', full: true, req: true }], 'Save'); if (!a) return; const t = a.t; await logEvent(o.id, x.dataset.log, t); if (o.stage === 'new' && x.dataset.log !== 'note') await setStage(o.id, 'contacted', 'new').then(ok => ok && (o.stage = 'contacted')); toast('Logged'); drawDeal(); });
  $('#ovMail', b).onclick = () => openClientMailer();
  $('#ovWa', b) && ($('#ovWa', b).onclick = () => openClientMailer(true));
  $$('[data-main]', b).forEach(x => x.onclick = async () => { await saveDeal({ contact_id: x.dataset.main }, 'Main contact changed'); drawDeal(); });
  $('#ovAddC', b) && ($('#ovAddC', b).onclick = () => { const md = modal(`<div class="shead"><h3>Add contact</h3><button class="x" data-cx>✕</button></div><div class="sbody"><div class="form"><label>Name *<input id="acN"></label><label>Role<input id="acR"></label><label>Email<input id="acE"></label><label>Phone<input id="acP"></label><label class="full">LinkedIn<input id="acL"></label></div><button class="btn" id="acS">Add</button></div>`); $$('[data-cx]', md).forEach(x => x.onclick = closeModal); $('#acS').onclick = async () => { if (!val(md, '#acN')) return; const { error } = await sb.from('contacts').insert({ company_id: co.id, name: val(md, '#acN'), role: val(md, '#acR'), email: val(md, '#acE'), phone: val(md, '#acP'), linkedin: val(md, '#acL') }); if (error) return toast(errMsg(error)); closeModal(); openDeal(o.id); }; });
  $('#ovHand', b) && ($('#ovHand', b).onclick = () => handover());
}
function billingHtml(bl) { if (!bl) return ''; return `<div class="sub" style="margin-top:6px">${[bl.legal_name, bl.vat && 'VAT/NIF ' + bl.vat, bl.address, bl.country, bl.email, bl.signatory && 'Signatory: ' + bl.signatory].filter(Boolean).map(esc).join('<br>')}</div>`; }
async function handover() {
  const pls = Object.values(S.people).filter(p => ['planner', 'admin'].includes(p.role) && p.active);
  const md = modal(`<div class="shead"><h3>Hand over to planning</h3><button class="x" data-cx>✕</button></div><div class="sbody"><label class="sub">Planner<select id="hoP" class="inp">${pls.map(p => `<option value="${p.id}" ${p.id === S.me.id ? 'selected' : ''}>${esc(p.full_name || p.email)}</option>`).join('')}</select></label><div class="note">The deal moves to Planning: suppliers, checklist, rooming list and the client Retreat Hub.</div><button class="btn sea" id="hoS">Hand over</button></div>`);
  $$('[data-cx]', md).forEach(x => x.onclick = closeModal);
  $('#hoS').onclick = async () => { const pid = $('#hoP').value; const from = D.o.stage; if (await saveDeal({ planner: pid, handover_at: new Date().toISOString(), stage: 'planning', data: { ...D.o.data, checklist: D.o.data.checklist || defaultChecklist(D.o.arrival) } }, 'Handed over')) { await logEvent(D.o.id, 'stage', `Handed over to ${nameOf(pid)} (${STAGE_L[from]} → Planning)`); closeModal(); D.tab = 'pl'; drawDeal(); } };
}

/* client emails + WhatsApp */
const CTPL = {
c_first:{name:'First contact',desc:'Cold or warm first message to a company you know',en:{s:'Your next team retreat',b:`{greet}

I hope you're doing well. I'm {first}, {title} at Permanent Summer Voyages. We organise company retreats and team offsites for startups and large companies alike, backed by over 35 years of travel expertise.

We take care of everything in one place, from the venue and the meeting rooms to the activities, meals and transfers, with one point of contact from start to finish.

Are you planning a team gathering this year? I'd be happy to send you two or three venue ideas that fit your team, with an all in price, at no cost or commitment.

Best regards,
{sig}`},fr:{s:'Votre prochain séminaire d\'équipe',b:`{greet}

J'espère que vous allez bien. Je suis {first}, {title} chez Permanent Summer Voyages. Nous organisons des séminaires et offsites d'équipe pour les startups comme pour les grandes entreprises, avec plus de 35 ans d'expertise dans le voyage.

Nous nous occupons de tout au même endroit, du lieu et des salles de réunion jusqu'aux activités, repas et transferts, avec un seul interlocuteur du début à la fin.

Prévoyez vous un séminaire cette année ? Je serais ravi de vous envoyer deux ou trois idées de lieux adaptées à votre équipe, avec un prix tout compris, sans engagement.

Bien cordialement,
{sig}`},wa:{en:`Hi {cfirst}, it's {first} from Permanent Summer Voyages. We organise company retreats for startups and large companies (venue, meeting rooms, activities, meals, transfers, all in one). Are you planning a team gathering this year? Happy to send you a few venue ideas with an all in price.`,fr:`Bonjour {cfirst}, c'est {first} de Permanent Summer Voyages. Nous organisons des séminaires d'entreprise clés en main (lieu, salles, activités, repas, transferts). Vous prévoyez un séminaire cette année ? Je peux vous envoyer quelques idées de lieux avec un prix tout compris.`}},
c_follow1:{name:'Follow-up 1 (day 3)',desc:'Short nudge after the first message',en:{s:'Re: Your next team retreat',b:`{greet}

Just bringing my message back to the top of your inbox. If a team retreat is on your radar for this year, I can send you a few ideas in 24 hours.

Would a quick 15 minute call next week work for you?

Best regards,
{sig}`},fr:{s:'Re : Votre prochain séminaire d\'équipe',b:`{greet}

Je me permets de faire remonter mon message. Si un séminaire est prévu cette année, je peux vous envoyer quelques idées sous 24 heures.

Un appel de 15 minutes la semaine prochaine vous conviendrait il ?

Bien cordialement,
{sig}`},wa:{en:`Hi {cfirst}, just following up on my message about your team retreat. Would a quick 15 minute call next week work?`,fr:`Bonjour {cfirst}, je reviens vers vous au sujet de votre séminaire. Un appel de 15 minutes la semaine prochaine vous conviendrait il ?`}},
c_follow2:{name:'Follow-up 2 (day 7)',desc:'Value add with destination ideas',en:{s:'3 retreat ideas for {company}',b:`{greet}

To make it concrete, here are three formats our teams love right now.

• A city retreat in Lisbon, easy flights from everywhere and great evenings
• A nature reset in the Algarve or the Alentejo, villas and sea views
• Something more unusual, like a private villa on a Greek island

Each one can be quoted all in for your group size and dates. Which direction speaks to you most?

Best regards,
{sig}`},fr:{s:'3 idées de séminaire pour {company}',b:`{greet}

Pour rendre les choses concrètes, voici trois formats que nos équipes adorent en ce moment.

• Un séminaire en ville à Lisbonne, facile d'accès et idéal pour les soirées
• Une parenthèse nature en Algarve ou dans l'Alentejo, villas et vue mer
• Quelque chose de plus original, comme une villa privée sur une île grecque

Chaque option peut être chiffrée tout compris pour votre groupe et vos dates. Quelle direction vous parle le plus ?

Bien cordialement,
{sig}`}},
c_breakup:{name:'Last follow-up (day 14)',desc:'Polite close, keeps the door open',en:{s:'Should I close your file?',b:`{greet}

I haven't heard back, so I imagine a retreat isn't a priority right now, which is completely fine.

I'll close your file for now. If a team gathering comes up later this year, just reply to this email and I'll send you options within 24 hours.

Best regards,
{sig}`},fr:{s:'Je clôture votre dossier ?',b:`{greet}

Sans nouvelles de votre part, j'imagine qu'un séminaire n'est pas une priorité pour le moment, ce qui est tout à fait normal.

Je clôture votre dossier pour l'instant. Si un projet de séminaire se présente plus tard dans l'année, il suffit de répondre à cet email et je vous envoie des options sous 24 heures.

Bien cordialement,
{sig}`}},
c_recap:{name:'After the call',desc:'Recap the brief and announce the proposal',en:{s:'Recap of our call and next steps',b:`{greet}

Thank you for your time today. Here is what I noted.

• Group of {pax} people
• Dates {dates}
• What matters most {notes}

I'm preparing two or three options with an all in price and will send them to you by {deadline}. Feel free to add anything I may have missed.

Best regards,
{sig}`},fr:{s:'Récapitulatif de notre échange et prochaines étapes',b:`{greet}

Merci pour votre temps aujourd'hui. Voici ce que j'ai noté.

• Groupe de {pax} personnes
• Dates {dates}
• Ce qui compte le plus {notes}

Je prépare deux ou trois options avec un prix tout compris et vous les envoie d'ici le {deadline}. N'hésitez pas à compléter si j'ai oublié quelque chose.

Bien cordialement,
{sig}`}},
c_propfu:{name:'Proposal follow-up',desc:'After the client opened the proposal',en:{s:'Your retreat proposal',b:`{greet}

I hope you had a chance to look at the proposal. Which option do you prefer so far?

The venues have availability on your dates but rooms aren't on hold yet, so the sooner we choose, the easier it is to secure them. I'm happy to adjust dates, rooms or meals, or to go through it together in a quick call.

Best regards,
{sig}`},fr:{s:'Votre proposition de séminaire',b:`{greet}

J'espère que vous avez pu consulter la proposition. Quelle option vous plaît le plus pour l'instant ?

Les lieux ont des disponibilités à vos dates mais les chambres ne sont pas encore bloquées, donc plus vite nous choisissons, plus c'est simple de les sécuriser. Je peux ajuster les dates, les chambres ou les repas, ou en parler rapidement par téléphone.

Bien cordialement,
{sig}`},wa:{en:`Hi {cfirst}, I saw you had a look at the proposal. Which option do you prefer so far? Happy to adjust anything or jump on a quick call.`,fr:`Bonjour {cfirst}, j'ai vu que vous aviez consulté la proposition. Quelle option vous plaît le plus ? Je peux ajuster ou en parler rapidement par téléphone.`}},
c_contract:{name:'Contract to sign',desc:'Send the contract link',en:{s:'Your retreat contract',b:`{greet}

Great news, everything is ready. You can read and sign the contract online here.
{contract_link}

Once it is signed, we will send the invoice for the 50% deposit and start confirming the venue and suppliers.

Best regards,
{sig}`},fr:{s:'Votre contrat de séminaire',b:`{greet}

Bonne nouvelle, tout est prêt. Vous pouvez lire et signer le contrat en ligne ici.
{contract_link}

Dès la signature, nous vous enverrons la facture d'acompte de 50% et commencerons à confirmer le lieu et les prestataires.

Bien cordialement,
{sig}`}},
c_payment:{name:'Payment reminder',desc:'Friendly reminder before a due date',en:{s:'Payment reminder for your retreat',b:`{greet}

A quick reminder that the next payment for your retreat is due soon. You will find the invoice attached to our previous email, and the bank details are on it.

Thank you, and don't hesitate if you have any question.

Best regards,
{sig}`},fr:{s:'Rappel de paiement pour votre séminaire',b:`{greet}

Petit rappel, le prochain paiement de votre séminaire arrive bientôt à échéance. Vous trouverez la facture dans notre précédent email, avec les coordonnées bancaires.

Merci, et n'hésitez pas si vous avez la moindre question.

Bien cordialement,
{sig}`}},
c_hub:{name:'Retreat Hub link',desc:'Share the live retreat page and rooming form',en:{s:'Your retreat page and rooming list',b:`{greet}

Everything about your retreat is now on one page, with the programme, practical information, documents and our contacts. It updates live whenever something changes.
{hub_link}

Could you please ask each participant to fill in the rooming list on that page (names, room sharing, dietary needs and flights)?

Best regards,
{sig}`},fr:{s:'La page de votre séminaire et la rooming list',b:`{greet}

Toutes les informations de votre séminaire sont désormais sur une seule page, avec le programme, les infos pratiques, les documents et nos contacts. Elle se met à jour en direct.
{hub_link}

Pourriez vous demander à chaque participant de remplir la rooming list sur cette page (noms, partage de chambre, régimes alimentaires et vols) ?

Bien cordialement,
{sig}`}}};
const CTPL_KEYS = Object.keys(CTPL);
function clientVars(lang) {
  const { o, co, contacts } = D, c = contacts.find(x => x.id === o.contact_id) || contacts[0] || {}, fr = lang === 'fr', cfirst = (c.name || '').split(' ')[0];
  const dates = o.arrival && o.departure ? (fr ? `du ${fdL(o.arrival, 'fr')} au ${fdL(o.departure, 'fr')}` : `${fdL(o.arrival)} to ${fdL(o.departure)}`) : (fr ? 'à définir' : 'to be confirmed');
  return { greet: cfirst ? (fr ? `Bonjour ${cfirst},` : `Hi ${cfirst},`) : (fr ? 'Bonjour,' : 'Hello,'), cfirst, first: (S.me.full_name || '').split(' ')[0], title: fr ? (S.me.title_fr || 'conseiller') : (S.me.title || 'travel advisor'), company: co?.name || o.client_name || '', pax: o.pax || '?', dates, notes: (o.data.notes || '').split('\n')[0] || (fr ? 'à préciser' : 'to be confirmed'), deadline: fdL(dIso(addDays(new Date(), 3)), lang), contract_link: PSV_SITE + 'contract/?c=' + o.contract_token, hub_link: PSV_SITE + 'hub/?h=' + o.hub_token, sig: sigText(lang) };
}
function fillC(t, V) { return t.replace(/\{(\w+)\}/g, (m, k) => V[k] != null && V[k] !== '' ? V[k] : m); }
function openClientMailer(wa) {
  const { o, contacts } = D; let tpl = wa ? 'c_first' : (o.stage === 'new' ? 'c_first' : ['proposal', 'negotiation'].includes(o.stage) ? 'c_propfu' : o.stage === 'contract' ? 'c_contract' : DELIVERY.includes(o.stage) ? 'c_hub' : 'c_follow1');
  const main = contacts.find(x => x.id === o.contact_id) || contacts[0] || {}; let lang = main.lang === 'fr' ? 'fr' : 'en';
  const d = $('#mailer'); openSheet('mailer');
  const draw = () => {
    const T = CTPL[tpl], V = clientVars(lang), subj = fillC(T[lang].s, V), body = fillC(T[lang].b, V), wtxt = T.wa ? fillC(T.wa[lang], V) : body.replace(/\n{2,}/g, '\n\n').replace(/\nBest regards,[\s\S]*$|\nBien cordialement,[\s\S]*$/, '');
    d.innerHTML = `<div class="shead"><h3>Write to ${esc(main.name || o.client_name)}</h3><button class="x" data-x>✕</button></div><div class="sbody">
    <div class="tpls">${CTPL_KEYS.map(k => `<div class="tpl ${k === tpl ? 'on' : ''}" data-ct="${k}"><b>${esc(CTPL[k].name)}</b><small>${esc(CTPL[k].desc)}</small></div>`).join('')}</div>
    <div class="btnrow"><select id="cmL" class="inp" style="width:auto"><option value="en">English</option><option value="fr">Français</option></select></div>
    <div class="form"><label class="full">To<input id="cmTo" value="${esc(main.email || o.client_email || '')}"></label><label class="full">Subject<input id="cmS" value="${esc(subj)}"></label><label class="full">Message<textarea id="cmB" class="out">${esc(body)}</textarea></label>
    <label class="full">WhatsApp version<textarea id="cmW" rows="4">${esc(wtxt)}</textarea></label></div>
    <div class="btnrow"><button class="btn sea" id="cmG">Open in Gmail</button><button class="btn" id="cmM">Open in my email app</button><button class="btn alt" id="cmC">Copy</button>${main.phone ? `<button class="btn alt" id="cmWa">💬 Send on WhatsApp</button>` : ''}</div>
    <div class="note">Sent messages are logged on the deal timeline.</div></div>`;
    bindDrawerIn(d); $('#cmL').value = lang; $('#cmL').onchange = e => { lang = e.target.value; draw(); };
    $$('[data-ct]', d).forEach(x => x.onclick = () => { tpl = x.dataset.ct; draw(); });
    const done = async via => { await logEvent(o.id, via === 'wa' ? 'whatsapp' : 'email', `${CTPL[tpl].name} sent${via === 'wa' ? ' on WhatsApp' : ''}`); await sb.from('email_log').insert({ offer_id: o.id, target_k: 'client', target_name: o.client_name, tpl, subject: $('#cmS').value, recipients: $('#cmTo').value }); if (o.stage === 'new') { await setStage(o.id, 'contacted', 'new'); o.stage = 'contacted'; } };
    $('#cmG').onclick = () => { window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent($('#cmTo').value) + '&su=' + encodeURIComponent($('#cmS').value) + '&body=' + encodeURIComponent($('#cmB').value), '_blank', 'noopener'); done('gmail'); };
    $('#cmM').onclick = () => { location.href = 'mailto:' + $('#cmTo').value + '?subject=' + encodeURIComponent($('#cmS').value) + '&body=' + encodeURIComponent($('#cmB').value); done('mail'); };
    $('#cmC').onclick = () => copyText($('#cmS').value + '\n\n' + $('#cmB').value, 'Copied');
    $('#cmWa') && ($('#cmWa').onclick = () => { window.open('https://wa.me/' + String(main.phone).replace(/[^\d]/g, '') + '?text=' + encodeURIComponent($('#cmW').value), '_blank', 'noopener'); done('wa'); });
  };
  if (wa) tpl = 'c_first'; draw();
}

function tabShortlist(b) {
  const { o } = D, p = S.projects.find(x => x.id === o.id) || o;
  const nH = (p.data.keys || []).length, nA = (p.data.acts || []).length;
  b.innerHTML = `<div class="note">This deal is your active project: hotels and activities you add with “+ Project” land here.</div>
  <div class="stats"><div><b>${nH}</b><small>Hotels shortlisted</small></div><div><b>${nA}</b><small>Activities</small></div><div><b>${o.total ? money(o.total) : '–'}</b><small>Quote (pick)</small></div><div><b>${o.view_count}</b><small>Client views</small></div></div>
  <div class="btnrow"><button class="btn sea" id="shP">Open shortlist</button><button class="btn hot" id="shQ" ${nH ? '' : 'disabled'}>📄 Build / edit quote & proposal</button><button class="btn alt" id="shH">Search hotels</button>${o.link ? `<button class="btn alt" id="shL">Copy client link</button><a class="btn alt" href="${esc(o.link)}" target="_blank" rel="noopener">Open proposal ↗</a>` : ''}</div>
  ${(p.data.versions || []).length ? `<h3 class="mini">Proposal versions</h3>${p.data.versions.slice().reverse().map(v => `<div class="hist"><b>${esc(v.kind)}</b> <small>${ago(v.at)}</small> · <a href="${esc(v.link)}" target="_blank" rel="noopener">open</a></div>`).join('')}` : ''}`;
  setActive(S.projects.find(x => x.id === o.id));
  $('#shP').onclick = () => openPanel(); $('#shQ').onclick = () => openProposal(); $('#shH').onclick = () => { closeSheets(); go('hotels'); };
  $('#shL') && ($('#shL').onclick = () => copyText(o.link, 'Client link copied'));
}

/* ---------- CONTRACT ---------- */
const CONTRACT_TPL = {
en: `<h1>Retreat services agreement</h1>
<p class="ref">Agreement no. {{contract_no}} · {{date}}</p>
<h2>1. Parties</h2>
<p><b>{{psv_legal_name}}</b>, trading as {{psv_trade_name}}, {{psv_address}}, tax number {{psv_nif}}{{psv_rnavt}}, hereinafter "PSV".</p>
<p><b>{{client_legal_name}}</b>, {{client_address}}, tax / VAT number {{client_vat}}, represented by {{client_rep}}, hereinafter "the Client".</p>
<h2>2. Purpose</h2>
<p>PSV organises for the Client the retreat "{{event_name}}" in {{destination}}, from {{arrival}} to {{departure}} ({{nights}} nights), for {{pax}} participants, as described in the accepted proposal (option "{{option_title}}"), which forms part of this agreement.</p>
<h2>3. Services included</h2>
{{inclusions}}
<p>Services not listed above, including flights unless stated, personal expenses, travel insurance, and any additional request made after signature ("add-ons"), are not included and are quoted separately.</p>
<h2>4. Price</h2>
<p>The total price is <b>{{total}}</b> for {{pax}} participants ({{price_pp}} per person), in euros, including all applicable taxes unless stated otherwise. Add-ons agreed in writing after signature are added to the balance.</p>
<h2>5. Payment terms</h2>
<p>50% of the price, i.e. <b>{{deposit}}</b>, is payable on signature of this agreement, within 7 days of the deposit invoice. The remaining 50%, i.e. <b>{{balance}}</b>, plus any add-ons, is payable no later than 60 days before arrival, on {{balance_due}}. If this agreement is signed less than 60 days before arrival, 100% of the price is payable on signature.</p>
<p>Payments are made by bank transfer to IBAN {{iban}} {{bic}}, quoting the agreement number. PSV may suspend reservations if a payment is not received on its due date.</p>
<h2>6. Number of participants and rooming list</h2>
<p>The Client may reduce the number of participants by up to 10% without charge until 60 days before arrival. After that date, the price is due for the number of participants confirmed at 60 days. Additional participants are subject to availability and charged at the per person rate. The final rooming list, dietary requirements and arrival details are due 30 days before arrival.</p>
<h2>7. Changes</h2>
<p>Changes requested by the Client are subject to availability and to written confirmation by PSV; any resulting extra cost is invoiced to the Client. PSV may replace a service with one of equivalent or higher standard when required by a supplier, informing the Client in advance.</p>
<h2>8. Cancellation by the Client</h2>
<p>Any cancellation must be notified in writing. The following cancellation fees apply, calculated on the total price.</p>
<ul><li>More than 120 days before arrival: 25%</li><li>From 120 to 61 days before arrival: 50%</li><li>60 days or less before arrival, or no show: 100%</li></ul>
<p>Amounts already paid are retained up to the fee due, and any surplus is refunded within 30 days.</p>
<h2>9. Cancellation by PSV and force majeure</h2>
<p>Neither party is liable for failure to perform caused by unavoidable and extraordinary circumstances beyond its control, including natural disasters, epidemics, travel bans, war or strikes. In that case the parties will first seek new dates or an equivalent solution; failing agreement, PSV refunds the amounts paid less non-recoverable costs already committed to suppliers, which PSV documents.</p>
<h2>10. Liability and insurance</h2>
<p>PSV is responsible for the proper performance of the services included in this agreement, within the limits provided by law. PSV is not liable for participants' personal belongings, nor for damage caused by participants, which remains the Client's responsibility. The Client is advised to take out travel insurance covering cancellation, medical expenses and repatriation for each participant.</p>
<h2>11. Data protection</h2>
<p>Personal data of participants is used only to organise the retreat and is shared only with the suppliers concerned, in line with the GDPR.</p>
<h2>12. Special conditions</h2>
{{special}}
<h2>13. Governing law</h2>
<p>This agreement is governed by Portuguese law. The parties will seek an amicable solution to any dispute; failing that, the courts of the registered office of PSV have jurisdiction.</p>
<div class="sigs"><div><b>For PSV</b><br>{{psv_signatory}}<br>{{date}}</div><div><b>For the Client</b><br>{{client_rep}}<br>Signed online, see signature record below</div></div>`,
fr: `<h1>Contrat de prestation de séminaire</h1>
<p class="ref">Contrat n° {{contract_no}} · {{date}}</p>
<h2>1. Parties</h2>
<p><b>{{psv_legal_name}}</b>, sous l'enseigne {{psv_trade_name}}, {{psv_address}}, NIF {{psv_nif}}{{psv_rnavt}}, ci après « PSV ».</p>
<p><b>{{client_legal_name}}</b>, {{client_address}}, numéro de TVA / NIF {{client_vat}}, représentée par {{client_rep}}, ci après « le Client ».</p>
<h2>2. Objet</h2>
<p>PSV organise pour le Client le séminaire « {{event_name}} » à {{destination}}, du {{arrival}} au {{departure}} ({{nights}} nuits), pour {{pax}} participants, tel que décrit dans la proposition acceptée (option « {{option_title}} »), qui fait partie du présent contrat.</p>
<h2>3. Prestations incluses</h2>
{{inclusions}}
<p>Les prestations non listées ci dessus, notamment les vols sauf mention contraire, les dépenses personnelles, l'assurance voyage et toute demande supplémentaire formulée après la signature (« options »), ne sont pas incluses et font l'objet d'un devis séparé.</p>
<h2>4. Prix</h2>
<p>Le prix total est de <b>{{total}}</b> pour {{pax}} participants ({{price_pp}} par personne), en euros, toutes taxes applicables comprises sauf mention contraire. Les options validées par écrit après la signature s'ajoutent au solde.</p>
<h2>5. Conditions de paiement</h2>
<p>50% du prix, soit <b>{{deposit}}</b>, sont payables à la signature du présent contrat, dans les 7 jours suivant la facture d'acompte. Les 50% restants, soit <b>{{balance}}</b>, augmentés des options éventuelles, sont payables au plus tard 60 jours avant l'arrivée, le {{balance_due}}. Si le contrat est signé moins de 60 jours avant l'arrivée, 100% du prix sont payables à la signature.</p>
<p>Les paiements s'effectuent par virement sur l'IBAN {{iban}} {{bic}}, en indiquant le numéro du contrat. PSV peut suspendre les réservations si un paiement n'est pas reçu à son échéance.</p>
<h2>6. Nombre de participants et rooming list</h2>
<p>Le Client peut réduire le nombre de participants de 10% maximum sans frais jusqu'à 60 jours avant l'arrivée. Passé ce délai, le prix est dû pour le nombre de participants confirmé à 60 jours. Les participants supplémentaires sont acceptés selon disponibilité et facturés au prix par personne. La rooming list définitive, les régimes alimentaires et les horaires d'arrivée sont à transmettre 30 jours avant l'arrivée.</p>
<h2>7. Modifications</h2>
<p>Les modifications demandées par le Client sont soumises à disponibilité et à confirmation écrite de PSV ; tout surcoût est facturé au Client. PSV peut remplacer une prestation par une prestation de niveau équivalent ou supérieur lorsqu'un prestataire l'exige, en informant le Client au préalable.</p>
<h2>8. Annulation par le Client</h2>
<p>Toute annulation doit être notifiée par écrit. Les frais d'annulation suivants s'appliquent, calculés sur le prix total.</p>
<ul><li>Plus de 120 jours avant l'arrivée : 25%</li><li>De 120 à 61 jours avant l'arrivée : 50%</li><li>60 jours ou moins avant l'arrivée, ou non présentation : 100%</li></ul>
<p>Les sommes déjà versées sont conservées à hauteur des frais dus et le surplus éventuel est remboursé sous 30 jours.</p>
<h2>9. Annulation par PSV et force majeure</h2>
<p>Aucune partie n'est responsable d'une inexécution due à des circonstances exceptionnelles et inévitables échappant à son contrôle, notamment catastrophes naturelles, épidémies, interdictions de voyager, guerre ou grèves. Les parties rechercheront d'abord de nouvelles dates ou une solution équivalente ; à défaut d'accord, PSV rembourse les sommes versées, déduction faite des coûts non récupérables déjà engagés auprès des prestataires, que PSV justifie.</p>
<h2>10. Responsabilité et assurance</h2>
<p>PSV est responsable de la bonne exécution des prestations incluses au présent contrat, dans les limites prévues par la loi. PSV n'est pas responsable des effets personnels des participants ni des dommages causés par ceux ci, qui restent à la charge du Client. Il est recommandé au Client de souscrire pour chaque participant une assurance voyage couvrant l'annulation, les frais médicaux et le rapatriement.</p>
<h2>11. Protection des données</h2>
<p>Les données personnelles des participants sont utilisées uniquement pour l'organisation du séminaire et transmises aux seuls prestataires concernés, conformément au RGPD.</p>
<h2>12. Conditions particulières</h2>
{{special}}
<h2>13. Droit applicable</h2>
<p>Le présent contrat est soumis au droit portugais. Les parties rechercheront une solution amiable à tout litige ; à défaut, les tribunaux du siège social de PSV sont compétents.</p>
<div class="sigs"><div><b>Pour PSV</b><br>{{psv_signatory}}<br>{{date}}</div><div><b>Pour le Client</b><br>{{client_rep}}<br>Signé en ligne, voir l'enregistrement de signature ci dessous</div></div>`};
function contractData(lang) {
  const { o, co, contacts } = D, pr = o.data.pr || {}, acc = o.accepted || {}, bl = acc.billing || {}, C = SET.company || {};
  const fr = lang === 'fr', fd = d => d ? fdL(d, lang) : (fr ? 'à confirmer' : 'to be confirmed');
  const optIdx = acc.option != null ? acc.option : (pr.opts ? recIdx(pr) : 0), opt = pr.opts?.[optIdx];
  const h = opt && PH[opt.k]; let inc = [];
  if (opt && h) { const r = calc(pr, opt); inc = includesOf(pr, opt, r, lang); }
  const total = +o.total || 0, pax = +o.pax || +pr.pax || 0, arr = o.arrival || pr.ci, dep = o.departure || pr.co;
  const nights = arr && dep ? Math.round((new Date(dep) - new Date(arr)) / 864e5) : '';
  const due = arr ? addDays(arr + 'T12:00', -60) : null;
  const signer = bl.signatory || (contacts.find(c => c.id === o.contact_id) || {}).name || '';
  return { contract_no: 'PSV-' + new Date().getFullYear() + '-' + o.id.slice(0, 6).toUpperCase(), date: fdL(dIso(new Date()), lang), psv_legal_name: C.legal_name || 'Permanent Summer Lda', psv_trade_name: C.trade_name || 'Permanent Summer Voyages', psv_address: C.address || '[PSV address]', psv_nif: C.nif || '[NIF]', psv_rnavt: C.rnavt ? (fr ? ', RNAVT n° ' : ', RNAVT no. ') + C.rnavt : '', psv_signatory: S.people[o.owner]?.full_name || S.me.full_name || '',
    client_legal_name: bl.legal_name || co?.name || o.client_name || '[Client]', client_address: [bl.address, bl.country].filter(Boolean).join(', ') || '[address]', client_vat: bl.vat || '[VAT]', client_rep: signer || '[name]',
    event_name: o.name || '', option_title: acc.title || (h ? (h.vt || h.n) : ''), destination: opt ? optDest(opt, lang) : (fr ? '[destination]' : '[destination]'), arrival: fd(arr), departure: fd(dep), nights, pax,
    inclusions: inc.length ? '<ul>' + inc.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : '<ul><li>[list the services]</li></ul>', total: fmtE(total), price_pp: pax ? fmtE(total / pax) : '', deposit: fmtE(total / 2), balance: fmtE(total / 2), balance_due: due ? fdL(dIso(due), lang) : fd(null),
    iban: C.iban || '[IBAN]', bic: C.bic ? 'BIC ' + C.bic : '', special: `<p>${fr ? 'Aucune.' : 'None.'}</p>` };
}
function renderContract(lang) { const tpl = (SET['contract_' + lang] || CONTRACT_TPL[lang]), V = contractData(lang); return tpl.replace(/\{\{(\w+)\}\}/g, (m, k) => V[k] != null ? (/^(inclusions|special)$/.test(k) ? V[k] : esc(V[k])) : m); }
async function tabContract(b) {
  const { o } = D, c = o.contract || {};
  if (o.data.pr) { (await Promise.all((o.data.pr.opts || []).map(x => getHotel(x.k)))).forEach(h => h && (PH[h.k] = h)); }
  const link = PSV_SITE + 'contract/?c=' + o.contract_token;
  b.innerHTML = `${c.signed ? `<div class="note ok">✍️ Signed by <b>${esc(c.signed.name)}</b>${c.signed.title ? ', ' + esc(c.signed.title) : ''} on ${new Date(c.signed.at).toLocaleString('en-GB')} (version ${c.signed.version || 1}).</div>` : c.html ? `<div class="note">Version ${c.version || 1} ready${c.sent_at ? ', sent ' + ago(c.sent_at) : ''}. Waiting for the client's signature.</div>` : `<div class="note">${o.accepted ? 'The client accepted option ' + (o.accepted.option + 1) + '. Generate the contract from it.' : 'No option accepted yet. You can still generate the contract from your pick in the quote.'}</div>`}
  <div class="btnrow"><select id="ctL" class="inp" style="width:auto"><option value="en">English</option><option value="fr">Français</option></select><button class="btn sea" id="ctGen">${c.html ? 'Regenerate from the deal' : 'Generate contract'}</button>${c.html && !c.signed ? `<button class="btn" id="ctSave">Save edits (new version)</button><button class="btn hot" id="ctSend">Send to client</button><button class="btn alt" id="ctCopy">Copy signing link</button>` : ''}<a class="btn alt" href="${esc(link)}" target="_blank" rel="noopener" ${c.html ? '' : 'hidden'}>Preview ↗</a></div>
  <div class="note">Edit the text directly below (prices, inclusions, special conditions). Legal clauses come from the template the admin maintains.${c.signed ? ' A signed contract cannot be edited: create an amendment in special conditions of a new version if needed.' : ''}</div>
  <div id="ctDoc" class="contract" ${c.signed ? '' : 'contenteditable="true"'}>${c.html || '<p class="sub">No contract yet.</p>'}</div>`;
  $('#ctL').value = c.lang || ((D.contacts.find(x => x.id === o.contact_id) || {}).lang === 'fr' ? 'fr' : 'en');
  $('#ctGen').onclick = async () => { if (c.signed && !confirm('This contract is already signed. Create a new unsigned version?')) return; if (!o.total) return toast('Build the quote first (no price yet)'); const lang = $('#ctL').value, html = renderContract(lang); const v = (c.version || 0) + 1; const hist = [...(c.history || []), ...(c.html ? [{ version: c.version, html: c.html, at: c.updated_at, signed: c.signed || null }] : [])].slice(-10); await saveDeal({ contract: { html, lang, version: v, updated_at: new Date().toISOString(), history: hist } }, 'Contract generated'); await logEvent(o.id, 'contract', `Contract version ${v} generated`); drawDeal(); };
  $('#ctSave') && ($('#ctSave').onclick = async () => { const html = $('#ctDoc').innerHTML; const v = (c.version || 1) + 1; await saveDeal({ contract: { ...c, html, version: v, updated_at: new Date().toISOString(), history: [...(c.history || []), { version: c.version, html: c.html, at: c.updated_at }].slice(-10) } }, 'Saved as version ' + v); await logEvent(o.id, 'contract', `Contract edited, version ${v}`); drawDeal(); });
  $('#ctCopy') && ($('#ctCopy').onclick = () => copyText(link, 'Signing link copied'));
  $('#ctSend') && ($('#ctSend').onclick = async () => { await saveDeal({ contract: { ...c, sent_at: new Date().toISOString() }, stage: ['won', 'planning', 'live', 'closed'].includes(o.stage) ? o.stage : 'contract' }); openClientMailerTpl('c_contract'); });
}
function openClientMailerTpl(t) { openClientMailer(); setTimeout(() => { const x = $(`[data-ct="${t}"]`); x && x.click(); }, 50); }

/* ---------- PAYMENTS ---------- */
async function tabPayments(b) {
  const { o } = D; b.innerHTML = '<div class="skel"></div>';
  const { data: rows } = await sb.from('payments').select('*').eq('offer_id', o.id).order('due_date', { nullsFirst: false });
  const P = rows || [], addons = o.data.addons || [], addTotal = addons.reduce((s, a) => s + (+a.amount || 0), 0);
  const paid = P.filter(p => p.status === 'paid').reduce((s, p) => s + +p.amount, 0), billed = P.reduce((s, p) => s + +p.amount, 0);
  b.innerHTML = `<div class="stats"><div><b>${money(o.total)}</b><small>Contract price</small></div><div><b>${money(addTotal)}</b><small>Add-ons</small></div><div><b>${money(paid)}</b><small>Paid</small></div><div><b>${money((+o.total || 0) + addTotal - paid)}</b><small>Still to collect</small></div></div>
  <div class="note">Terms: 50% at signature, then the other 50% plus any add-ons 60 days before arrival${o.arrival ? ' (' + fdL(dIso(addDays(o.arrival + 'T12:00', -60))) + ')' : ''}. If signed within 60 days of arrival, 100% at signature.</div>
  <div class="btnrow"><button class="btn sea" id="pyGen">${P.length ? 'Rebuild unpaid schedule' : 'Create payment schedule'}</button><button class="btn alt" id="pyAdd">+ Add-on</button></div>
  ${addons.length ? `<h3 class="mini">Add-ons (added to the balance)</h3><table class="list"><tr><th>Add-on</th><th>Amount</th><th>Agreed</th><th></th></tr>${addons.map((a, i) => `<tr><td>${esc(a.label)}</td><td>${money(a.amount)}</td><td>${fdate(a.at)}</td><td><button class="btn alt small" data-rma="${i}">✕</button></td></tr>`).join('')}</table>` : ''}
  <h3 class="mini">Schedule</h3>${P.length ? `<table class="list"><tr><th>Payment</th><th>Amount</th><th>Due</th><th>Status</th><th>InvoiceXpress</th><th></th></tr>${P.map(p => `<tr><td>${esc(p.label)}</td><td>${money(p.amount)}</td><td class="${p.status !== 'paid' && daysTo(p.due_date) < 0 ? 'warnc' : ''}">${fdate(p.due_date)}</td><td><span class="pill ${p.status === 'paid' ? 'won' : p.status === 'draft' ? 'viewed' : ''}">${p.status}${p.paid_at ? ' ' + fdate(p.paid_at) : ''}</span></td><td>${p.ix_url ? `<a href="${esc(p.ix_url)}" target="_blank" rel="noopener">draft ↗</a>` : '–'}</td>
  <td style="white-space:nowrap">${isAdm() && p.status !== 'paid' ? `<button class="btn alt small" data-ix="${p.id}">Create IX draft</button> <button class="btn small" data-paid="${p.id}">Mark paid</button>` : ''}${p.status !== 'paid' ? ` <button class="btn alt small" data-rem="${p.id}">Reminder</button>` : ''}</td></tr>`).join('')}</table>` : '<div class="note">No schedule yet.</div>'}
  ${isAdm() ? '<div class="note">“Create IX draft” makes a draft invoice in InvoiceXpress for you to check and finalise there. It is never finalised automatically.</div>' : '<div class="note">Invoices and payment confirmations are handled by the admin.</div>'}`;
  $('#pyGen').onclick = async () => {
    if (!o.total) return toast('No contract price yet: build the quote first');
    const sign = o.signed_at ? new Date(o.signed_at) : new Date(), arr = o.arrival ? new Date(o.arrival + 'T12:00') : null, bal = arr ? addDays(arr, -60) : null;
    const keep = P.filter(p => p.status !== 'planned'), keptAmt = keep.reduce((s, p) => s + +p.amount, 0);
    await sb.from('payments').delete().eq('offer_id', o.id).eq('status', 'planned');
    const full = (+o.total || 0) + addTotal, rowsN = [];
    if (!keep.length) { if (!bal || bal <= sign) rowsN.push({ label: '100% on signature', amount: full, due_date: dIso(addDays(sign, 7)) }); else { rowsN.push({ label: '50% deposit on signature', amount: Math.round(o.total / 2 * 100) / 100, due_date: dIso(addDays(sign, 7)) }); rowsN.push({ label: '50% balance' + (addTotal ? ' + add-ons' : ''), amount: Math.round((full - o.total / 2) * 100) / 100, due_date: dIso(bal) }); } }
    else if (full - keptAmt > 0.01) rowsN.push({ label: 'Balance' + (addTotal ? ' + add-ons' : ''), amount: Math.round((full - keptAmt) * 100) / 100, due_date: dIso(bal && bal > new Date() ? bal : addDays(new Date(), 7)) });
    if (rowsN.length) { const { error } = await sb.from('payments').insert(rowsN.map(r => ({ ...r, offer_id: o.id }))); if (error) return toast(errMsg(error)); }
    await logEvent(o.id, 'payment', 'Payment schedule updated'); tabPayments(b);
  };
  $('#pyAdd').onclick = async () => { const r = await ask('Add-on (added after signature)', [{ k: 'l', label: 'What the client added', full: true, req: true }, { k: 'a', label: 'Client price €', type: 'number', req: true }], 'Add'); if (!r || !num(r.a)) return; const ad = [...addons, { label: r.l, amount: +r.a, at: new Date().toISOString() }]; await saveDeal({ data: { ...o.data, addons: ad } }, 'Add-on added'); await logEvent(o.id, 'payment', `Add-on: ${r.l} ${fmtE(+r.a)}`); tabPayments(b); };
  $$('[data-rma]', b).forEach(x => x.onclick = async () => { const ad = addons.slice(); ad.splice(+x.dataset.rma, 1); await saveDeal({ data: { ...o.data, addons: ad } }); tabPayments(b); });
  $$('[data-paid]', b).forEach(x => x.onclick = async () => { const r = await ask('Payment received', [{ k: 'd', label: 'Received on', type: 'date', value: dIso(new Date()), req: true }, { k: 'm', label: 'Method', options: ['Bank transfer', 'Card', 'Cash', 'Other'], value: 'Bank transfer' }], 'Mark paid'); if (!r) return; const d = r.d, m = r.m; const p = P.find(r => r.id == x.dataset.paid); const { error } = await sb.from('payments').update({ status: 'paid', paid_at: d, method: m || 'Bank transfer' }).eq('id', p.id); if (error) return toast(errMsg(error)); await logEvent(o.id, 'payment', `Payment received: ${p.label} ${fmtE(p.amount)}`); tabPayments(b); });
  $$('[data-ix]', b).forEach(x => x.onclick = () => ixDraft(P.find(r => r.id == x.dataset.ix), b));
  $$('[data-rem]', b).forEach(x => x.onclick = () => openClientMailerTpl('c_payment'));
}
async function ixDraft(p, b) {
  const { o } = D, bl = o.accepted?.billing || {};
  if (!bl.legal_name && !confirm('No billing details from the client yet. Use the company name?')) return;
  toast('Creating the InvoiceXpress draft…');
  const { data, error } = await sb.functions.invoke('ix-draft', { body: { payment_id: p.id } });
  if (error || !data?.ok) { const md = modal(`<div class="shead"><h3>Create the draft in InvoiceXpress</h3><button class="x" data-cx>✕</button></div><div class="sbody"><div class="note err">${esc(data?.error || 'InvoiceXpress is not connected yet. Ask Claude to set it up (you will add your API key yourself).')}</div><div class="note">Details to copy into a new draft invoice:</div><textarea class="out" style="min-height:180px">Client: ${bl.legal_name || o.client_name}\nVAT / NIF: ${bl.vat || ''}\nAddress: ${[bl.address, bl.country].filter(Boolean).join(', ')}\nEmail: ${bl.email || o.client_email || ''}\n\nItem: ${o.name} · ${p.label}\nAmount: ${p.amount} EUR\nDue date: ${p.due_date || ''}\nReference: PSV-${o.id.slice(0, 6).toUpperCase()}</textarea></div>`); $$('[data-cx]', md).forEach(x => x.onclick = closeModal); return; }
  await logEvent(o.id, 'payment', `InvoiceXpress draft created for ${p.label}`); toast('Draft created in InvoiceXpress'); tabPayments(b);
}

/* ---------- PLANNING ---------- */
function defaultChecklist(arr) {
  const T = [[-90, 'Confirm venue contract and pay supplier deposits'], [-75, 'Book activities and transfers, hold options'], [-60, 'Balance invoice sent to client, confirm final pax'], [-45, 'Publish the Retreat Hub and send it to the client'], [-30, 'Rooming list, dietary needs and flights received'], [-21, 'Send rooming list and final numbers to all suppliers'], [-14, 'Supplier final confirmations and payment schedule checked'], [-7, 'Run of show shared, emergency contacts, weather check'], [-1, 'Call the venue and transfer company, welcome pack ready'], [1, 'Day 1 check in with the client contact'], [3, 'Send feedback survey and thank you email'], [14, 'All suppliers paid, final margin checked, deal closed']];
  return T.map(([d, t]) => ({ t, due: arr ? dIso(addDays(arr + 'T12:00', d)) : '', done: false }));
}
async function tabPlanning(b) {
  const { o } = D; b.innerHTML = '<div class="skel"></div>';
  const [{ data: si }, { data: pays }] = await Promise.all([sb.from('supplier_items').select('*').eq('offer_id', o.id).order('created_at'), sb.from('payments').select('amount,status').eq('offer_id', o.id)]);
  const items = si || [], cost = items.filter(i => i.status !== 'cancelled').reduce((s, i) => s + (+i.cost || 0), 0);
  const revenue = (pays || []).length ? pays.reduce((s, p) => s + +p.amount, 0) : (+o.total || 0), margin = revenue - (cost || +o.net || 0), mp = revenue ? margin / revenue * 100 : 0;
  const cl = o.data.checklist || defaultChecklist(o.arrival);
  b.innerHTML = `<div class="stats"><div><b>${o.arrival ? (daysTo(o.arrival) >= 0 ? daysTo(o.arrival) + ' days' : 'done') : '–'}</b><small>To arrival ${o.arrival ? '(' + fdate(o.arrival) + ')' : ''}</small></div><div><b>${money(revenue)}</b><small>Client revenue</small></div><div><b>${money(cost || o.net)}</b><small>${cost ? 'Supplier costs' : 'Net from quote'}</small></div><div><b class="${mp < SET.margin_floor ? 'warnc' : ''}">${money(margin)} · ${Math.round(mp)}%</b><small>Real margin</small></div></div>
  ${!DELIVERY.includes(o.stage) ? '<div class="note">Planning starts once the deal is won. You can already prepare suppliers here.</div>' : ''}
  ${isPl() && o.stage === 'won' ? '<div class="btnrow"><button class="btn sea" id="plHand">→ Hand over to planning</button></div>' : ''}
  <h3 class="mini">Suppliers</h3><table class="list sup"><tr><th>Supplier</th><th>Type</th><th>Net cost €</th><th>Status</th><th>Option until</th><th>Deposit</th><th>Paid</th><th>Due</th><th></th></tr>
  ${items.map(i => `<tr data-si="${i.id}"><td><input data-f="supplier" value="${esc(i.supplier)}"></td><td><select data-f="kind">${['Venue', 'Activity', 'Transfer', 'Catering', 'Flights', 'Guide', 'Other'].map(k => `<option ${i.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></td><td><input data-f="cost" type="number" value="${esc(i.cost ?? '')}"></td><td><select data-f="status">${['to book', 'option', 'confirmed', 'cancelled'].map(k => `<option ${i.status === k ? 'selected' : ''}>${k}</option>`).join('')}</select></td><td><input data-f="option_until" type="date" value="${esc(i.option_until || '')}"></td><td><input data-f="deposit_paid" type="checkbox" ${i.deposit_paid ? 'checked' : ''}></td><td><input data-f="paid" type="checkbox" ${i.paid ? 'checked' : ''}></td><td><input data-f="due_date" type="date" value="${esc(i.due_date || '')}"></td><td><button class="rm" data-rmsi="${i.id}">✕</button></td></tr>`).join('')}
  </table><div class="btnrow"><button class="btn alt" id="siAdd">+ Supplier</button><button class="btn alt" id="siFromQ">Add venues from the quote</button></div>
  <h3 class="mini">Checklist</h3>${cl.map((c, i) => `<div class="drow task"><input type="checkbox" data-cl="${i}" ${c.done ? 'checked' : ''}> <span class="${c.done ? 'sub' : ''}">${esc(c.t)}</span> <small class="${!c.done && c.due && daysTo(c.due) < 0 ? 'warnc' : 'sub'}">${c.due ? fdate(c.due) : ''}</small></div>`).join('')}
  <div class="btnrow"><button class="btn alt small" id="clAdd">+ Checklist item</button>${o.arrival ? '<button class="btn alt small" id="clRe">Recalculate dates</button>' : ''}</div>`;
  $('#plHand') && ($('#plHand').onclick = () => handover());
  $$('[data-si] [data-f]', b).forEach(el => el.onchange = async () => { const id = el.closest('[data-si]').dataset.si; let v = el.type === 'checkbox' ? el.checked : el.value; if (el.type === 'number') v = v === '' ? null : +v; if (el.type === 'date') v = v || null; const { error } = await sb.from('supplier_items').update({ [el.dataset.f]: v }).eq('id', id); error ? toast(errMsg(error)) : (el.dataset.f === 'cost' || el.dataset.f === 'status') && tabPlanning(b); });
  $$('[data-rmsi]', b).forEach(x => x.onclick = async () => { await sb.from('supplier_items').delete().eq('id', x.dataset.rmsi); tabPlanning(b); });
  $('#siAdd').onclick = async () => { await sb.from('supplier_items').insert({ offer_id: o.id, supplier: 'New supplier', kind: 'Other' }); tabPlanning(b); };
  $('#siFromQ').onclick = async () => { const pr = o.data.pr; if (!pr) return toast('No quote yet'); const i = o.accepted?.option ?? recIdx(pr), op = pr.opts[i]; if (!op) return; const h = PH[op.k] || await getHotel(op.k); const r = calc(pr, op); await sb.from('supplier_items').insert({ offer_id: o.id, supplier: h.n, kind: 'Venue', hotel_k: op.k, cost: Math.round(r.net - pax0(r, pr)), contact: h.em || '' }); for (const e of pr.extras || []) if (e.l && (+e.c || +e.ppc)) await sb.from('supplier_items').insert({ offer_id: o.id, supplier: e.l, kind: e.act ? 'Activity' : 'Other', cost: e.act ? (+e.ppc || 0) * (+pr.pax || 0) : +e.c }); toast('Added from the quote'); tabPlanning(b); };
  const saveCl = async c => { await saveDeal({ data: { ...o.data, checklist: c } }); };
  $$('[data-cl]', b).forEach(x => x.onchange = async () => { cl[+x.dataset.cl].done = x.checked; await saveCl(cl); tabPlanning(b); });
  $('#clAdd').onclick = async () => { const r = await ask('Checklist item', [{ k: 't', label: 'Task', full: true, req: true }, { k: 'd', label: 'Due date (optional)', type: 'date' }], 'Add'); if (!r) return; const t = r.t, d = r.d; cl.push({ t, due: d || '', done: false }); await saveCl(cl); tabPlanning(b); };
  $('#clRe') && ($('#clRe').onclick = async () => { const fresh = defaultChecklist(o.arrival); cl.forEach(c => { const f = fresh.find(x => x.t === c.t); if (f) c.due = f.due; }); await saveCl(cl); tabPlanning(b); });
}
const pax0 = (r, pr) => (r.L.find(x => x[0] === 'Flights')?.[1] || 0) + (pr.extras || []).reduce((s, e) => s + (e.act ? (+e.ppc || 0) * (+pr.pax || 0) : (+e.c || 0)), 0);

/* ---------- RETREAT HUB ---------- */
async function tabHub(b) {
  const { o } = D, H = { published: false, intro: '', days: [], info: [], contacts: [], docs: [], ...(o.hub || {}) };
  const { data: rm } = await sb.from('rooming').select('*').eq('offer_id', o.id).order('created_at');
  const link = PSV_SITE + 'hub/?h=' + o.hub_token;
  b.innerHTML = `<div class="btnrow"><label class="pick"><input type="checkbox" id="hbPub" ${H.published ? 'checked' : ''}> Published (the client can open the page)</label><button class="btn alt" id="hbCopy">Copy client link</button><a class="btn alt" href="${esc(link)}" target="_blank" rel="noopener">Open ↗</a><button class="btn sea" id="hbSend">✉ Send to client</button><button class="btn" id="hbSave" style="margin-left:auto">Save hub</button></div>
  <div class="form"><label class="full">Welcome message<textarea id="hbIntro" rows="3" placeholder="Welcome to your retreat page. Everything you need is here and updates live.">${esc(H.intro)}</textarea></label></div>
  <h3 class="mini">Programme</h3><div id="hbDays">${H.days.map((d, i) => dayHtml(d, i)).join('')}</div><button class="btn alt small" id="hbDay">+ Day</button>
  <h3 class="mini">Practical information</h3><div id="hbInfo">${H.info.map((x, i) => `<div class="hrow" data-info="${i}"><input data-k="t" value="${esc(x.t)}" placeholder="Title (Getting there, Weather, Dress code…)"><textarea data-k="b" rows="2" placeholder="Details">${esc(x.b)}</textarea><button class="rm" data-rmi="${i}">✕</button></div>`).join('')}</div><button class="btn alt small" id="hbInf">+ Info block</button>
  <h3 class="mini">Contacts on site</h3><div id="hbCt">${H.contacts.map((x, i) => `<div class="hrow" data-ctc="${i}"><input data-k="n" value="${esc(x.n)}" placeholder="Name"><input data-k="r" value="${esc(x.r)}" placeholder="Role"><input data-k="p" value="${esc(x.p)}" placeholder="Phone / WhatsApp"><input data-k="e" value="${esc(x.e || '')}" placeholder="Email"><button class="rm" data-rmc="${i}">✕</button></div>`).join('')}</div><button class="btn alt small" id="hbAddCt">+ Contact</button>
  <h3 class="mini">Documents (links)</h3><div id="hbDocs">${H.docs.map((x, i) => `<div class="hrow" data-doc="${i}"><input data-k="n" value="${esc(x.n)}" placeholder="Name (Contract, Hotel confirmation…)"><input data-k="u" value="${esc(x.u)}" placeholder="https://…"><button class="rm" data-rmd="${i}">✕</button></div>`).join('')}</div><button class="btn alt small" id="hbAddD">+ Document</button>
  <h3 class="mini">Rooming list (${(rm || []).length} guests${o.pax ? ' of ' + o.pax : ''})</h3>
  ${(rm || []).length ? `<table class="list"><tr><th>Guest</th><th>Email</th><th>Shares with</th><th>Room</th><th>Diet</th><th>Arrival</th><th>Departure</th><th></th></tr>${rm.map(g => `<tr><td>${esc(g.guest)}</td><td>${esc(g.email || '')}</td><td>${esc(g.room_with || '')}</td><td>${esc(g.room_type || '')}</td><td>${esc(g.diet || '')}</td><td>${esc(g.arrival || '')}</td><td>${esc(g.departure || '')}</td><td><button class="rm" data-rmg="${g.id}">✕</button></td></tr>`).join('')}</table><div class="btnrow"><button class="btn alt small" id="hbCsv">Download CSV</button></div>` : '<div class="note">Guests fill the rooming list themselves on the hub page.</div>'}`;
  const read = () => { H.intro = $('#hbIntro').value; H.published = $('#hbPub').checked; H.days = $$('#hbDays .day').map(dEl => ({ date: $('[data-k="date"]', dEl).value, title: $('[data-k="title"]', dEl).value, items: $$('.it', dEl).map(r => ({ time: $('[data-k="time"]', r).value, what: $('[data-k="what"]', r).value, where: $('[data-k="where"]', r).value, note: $('[data-k="note"]', r).value })) })); H.info = $$('[data-info]').map(r => ({ t: $('[data-k="t"]', r).value, b: $('[data-k="b"]', r).value })); H.contacts = $$('[data-ctc]').map(r => ({ n: $('[data-k="n"]', r).value, r: $('[data-k="r"]', r).value, p: $('[data-k="p"]', r).value, e: $('[data-k="e"]', r).value })); H.docs = $$('[data-doc]').map(r => ({ n: $('[data-k="n"]', r).value, u: $('[data-k="u"]', r).value })); };
  const save = async msg => { read(); await saveDeal({ hub: H }, msg); };
  $('#hbSave').onclick = () => save('Hub saved');
  $('#hbPub').onchange = () => save(H.published ? 'Hub published' : 'Hub hidden').then(() => tabHub(b));
  $('#hbCopy').onclick = () => copyText(link, 'Hub link copied');
  $('#hbSend').onclick = async () => { if (!$('#hbPub').checked) { $('#hbPub').checked = true; } await save(); openClientMailerTpl('c_hub'); };
  $('#hbDay').onclick = async () => { read(); const last = H.days[H.days.length - 1]; H.days.push({ date: last?.date ? dIso(addDays(last.date + 'T12:00', 1)) : (o.arrival || ''), title: '', items: [{ time: '', what: '', where: '', note: '' }] }); await saveDeal({ hub: H }); tabHub(b); };
  $('#hbInf').onclick = async () => { read(); H.info.push({ t: '', b: '' }); await saveDeal({ hub: H }); tabHub(b); };
  $('#hbAddCt').onclick = async () => { read(); H.contacts.push({ n: S.me.full_name || '', r: 'Your planner', p: S.me.phone || '', e: S.me.sig_email || S.me.email || '' }); await saveDeal({ hub: H }); tabHub(b); };
  $('#hbAddD').onclick = async () => { read(); H.docs.push({ n: '', u: '' }); await saveDeal({ hub: H }); tabHub(b); };
  $$('[data-additem]', b).forEach(x => x.onclick = async () => { read(); H.days[+x.dataset.additem].items.push({ time: '', what: '', where: '', note: '' }); await saveDeal({ hub: H }); tabHub(b); });
  $$('[data-rmday]', b).forEach(x => x.onclick = async () => { read(); H.days.splice(+x.dataset.rmday, 1); await saveDeal({ hub: H }); tabHub(b); });
  $$('[data-rmit]', b).forEach(x => x.onclick = async () => { read(); const [di, ii] = x.dataset.rmit.split(':').map(Number); H.days[di].items.splice(ii, 1); await saveDeal({ hub: H }); tabHub(b); });
  [['rmi', 'info'], ['rmc', 'contacts'], ['rmd', 'docs']].forEach(([a, k]) => $$(`[data-${a}]`, b).forEach(x => x.onclick = async () => { read(); H[k].splice(+x.dataset[a], 1); await saveDeal({ hub: H }); tabHub(b); }));
  $$('[data-rmg]', b).forEach(x => x.onclick = async () => { if (!confirm('Remove this guest?')) return; await sb.from('rooming').delete().eq('id', x.dataset.rmg); tabHub(b); });
  $('#hbCsv') && ($('#hbCsv').onclick = () => { const cols = ['guest', 'email', 'room_with', 'room_type', 'diet', 'arrival', 'departure', 'notes']; const csv = [cols.join(','), ...rm.map(g => cols.map(c => '"' + String(g[c] || '').replace(/"/g, '""') + '"').join(','))].join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `rooming-${(o.client_name || 'retreat').replace(/\W+/g, '-')}.csv`; a.click(); });
}
const dayHtml = (d, i) => `<div class="day card pad"><div class="row2"><input data-k="date" type="date" value="${esc(d.date || '')}"><input data-k="title" value="${esc(d.title || '')}" placeholder="Day title (Arrival day, Workshop day…)"></div>${(d.items || []).map((it, j) => `<div class="it"><input data-k="time" value="${esc(it.time)}" placeholder="09:00" style="width:70px"><input data-k="what" value="${esc(it.what)}" placeholder="What"><input data-k="where" value="${esc(it.where)}" placeholder="Where"><input data-k="note" value="${esc(it.note)}" placeholder="Note"><button class="rm" data-rmit="${i}:${j}">✕</button></div>`).join('')}<div class="btnrow"><button class="btn alt small" data-additem="${i}">+ Item</button><button class="btn danger small" data-rmday="${i}">Remove day</button></div></div>`;

/* ---------- TIMELINE ---------- */
async function tabTimeline(b) {
  const { o } = D; b.innerHTML = '<div class="skel"></div>';
  const [{ data: ev }, { data: ts }] = await Promise.all([sb.from('deal_events').select('*').eq('offer_id', o.id).order('at', { ascending: false }).limit(200), sb.from('tasks').select('*').eq('offer_id', o.id).order('due_at')]);
  const ico = { call: '📞', email: '✉', whatsapp: '💬', meeting: '🤝', note: '📝', stage: '➡', opened: '👀', accepted: '✅', signed: '✍️', contract: '📄', payment: '💶', client_request: '💬', created: '✨' };
  b.innerHTML = `<div class="btnrow"><input id="tlN" class="inp" style="flex:1" placeholder="Add a note…"><button class="btn" id="tlAdd">Add</button></div>
  <h3 class="mini">Open tasks</h3>${(ts || []).filter(t => !t.done_at).map(taskRow).join('') || '<div class="note">None.</div>'}
  <div class="btnrow"><input id="tkT" class="inp" style="flex:1" placeholder="New task"><input id="tkD" class="inp" type="datetime-local" style="width:auto"><button class="btn alt" id="tkAdd">+ Task</button></div>
  <h3 class="mini">History</h3>${(ev || []).map(e => `<div class="hist"><b>${ico[e.kind] || '•'} ${esc(e.kind)}</b> <small>${new Date(e.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}${e.owner ? ' · ' + esc(nameOf(e.owner)) : ''}</small><br>${esc(e.body || '')}</div>`).join('') || '<div class="note">Nothing yet.</div>'}`;
  bindTasks(b, () => tabTimeline(b));
  $('#tlAdd').onclick = async () => { const t = $('#tlN').value.trim(); if (!t) return; await logEvent(o.id, 'note', t); tabTimeline(b); };
  $('#tkAdd').onclick = async () => { const t = $('#tkT').value.trim(); if (!t) return; await sb.from('tasks').insert({ offer_id: o.id, title: t, due_at: $('#tkD').value ? new Date($('#tkD').value).toISOString() : null, owner: S.me.id }); tabTimeline(b); };
}

/* ---------- PLANNING BOARD ---------- */
async function viewPlanning() {
  $('#view').innerHTML = '<div class="page wide"><div class="skel"></div></div>';
  await loadAllPeople();
  const { data } = await sb.from('offers').select('id,name,client_name,stage,arrival,departure,pax,total,planner,owner,hub,signed_at').in('stage', ['won', 'planning', 'live', 'closed']).order('arrival', { ascending: true, nullsFirst: false });
  const ids = (data || []).map(o => o.id);
  const [{ data: si }, { data: pa }, { data: rm }] = ids.length ? await Promise.all([sb.from('supplier_items').select('offer_id,status').in('offer_id', ids), sb.from('payments').select('offer_id,status,amount').in('offer_id', ids), sb.from('rooming').select('offer_id').in('offer_id', ids)]) : [{ data: [] }, { data: [] }, { data: [] }];
  const by = (arr, id) => (arr || []).filter(x => x.offer_id === id);
  $('#view').innerHTML = `<div class="page wide"><h2>Planning board</h2>${(data || []).length ? `<table class="list"><tr><th>Arrival</th><th>Retreat</th><th>Pax</th><th>Stage</th><th>Planner</th><th>Suppliers confirmed</th><th>Payments</th><th>Rooming</th><th>Hub</th></tr>${data.map(o => { const s = by(si, o.id), p = by(pa, o.id), r = by(rm, o.id), dt = daysTo(o.arrival); return `<tr class="click" data-od="${o.id}"><td><b>${fdate(o.arrival)}</b><div class="sub ${dt != null && dt < 30 && dt >= 0 ? 'warnc' : ''}">${dt == null ? '' : dt >= 0 ? 'in ' + dt + ' days' : 'past'}</div></td><td><b>${esc(o.client_name || o.name)}</b><div class="sub">${esc(o.name)}</div></td><td>${o.pax || '–'}</td><td><span class="pill">${STAGE_L[o.stage]}</span></td><td>${esc(nameOf(o.planner) || '⚠ none')}</td><td>${s.filter(x => x.status === 'confirmed').length}/${s.filter(x => x.status !== 'cancelled').length}</td><td>${p.filter(x => x.status === 'paid').length}/${p.length}</td><td>${r.length}${o.pax ? '/' + o.pax : ''}</td><td>${o.hub?.published ? '✓' : '–'}</td></tr>`; }).join('')}</table>` : '<div class="empty">No won retreats yet. Close some deals! 💪</div>'}</div>`;
  $$('#view [data-od]').forEach(x => x.onclick = () => openDeal(x.dataset.od, 'pl'));
}

/* ---------- COMMISSIONS & TEAM ---------- */
async function commissionRows(ownerId) {
  let q = sb.from('offers').select('id,owner,name,client_name,stage,total,net,signed_at,arrival').in('stage', ['won', 'planning', 'live', 'closed']);
  if (ownerId) q = q.eq('owner', ownerId);
  const { data: deals } = await q; const ids = (deals || []).map(d => d.id);
  if (!ids.length) return [];
  const [{ data: pa }, { data: si }, { data: po }] = await Promise.all([sb.from('payments').select('offer_id,amount,status').in('offer_id', ids), sb.from('supplier_items').select('offer_id,cost,status').in('offer_id', ids), sb.from('commission_payouts').select('*').in('offer_id', ids)]);
  return deals.map(d => {
    const p = (pa || []).filter(x => x.offer_id === d.id), s = (si || []).filter(x => x.offer_id === d.id && x.status !== 'cancelled');
    const revenue = p.length ? p.reduce((a, x) => a + +x.amount, 0) : +d.total || 0, cost = s.length ? s.reduce((a, x) => a + (+x.cost || 0), 0) : +d.net || 0;
    const margin = revenue - cost, com = Math.max(0, margin * SET.commission_rate), paidOut = (po || []).filter(x => x.offer_id === d.id).reduce((a, x) => a + +x.amount, 0);
    const fullyPaid = p.length && p.every(x => x.status === 'paid');
    return { ...d, revenue, cost, margin, com, paidOut, status: paidOut >= com - 0.5 && com > 0 ? 'paid' : fullyPaid ? 'earned' : 'pending', costSource: s.length ? 'suppliers' : 'quote' };
  });
}
async function myCommission(id) { const R = await commissionRows(id); return { pending: R.filter(r => r.status === 'pending').reduce((s, r) => s + r.com, 0), earned: R.filter(r => r.status === 'earned').reduce((s, r) => s + r.com - r.paidOut, 0), paid: R.reduce((s, r) => s + r.paidOut, 0), rows: R }; }
async function viewTeam() {
  $('#view').innerHTML = '<div class="page"><div class="skel"></div></div>';
  const [{ data: lb }, mine] = await Promise.all([sb.rpc('team_stats'), myCommission(S.me.id)]);
  $('#view').innerHTML = `<div class="page"><h2>Team</h2>
  <h3>Leaderboard</h3><table class="list"><tr><th>#</th><th>Name</th><th>Proposals this month</th><th>Proposals sent</th><th>Opened</th><th>Won</th><th>Won value</th><th>Open pipeline</th></tr>${(lb || []).map((r, i) => `<tr ${r.id === S.me.id ? 'class="me"' : ''}><td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td><b>${esc(r.full_name || '–')}</b></td><td>${r.sent_month}</td><td>${r.sent}</td><td>${r.opened}</td><td>${r.won}</td><td>${money(r.won_value)}</td><td>${money(r.pipeline)}</td></tr>`).join('')}</table>
  <h3>My commission (${Math.round(SET.commission_rate * 100)}% of the real margin)</h3>
  <div class="stats"><div><b>${money(mine.pending)}</b><small>Pending (client not fully paid)</small></div><div><b>${money(mine.earned)}</b><small>Earned, to be paid</small></div><div><b>${money(mine.paid)}</b><small>Paid to me</small></div><div><b>${mine.rows.length}</b><small>Won deals</small></div></div>
  ${mine.rows.length ? `<table class="list"><tr><th>Deal</th><th>Revenue</th><th>Costs</th><th>Margin</th><th>Commission</th><th>Status</th></tr>${mine.rows.map(r => `<tr><td>${esc(r.client_name || r.name)}</td><td>${money(r.revenue)}</td><td>${money(r.cost)} <small class="sub">${r.costSource}</small></td><td>${money(r.margin)}</td><td><b>${money(r.com)}</b></td><td><span class="pill ${r.status === 'paid' ? 'won' : r.status === 'earned' ? 'viewed' : ''}">${r.status}</span></td></tr>`).join('')}</table>` : '<div class="note">Win your first deal to see your commission here.</div>'}
  <div class="note">Commission is ${Math.round(SET.commission_rate * 100)}% of the real margin (client payments minus supplier costs), earned when the client has paid in full and paid monthly against your invoice.</div></div>`;
}

/* ---------- ADMIN EXTRAS ---------- */
async function adminExtras(root) {
  const [rows, { data: sug }] = await Promise.all([commissionRows(null), sb.from('hotel_suggestions').select('*').eq('status', 'open').order('created_at')]);
  const C = SET.company || {};
  root.insertAdjacentHTML('beforeend', `<h3>Commissions to pay</h3>${rows.filter(r => r.status === 'earned').length ? `<table class="list"><tr><th>Freelancer</th><th>Deal</th><th>Margin</th><th>Commission</th><th>Already paid</th><th></th></tr>${rows.filter(r => r.status === 'earned').map(r => `<tr><td>${esc(nameOf(r.owner))}</td><td>${esc(r.client_name || r.name)}</td><td>${money(r.margin)}</td><td><b>${money(r.com)}</b></td><td>${money(r.paidOut)}</td><td><button class="btn small" data-pay="${r.id}" data-amt="${Math.round((r.com - r.paidOut) * 100) / 100}" data-fl="${r.owner}">Record payout</button></td></tr>`).join('')}</table>` : '<div class="note">Nothing to pay right now.</div>'}
  ${rows.filter(r => r.status === 'pending').length ? `<div class="note">${rows.filter(r => r.status === 'pending').length} won deals with commission pending client payment: ${money(rows.filter(r => r.status === 'pending').reduce((s, r) => s + r.com, 0))}.</div>` : ''}
  <h3>Hotel edits suggested by the team (${(sug || []).length})</h3>${(sug || []).map(s => `<div class="card pad"><b>${esc(s.hotel_k)}</b> <small class="sub">by ${esc(nameOf(s.owner))} · ${ago(s.created_at)}</small><div class="sub">${Object.entries(s.changes || {}).map(([k, v]) => `<b>${esc(k)}</b>: ${esc(v)}`).join('<br>')}${s.note ? '<br><i>' + esc(s.note) + '</i>' : ''}</div><div class="btnrow"><button class="btn sea small" data-sok="${s.id}">Apply</button><button class="btn alt small" data-sno="${s.id}">Reject</button><button class="btn alt small" data-sopen="${esc(s.hotel_k)}">Open card</button></div></div>`).join('') || '<div class="note">No open suggestions.</div>'}
  <h3>Settings</h3><div class="form">
  <label>Commission rate %<input id="stCom" type="number" value="${Math.round(SET.commission_rate * 100)}"></label><label>Margin floor %<input id="stFl" type="number" value="${SET.margin_floor}"></label>
  ${[['legal_name', 'Legal name'], ['trade_name', 'Trade name'], ['address', 'Registered address'], ['nif', 'NIF'], ['rnavt', 'RNAVT number'], ['iban', 'IBAN'], ['bic', 'BIC'], ['email', 'Contact email'], ['phone', 'Phone']].map(([k, l]) => `<label>${l}<input data-co="${k}" value="${esc(C[k] || '')}"></label>`).join('')}
  <label class="full">Contract template (English, HTML with {{placeholders}})<textarea id="stCtEn" rows="6" style="font-family:monospace;font-size:11.5px">${esc(SET.contract_en || CONTRACT_TPL.en)}</textarea></label>
  <label class="full">Contract template (French)<textarea id="stCtFr" rows="6" style="font-family:monospace;font-size:11.5px">${esc(SET.contract_fr || CONTRACT_TPL.fr)}</textarea></label></div>
  <div class="btnrow"><button class="btn sea" id="stSave">Save settings</button></div>`);
  $$('[data-pay]', root).forEach(x => x.onclick = async () => { const r = await ask('Record commission payout', [{ k: 'a', label: 'Amount paid €', type: 'number', value: x.dataset.amt, req: true }, { k: 'ref', label: 'Reference (freelancer invoice no.)' }], 'Record'); if (!r || !num(r.a)) return; const a = r.a, ref = r.ref; const { error } = await sb.from('commission_payouts').insert({ freelancer: x.dataset.fl, offer_id: x.dataset.pay, amount: +a, ref }); if (error) return toast(errMsg(error)); toast('Payout recorded'); viewAdmin(); });
  $$('[data-sok]', root).forEach(x => x.onclick = async () => { const s = sug.find(y => y.id == x.dataset.sok); const h = await getHotel(s.hotel_k); if (!h) return; const data = { ...h, ...s.changes, vfd: dIso(new Date()) }; delete data.k; const { error } = await sb.from('hotels').update({ data }).eq('k', s.hotel_k); if (error) return toast(errMsg(error)); await sb.from('hotel_suggestions').update({ status: 'applied', decided_by: S.me.id, decided_at: new Date().toISOString() }).eq('id', s.id); delete cache.h[s.hotel_k]; toast('Applied'); viewAdmin(); });
  $$('[data-sno]', root).forEach(x => x.onclick = async () => { await sb.from('hotel_suggestions').update({ status: 'rejected', decided_by: S.me.id, decided_at: new Date().toISOString() }).eq('id', x.dataset.sno); viewAdmin(); });
  $$('[data-sopen]', root).forEach(x => x.onclick = () => openHotel(x.dataset.sopen));
  $('#stSave', root).onclick = async () => { const co = { ...C }; $$('[data-co]', root).forEach(el => co[el.dataset.co] = el.value.trim()); const up = [{ key: 'commission_rate', value: (+$('#stCom').value || 30) / 100 }, { key: 'margin_floor', value: +$('#stFl').value || 15 }, { key: 'company', value: co }, { key: 'contract_en', value: $('#stCtEn').value }, { key: 'contract_fr', value: $('#stCtFr').value }]; const { error } = await sb.from('app_settings').upsert(up.map(u => ({ ...u, updated_at: new Date().toISOString() }))); if (error) return toast(errMsg(error)); await loadSettings(); toast('Settings saved'); };
}

/* ---------- HOTEL SUGGEST-AN-EDIT ---------- */
function suggestEdit(h) {
  const F = [['em', 'Email'], ['cn', 'Contact person'], ['ph', 'Phone'], ['cc', 'Cc emails'], ['rooms', 'Rooms'], ['mc', 'Meeting pax'], ['web', 'Website'], ['nt', 'Note to add']];
  const md = modal(`<div class="shead"><h3>Suggest an edit · ${esc(h.n)}</h3><button class="x" data-cx>✕</button></div><div class="sbody"><div class="note">Fill only what changed. The admin or a planner approves it.</div><div class="form">${F.map(([k, l]) => `<label>${l}<input data-sg="${k}" placeholder="${esc(h[k] ?? '')}"></label>`).join('')}<label class="full">Explain (source, date…)<textarea id="sgN" rows="2"></textarea></label></div><button class="btn sea" id="sgS">Send suggestion</button></div>`);
  $$('[data-cx]', md).forEach(x => x.onclick = closeModal);
  $('#sgS').onclick = async () => { const ch = {}; $$('[data-sg]', md).forEach(el => { const v = el.value.trim(); if (v) ch[el.dataset.sg] = el.dataset.sg === 'nt' ? [h.nt, `${dIso(new Date())} ${S.me.full_name}: ${v}`].filter(Boolean).join(' | ') : (['rooms', 'mc'].includes(el.dataset.sg) ? +v : v); }); if (!Object.keys(ch).length && !val(md, '#sgN')) return; const { error } = await sb.from('hotel_suggestions').insert({ hotel_k: h.k, changes: ch, note: val(md, '#sgN') }); if (error) return toast(errMsg(error)); closeModal(); toast('Thanks! Suggestion sent'); };
}

/* ---------------- admin ---------------- */
async function viewAdmin() {
  $('#view').innerHTML = '<div class="page"><h2>Admin</h2><div class="skel"></div></div>';
  const [st, act, offers] = await Promise.all([sb.from('freelancer_stats').select('*'), sb.rpc('admin_activity', { days: 7 }), sb.from('offers').select('status,total,currency,created_at,view_count')]);
  const S2 = st.data || [], A = act.data || [], O = offers.data || [];
  const sent = O.filter(o => o.status !== 'draft'), won = O.filter(o => o.status === 'won');
  $('#view').innerHTML = `<div class="page"><h2>Admin</h2>
  <div class="stats"><div><b>${sent.length}</b><small>Offers sent</small></div><div><b>${O.filter(o => ['viewed', 'won', 'lost'].includes(o.status)).length}</b><small>Opened by clients</small></div><div><b>${won.length}</b><small>Won</small></div><div><b>${money(won.reduce((s, o) => s + (+o.total || 0), 0))}</b><small>Won value</small></div></div>
  <h3>Freelancers</h3>
  <table class="list"><tr><th>Name</th><th>Email</th><th>Role</th><th>Sent</th><th>Opened</th><th>Won</th><th>Won value</th><th>Conversion</th><th>Emails</th><th>Last offer</th><th>Actions 7d</th><th>Blocked</th><th>Access</th></tr>
  ${S2.map(p => `<tr><td>${esc(p.full_name || '–')}</td><td>${esc(p.email)}</td><td>${p.id === S.me.id ? esc(p.role) : `<select data-role="${p.id}">${['freelancer', 'planner', 'admin'].map(r => `<option ${p.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select>`}</td><td>${p.offers_sent}</td><td>${p.offers_viewed}</td><td>${p.offers_won}</td><td>${money(p.revenue_won)}</td><td>${p.offers_sent ? Math.round(100 * p.offers_won / p.offers_sent) + '%' : '–'}</td><td>${p.emails ?? 0}</td><td>${fdate(p.last_offer)}</td><td>${p.actions_7d}</td><td>${p.blocks ? `<b style="color:#9a3b22">${p.blocks}</b>` : 0}</td>
  <td>${p.id === S.me.id ? '–' : `<button class="btn ${p.active ? 'danger' : 'sea'}" data-tog="${p.id}" data-a="${p.active ? 1 : 0}">${p.active ? 'Disable' : 'Enable'}</button>`}</td></tr>`).join('')}</table>
  <div class="note">To add a freelancer: Supabase → Authentication → Users → “Invite user” with their email. They receive an email, choose a password and land here. Ask Claude to do it for you anytime.</div>
  <h3>Usage, last 7 days</h3>
  ${A.length ? `<table class="list"><tr><th>Day</th><th>Who</th><th>Searches</th><th>Cards opened</th><th>Blocked</th></tr>${A.map(r => `<tr><td>${fdate(r.day)}</td><td>${esc(r.full_name || r.email || '–')}</td><td>${r.searches}</td><td>${r.cards}</td><td>${r.blocked ? `<b style="color:#9a3b22">${r.blocked}</b>` : 0}</td></tr>`).join('')}</table>` : '<div class="empty">No activity yet.</div>'}
  <div class="note">Limits per freelancer: 300 searches and 120 opened cards per hour, 24 results per page. Anything above is blocked and shown here.</div></div>`;
  $$('[data-role]').forEach(sl => sl.onchange = async () => { const { error } = await sb.from('profiles').update({ role: sl.value }).eq('id', sl.dataset.role); toast(error ? errMsg(error) : 'Role updated'); });
  adminExtras($('#view .page'));
  $$('[data-tog]').forEach(b => b.onclick = async () => {
    const active = b.dataset.a !== '1';
    const { error } = await sb.from('profiles').update({ active }).eq('id', b.dataset.tog);
    if (error) return toast(errMsg(error)); toast(active ? 'Access enabled' : 'Access disabled'); viewAdmin();
  });
}

boot().catch(e => { console.error(e); $('#app').innerHTML = `<div class="boot">Could not load: ${esc(errMsg(e))}</div>`; });
})();
