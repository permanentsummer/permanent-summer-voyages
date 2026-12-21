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
      <button data-v="hotels">Hotels</button><button data-v="acts">Activities</button>
      <button data-v="offers">${admin ? 'All projects' : 'My projects'}</button>${admin ? '<button data-v="admin">Admin</button>' : ''}
    </nav>
    <div class="hright"><span class="who">${esc(S.me.full_name || S.me.email)}</span>
      <button class="hbtn" id="obtn" title="Current project: shortlist, emails, quote"><span id="pjn">Project</span> <b id="oc">0</b></button>
      <button class="hbtn ghost" id="pw" title="My details, signature and password">Me</button><button class="hbtn ghost" id="out" title="Sign out">Sign out</button></div>
  </header>
  <div id="view"></div>
  <div class="scrim" id="scrim"></div>
  <div class="sheet" id="drawer"></div>
  <div class="sheet" id="panel"></div>
  <div class="sheet wide" id="mailer"></div>
  <div class="sheet wide" id="proposal"></div>
  <div class="overlay" id="guidePick" hidden></div>
  <div class="wm" style="background-image:${watermark()}"></div>`;
  $$('#nav button').forEach(b => b.onclick = () => go(b.dataset.v));
  $('#obtn').onclick = openPanel;
  $('#out').onclick = async () => { await sb.auth.signOut(); location.reload(); };
  $('#pw').onclick = openProfile;
  $('#scrim').onclick = closeSheets;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheets(); });
  document.addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });
  document.addEventListener('copy', e => { if (!e.target.closest || !e.target.closest('input,textarea')) { const sel = String(getSelection()); if (sel.length > 300) e.preventDefault(); } });
  updateCount();
  go(location.hash.replace('#', '') || 'hotels');
}

function go(v) {
  if (!['hotels', 'acts', 'offers', 'admin'].includes(v)) v = 'hotels';
  if (v === 'admin' && S.me.role !== 'admin') v = 'hotels';
  S.view = v; history.replaceState(null, '', '#' + v);
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  closeSheets();
  ({ hotels: viewHotels, acts: viewActs, offers: viewOffers, admin: viewAdmin })[v]();
}

function openSheet(id) { $('#scrim').classList.add('on'); $('#' + id).classList.add('on'); }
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
    <div class="btnrow"><button class="btn ${inOffer ? 'alt' : 'sea'}" id="dAdd">${inOffer ? '✓ In ' + esc(S.pj?.name || 'project') : '+ Add to project'}</button><button class="btn" id="dMail">✉ Email this hotel</button>${S.me.role === 'admin' ? '<button class="btn alt" id="dEdit">Edit card</button>' : ''}</div>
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
  <button class="btn sea" id="pjNew">+ New project</button></div>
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
  $('#pjNew', d).onclick = async () => { const n = prompt('Project name (e.g. client and dates)', ''); if (n === null) return; await newProject(n.trim() || 'New project'); openPanel(); };
  if (!p) return;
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
  $$('[data-x]', d).forEach(b => b.onclick = closeSheets);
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
  const type = String(h.ty || '').split(',')[0].trim().toLowerCase() || (fr ? 'lieu' : 'venue');
  const where = fr ? { Beach: 'les pieds dans l\'eau', Island: 'au cœur de l\'île', Mountain: 'en pleine montagne', City: 'au cœur de la ville', Village: 'dans un village plein de charme', Remote: 'loin de tout' }[s] || 'dans un cadre superbe' : { Beach: 'right by the beach', Island: 'on the island', Mountain: 'up in the mountains', City: 'in the heart of the city', Village: 'in a charming village', Remote: 'tucked away from it all' }[s] || 'in a beautiful setting';
  const close = fr ? { Beach: 'Votre équipe travaille le matin et se baigne après le déjeuner.', Island: 'Le soleil, la mer et assez d\'espace pour bien travailler ensemble.', Mountain: 'Idéal pour des sessions concentrées et de belles marches.', City: 'Parfait si votre équipe aime bien manger et sortir le soir.', Village: 'Calme et intimiste, parfait pour réfléchir et partager de longs dîners.', Remote: 'Un vrai break pour se déconnecter et revenir avec des idées claires.' }[s] || 'Une très bonne base pour bien travailler et profiter de la destination.' : { Beach: 'Your team works in the morning and is in the sea after lunch.', Island: 'Sun, sea and plenty of space to work well together.', Mountain: 'Perfect for focused sessions and long walks to clear the head.', City: 'Great if your team loves good food and evenings out after the sessions.', Village: 'Quiet and intimate, made for big thinking and long dinners together.', Remote: 'A real reset to unplug and come back with clear ideas.' }[s] || 'A great base to work well together and enjoy the destination.';
  const size = h.rooms ? (fr ? ` avec ${h.rooms} chambres` : ` with ${h.rooms} rooms`) : ''; const meet = h.mc ? (fr ? ` et un espace de réunion jusqu'à ${h.mc} personnes` : ` and a meeting space for up to ${h.mc} people`) : '';
  if (s === 'City' && area) return fr ? `Un ${type} au cœur de ${area}${size}${meet}. ${close}` : `A ${type} in the heart of ${area}${size}${meet}. ${close}`;
  return fr ? `Un ${type} ${where}${area ? ' près de ' + area : ''}${size}${meet}. ${close}` : `A ${type} ${where}${area ? ' near ' + area : ''}${size}${meet}. ${close}`;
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
  PR.opts = PR.opts.filter(o => PH[o.k]);
  if (!PR.opts.length) PR.opts = p.data.keys.filter(k => PH[k]).slice(0, 3).map(mkOpt);
  p.data.pr = PR; drawProposal();
}
function prSave() { if (!S.pj || !PR) return; S.pj.data.pr = PR; const r = PR.opts.length ? calc(PR, PR.opts[recIdx(PR)]) : null; S.pj._total = r ? r.sell : null; saveProject(); }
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
  $('#oNew').onclick = async () => { const n = prompt('Project name (e.g. client and dates)', ''); if (n === null) return; await newProject(n.trim() || 'New project'); openPanel(); };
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
  ${S2.map(p => `<tr><td>${esc(p.full_name || '–')}</td><td>${esc(p.email)}</td><td>${esc(p.role)}</td><td>${p.offers_sent}</td><td>${p.offers_viewed}</td><td>${p.offers_won}</td><td>${money(p.revenue_won)}</td><td>${p.offers_sent ? Math.round(100 * p.offers_won / p.offers_sent) + '%' : '–'}</td><td>${p.emails ?? 0}</td><td>${fdate(p.last_offer)}</td><td>${p.actions_7d}</td><td>${p.blocks ? `<b style="color:#9a3b22">${p.blocks}</b>` : 0}</td>
  <td>${p.id === S.me.id ? '–' : `<button class="btn ${p.active ? 'danger' : 'sea'}" data-tog="${p.id}" data-a="${p.active ? 1 : 0}">${p.active ? 'Disable' : 'Enable'}</button>`}</td></tr>`).join('')}</table>
  <div class="note">To add a freelancer: Supabase → Authentication → Users → “Invite user” with their email. They receive an email, choose a password and land here. Ask Claude to do it for you anytime.</div>
  <h3>Usage, last 7 days</h3>
  ${A.length ? `<table class="list"><tr><th>Day</th><th>Who</th><th>Searches</th><th>Cards opened</th><th>Blocked</th></tr>${A.map(r => `<tr><td>${fdate(r.day)}</td><td>${esc(r.full_name || r.email || '–')}</td><td>${r.searches}</td><td>${r.cards}</td><td>${r.blocked ? `<b style="color:#9a3b22">${r.blocked}</b>` : 0}</td></tr>`).join('')}</table>` : '<div class="empty">No activity yet.</div>'}
  <div class="note">Limits per freelancer: 300 searches and 120 opened cards per hour, 24 results per page. Anything above is blocked and shown here.</div></div>`;
  $$('[data-tog]').forEach(b => b.onclick = async () => {
    const active = b.dataset.a !== '1';
    const { error } = await sb.from('profiles').update({ active }).eq('id', b.dataset.tog);
    if (error) return toast(errMsg(error)); toast(active ? 'Access enabled' : 'Access disabled'); viewAdmin();
  });
}

boot().catch(e => { console.error(e); $('#app').innerHTML = `<div class="boot">Could not load: ${esc(errMsg(e))}</div>`; });
})();
