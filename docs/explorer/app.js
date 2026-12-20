/* PSV Explorer · secure multi-user hotel & activity quoting */
(() => {
'use strict';
const SB_URL = 'https://sjdrvboqweyxuujumbkc.supabase.co';
const SB_KEY = 'sb_publishable_hFc3X1cHLB9dE-pFEL7zMw_bjQ86I6D';
const MEDIA = 'https://media.permanentsummervoyages.com';
const OFFER_URL = 'https://permanentsummervoyages.com/offer/?t=';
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
  S.draft = store.get('psv_draft_' + me.id) || newDraft();
  const { data: f } = await sb.rpc('facets'); S.facets = f || {};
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
      <button data-v="offers">${admin ? 'All offers' : 'My offers'}</button>${admin ? '<button data-v="admin">Admin</button>' : ''}
    </nav>
    <div class="hright"><span class="who">${esc(S.me.full_name || S.me.email)}</span>
      <button class="hbtn" id="obtn">Offer <b id="oc">0</b></button>
      <button class="hbtn ghost" id="pw" title="Change my password">Password</button><button class="hbtn ghost" id="out" title="Sign out">Sign out</button></div>
  </header>
  <div id="view"></div>
  <div class="scrim" id="scrim"></div>
  <div class="sheet" id="drawer"></div>
  <div class="sheet wide" id="builder"></div>
  <div class="wm" style="background-image:${watermark()}"></div>`;
  $$('#nav button').forEach(b => b.onclick = () => go(b.dataset.v));
  $('#obtn').onclick = openBuilder;
  $('#out').onclick = async () => { await sb.auth.signOut(); location.reload(); };
  $('#pw').onclick = () => { mustSetPassword = true; renderSetPassword(); };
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
  $$('#grid [data-add]').forEach(el => el.onclick = () => addHotelToOffer(el.dataset.add));
}

function hCard(h) {
  const inOffer = S.draft.items.some(i => i.k === h.k);
  return `<div class="card"><div class="cover" data-open="${esc(h.k)}" style="${bg(cover(h.venue_url))}">
    <span class="badge">${esc(h.status || 'Prospect')}</span>${h.has_rates ? '<span class="rates">Rates</span>' : ''}</div>
    <div class="body"><div class="name" data-open="${esc(h.k)}">${esc(h.name)}</div>
    <div class="sub">${esc([h.city, h.country].filter(Boolean).join(', '))}</div>
    <div class="meta">${h.rooms ? `<span>${h.rooms} rooms</span>` : ''}${h.meeting_cap ? `<span>${h.meeting_cap} pax meeting</span>` : ''}${h.rating ? `<span>★ ${fmtN(h.rating)}</span>` : ''}${h.price_level && h.price_level !== 'Uncategorised' ? `<span>${esc(h.price_level)}</span>` : ''}${h.setting ? `<span>${esc(h.setting)}</span>` : ''}</div>
    <div class="acts"><button data-open="${esc(h.k)}">Details</button><button class="add ${inOffer ? 'in' : ''}" data-add="${esc(h.k)}">${inOffer ? '✓ In offer' : '+ Offer'}</button></div></div></div>`;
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
  const inOffer = S.draft.items.some(i => i.k === k);
  const cc = String(h.cc || '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
  d.innerHTML = `<div class="shead"><h3>${esc(h.n)}</h3><button class="x" data-x>✕</button></div>
  <div class="hero" style="${bg(cover(h.vp))}"></div>
  <div class="sbody">
    <div class="sub" style="margin-bottom:10px">${esc([h.a, h.c].filter(Boolean).join(', '))} · ${esc(h.st || 'Prospect')}${h.ty ? ' · ' + esc(h.ty) : ''}</div>
    ${h.vt ? `<div class="note">Client-facing name: <b>${esc(h.vt)}</b>. The real hotel name is never shown to clients.</div>` : ''}
    <div class="kv"><div><b>${fmtN(h.rooms)}</b><small>Rooms</small></div><div><b>${fmtN(h.mc)}</b><small>Meeting pax</small></div><div><b>${fmtN(h.mr)}</b><small>Meeting rooms</small></div><div><b>${h.rt ? '★ ' + fmtN(h.rt) : '–'}</b><small>Our rating</small></div>
    <div><b>${h.cost ? money(h.cost) : '–'}</b><small>Ref. cost</small></div><div><b>${fmtN(h.sold)}</b><small>Groups sold</small></div><div><b>${esc(h.pl && h.pl !== 'Uncategorised' ? h.pl : '–')}</b><small>Price level</small></div><div><b style="font-size:13px">${esc(h.set || '–')}</b><small>Setting</small></div></div>
    <div class="btnrow"><button class="btn ${inOffer ? 'alt' : 'sea'}" id="dAdd">${inOffer ? '✓ In current offer' : '+ Add to offer'}</button>${S.me.role === 'admin' ? '<button class="btn alt" id="dEdit">Edit card</button>' : ''}</div>
    <div class="sec"><h5>Contacts</h5>${h.cn ? `<p style="margin-bottom:6px"><b>${esc(h.cn)}</b></p>` : ''}${h.em ? contactLine('Email', h.em) : ''}${cc.map(c => contactLine('Cc', c)).join('')}${h.ph ? contactLine('Phone', h.ph) : ''}${!h.em && !h.ph && !cc.length ? '<p class="sub">No contact on file.</p>' : ''}</div>
    <div class="sec links">${h.web ? `<a href="${esc(h.web)}" target="_blank" rel="noopener">Website ↗</a>` : ''}${h.maps ? `<a href="${esc(h.maps)}" target="_blank" rel="noopener">Map ↗</a>` : ''}${h.vp ? `<a href="${esc(h.vp)}" target="_blank" rel="noopener">Venue page (client) ↗</a>` : ''}</div>
    ${h.kt ? `<div class="sec"><h5>Key terms</h5><p>${esc(h.kt)}</p></div>` : ''}
    ${h.rc ? `<div class="sec"><h5>Rates & conditions</h5>${rcHTML(h.rc)}</div>` : ''}
    ${h.nt ? `<div class="sec"><h5>Notes</h5><p>${LINES(h.nt).map(esc).join('\n')}</p></div>` : ''}
    ${h.docs ? `<div class="sec"><h5>Documents</h5>${docsHTML(h.docs)}</div>` : ''}
    ${h.upd ? `<div class="sec"><h5>Last update</h5><p class="sub">${esc(typeof h.upd === 'object' ? JSON.stringify(h.upd) : h.upd)}</p></div>` : ''}
  </div>`;
  bindDrawer();
  $('#dAdd').onclick = () => { addHotelToOffer(k); openHotel(k); };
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
    const inOffer = S.draft.items.some(i => i.k === a.k);
    return `<div class="card"><div class="body"><div class="name" data-open="${esc(a.k)}">${esc(a.name)}</div>
    <div class="sub">${esc([a.city, a.country].filter(Boolean).join(', '))}</div>
    <div class="meta">${(a.category || '').split(',').filter(Boolean).map(c => `<span>${esc(c.trim())}</span>`).join('')}${a.duration ? `<span>${esc(a.duration)}</span>` : ''}${a.capacity ? `<span>${esc(a.capacity)} pax</span>` : ''}</div>
    ${a.price ? `<div class="sub"><b>${esc(a.price)}</b></div>` : ''}${a.venue ? `<div class="sub">at ${esc(a.venue)}</div>` : ''}
    <div class="acts"><button data-open="${esc(a.k)}">Details</button><button class="add ${inOffer ? 'in' : ''}" data-add="${esc(a.k)}">${inOffer ? '✓ In offer' : '+ Offer'}</button></div></div></div>`;
  }).join('') : '<div class="empty">No activity matches.</div>';
  $('#more').hidden = !(A.rows.length < A.total && A.page < 20);
  $$('#grid [data-open]').forEach(el => el.onclick = () => openAct(el.dataset.open));
  $$('#grid [data-add]').forEach(el => el.onclick = () => addActToOffer(el.dataset.add));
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
  <div class="btnrow"><button class="btn sea" id="dAdd">+ Add to offer</button></div>
  ${a.d ? `<div class="sec"><h5>Description</h5><p>${esc(a.d)}</p></div>` : ''}
  ${a.inc ? `<div class="sec"><h5>Included</h5><p>${esc(a.inc)}</p></div>` : ''}
  <div class="sec"><h5>Provider</h5>${a.co ? `<p><b>${esc(a.co)}</b></p>` : ''}${a.cn ? `<p>${esc(a.cn)}</p>` : ''}${a.em ? contactLine('Email', a.em) : ''}${a.ph ? contactLine('Phone', a.ph) : ''}${a.addr ? contactLine('Address', a.addr) : ''}</div>
  <div class="sec links">${a.web ? `<a href="${esc(a.web)}" target="_blank" rel="noopener">Website ↗</a>` : ''}</div>
  ${a.nt ? `<div class="sec"><h5>Notes</h5><p>${esc(a.nt)}</p></div>` : ''}</div>`;
  bindDrawer();
  $('#dAdd').onclick = () => addActToOffer(k);
}

/* ---------------- offer builder ---------------- */
function newDraft() { return { id: null, client_name: '', client_email: '', title: '', dates: '', pax: '', intro: '', currency: 'EUR', items: [], status: 'draft' }; }
function saveDraftLocal() { store.set('psv_draft_' + S.me.id, S.draft); updateCount(); }
function updateCount() { const c = $('#oc'); if (c) c.textContent = S.draft.items.length; }
function refreshGrids() { if (S.view === 'hotels' && S.hotels.rows.length) paintHotels(); if (S.view === 'acts' && S.acts.rows.length) paintActs(); }

async function addHotelToOffer(k) {
  if (S.draft.items.some(i => i.k === k)) { S.draft.items = S.draft.items.filter(i => i.k !== k); saveDraftLocal(); refreshGrids(); toast('Removed from offer'); return; }
  const h = await getHotel(k); if (!h) return;
  const area = [h.a, h.c].filter(Boolean).join(', ');
  S.draft.items.push({ type: 'hotel', k, internal: h.n, label: h.vt || `Hotel in ${h.a || h.c || ''}`.trim(), area, price: '', qty: 1, unit: 'per night', note: '', photos: [cover(h.vp), ...photos(h.vp)].filter(Boolean).slice(0, 4), link: h.vp || '' });
  saveDraftLocal(); refreshGrids(); toast('Added to offer');
}
async function addActToOffer(k) {
  if (S.draft.items.some(i => i.k === k)) { S.draft.items = S.draft.items.filter(i => i.k !== k); saveDraftLocal(); refreshGrids(); toast('Removed from offer'); return; }
  const a = await getAct(k); if (!a) return;
  const m = String(a.price || '').match(/(\d[\d.,]*)/);
  S.draft.items.push({ type: 'activity', k, internal: a.n, label: a.n, area: [a.loc, a.c].filter(Boolean).join(', '), price: m ? +m[1].replace(',', '') : '', qty: +S.draft.pax || 1, unit: 'per person', note: String(a.d || '').slice(0, 400), photos: [], link: '' });
  saveDraftLocal(); refreshGrids(); toast('Added to offer');
}
const lineTotal = i => (num(i.price) || 0) * (num(i.qty) || 0);
const draftTotal = () => S.draft.items.reduce((s, i) => s + lineTotal(i), 0);

function openBuilder() { renderBuilder(); openSheet('builder'); }
function renderBuilder() {
  const D = S.draft, b = $('#builder'), sent = D.status && D.status !== 'draft';
  b.innerHTML = `<div class="shead"><h3>${D.id ? 'Offer' : 'New offer'}${sent ? ` <span class="pill ${D.status}">${D.status}</span>` : ''}</h3><button class="x" data-bx>✕</button></div><div class="sbody">
  <div class="form">
    <label>Client name<input data-d="client_name" value="${esc(D.client_name)}" placeholder="Company or person"></label>
    <label>Client email<input data-d="client_email" type="email" value="${esc(D.client_email)}"></label>
    <label class="full">Offer title<input data-d="title" value="${esc(D.title)}" placeholder="e.g. Team offsite in Lisbon, May 2027"></label>
    <label>Dates<input data-d="dates" value="${esc(D.dates)}" placeholder="12 to 15 May 2027"></label>
    <label>Guests<input data-d="pax" type="number" min="1" value="${esc(D.pax)}"></label>
    <label class="full">Message to the client<textarea data-d="intro" rows="3" placeholder="A short personal intro shown at the top of the offer">${esc(D.intro)}</textarea></label>
  </div>
  <h3 style="font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin:18px 0 4px">Items (${D.items.length})</h3>
  ${D.items.length ? '' : '<div class="note">Add hotels or activities with “+ Offer” from the search pages.</div>'}
  ${D.items.map((i, n) => `<div class="item"><div class="ph" style="${i.photos?.[0] ? `background-image:url('${esc(i.photos[0])}')` : ''}"></div><div>
    <div class="sub" style="margin-bottom:5px">${i.type === 'hotel' ? 'Hotel' : 'Activity'} · internal: <b>${esc(i.internal || '')}</b></div>
    <div class="f"><input data-i="${n}" data-f="label" value="${esc(i.label)}" placeholder="Name shown to client"><input data-i="${n}" data-f="price" type="number" step="any" value="${esc(i.price)}" placeholder="Price"><input data-i="${n}" data-f="qty" type="number" step="any" value="${esc(i.qty)}" placeholder="Qty"><button class="rm" data-rm="${n}" title="Remove">✕</button>
    <input data-i="${n}" data-f="area" value="${esc(i.area)}" placeholder="Area" style="grid-column:1/2"><input data-i="${n}" data-f="unit" value="${esc(i.unit || '')}" placeholder="Unit (per night…)" style="grid-column:2/4"><span class="sub" style="align-self:center;text-align:right">${money(lineTotal(i), D.currency)}</span>
    <textarea data-i="${n}" data-f="note" placeholder="Details shown to the client (room type, board, what's included…)">${esc(i.note)}</textarea></div></div></div>`).join('')}
  <div class="tot">Total ${money(draftTotal(), D.currency)}</div>
  <div class="note">Clients see the client-facing names, photos, your details and prices. Real hotel names, contacts and net rates are never shown.</div>
  <div class="btnrow"><button class="btn alt" id="bSave">Save draft</button><button class="btn hot" id="bSend" ${D.items.length ? '' : 'disabled'}>${sent ? 'Update offer & get link' : 'Create offer link'}</button><button class="btn alt" id="bNew" style="margin-left:auto">Start a new offer</button></div>
  <div id="bLink"></div></div>`;
  $$('#builder [data-bx]').forEach(x => x.onclick = closeSheets);
  $$('#builder [data-d]').forEach(el => el.oninput = () => { D[el.dataset.d] = el.value; saveDraftLocal(); });
  $$('#builder [data-i]').forEach(el => el.oninput = () => { const it = D.items[+el.dataset.i]; it[el.dataset.f] = el.value; saveDraftLocal(); if (['price', 'qty'].includes(el.dataset.f)) { el.closest('.f').querySelector('span.sub').textContent = money(lineTotal(it), D.currency); $('#builder .tot').textContent = 'Total ' + money(draftTotal(), D.currency); } });
  $$('#builder [data-rm]').forEach(el => el.onclick = () => { D.items.splice(+el.dataset.rm, 1); saveDraftLocal(); renderBuilder(); refreshGrids(); });
  $('#bSave').onclick = () => persist(false);
  $('#bSend').onclick = () => persist(true);
  $('#bNew').onclick = () => { if (D.items.length && !D.id && !confirm('Discard this unsaved offer?')) return; S.draft = newDraft(); saveDraftLocal(); renderBuilder(); refreshGrids(); };
  if (D.public_token && sent) showLink();
}

async function persist(send) {
  const D = S.draft;
  if (send && !D.client_name.trim()) { toast('Add the client name first'); return; }
  const row = { client_name: D.client_name, client_email: D.client_email, title: D.title, dates: D.dates, pax: num(D.pax), intro: D.intro, currency: D.currency || 'EUR', items: D.items, total: draftTotal() };
  if (send) { row.status = (D.status && D.status !== 'draft') ? D.status : 'sent'; if (!D.sent_at) row.sent_at = new Date().toISOString(); }
  const q = D.id ? sb.from('offers').update(row).eq('id', D.id).select().single() : sb.from('offers').insert(row).select().single();
  const { data, error } = await q;
  if (error) { toast(errMsg(error)); return; }
  Object.assign(D, { id: data.id, public_token: data.public_token, status: data.status, sent_at: data.sent_at });
  saveDraftLocal(); renderBuilder(); toast(send ? 'Offer link ready' : 'Draft saved');
}
function showLink() {
  const D = S.draft, url = OFFER_URL + D.public_token;
  const subj = encodeURIComponent(D.title || 'Your proposal from Permanent Summer Voyages');
  const body = encodeURIComponent(`Hi ${D.client_name.split(' ')[0] || ''},\n\nPlease find your proposal here:\n${url}\n\nLet me know if you have any questions.\n\nBest regards,\n${S.me.full_name || ''}`);
  $('#bLink').innerHTML = `<div class="note ok">Offer link (send it from your own email):</div><div class="contact"><span>${esc(url)}</span><button id="cpl">Copy</button></div>
  <div class="btnrow"><a class="btn sea" href="mailto:${esc(D.client_email)}?subject=${subj}&body=${body}">Open in my email</a><a class="btn alt" href="${esc(url)}" target="_blank" rel="noopener">Preview as client ↗</a></div>`;
  $('#cpl').onclick = async () => { try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { toast('Copy failed'); } };
}

/* ---------------- offers list ---------------- */
async function loadPeople() {
  if (S.me.role !== 'admin') return;
  const { data } = await sb.from('profiles').select('id,full_name,email,role,active');
  S.people = Object.fromEntries((data || []).map(p => [p.id, p]));
}
async function viewOffers() {
  const admin = S.me.role === 'admin';
  $('#view').innerHTML = `<div class="page"><h2>${admin ? 'All offers' : 'My offers'}</h2>
  <div class="btnrow">${admin ? '<select id="oAgent" class="inp" style="width:auto"><option value="">All freelancers</option></select>' : ''}
  <select id="oSt" class="inp" style="width:auto"><option value="">All statuses</option><option>draft</option><option>sent</option><option>viewed</option><option>won</option><option>lost</option></select>
  <button class="btn sea" id="oNew" style="margin-left:auto">+ New offer</button></div><div id="olist"><div class="skel"></div></div></div>`;
  $('#oNew').onclick = () => { S.draft = newDraft(); saveDraftLocal(); openBuilder(); };
  await loadPeople();
  if (admin) $('#oAgent').innerHTML += Object.values(S.people).map(p => `<option value="${p.id}">${esc(p.full_name || p.email)}</option>`).join('');
  const { data, error } = await sb.from('offers').select('*').order('created_at', { ascending: false }).limit(1000);
  if (error) { $('#olist').innerHTML = `<div class="empty">${esc(errMsg(error))}</div>`; return; }
  S.offers = data || [];
  const paint = () => {
    const ag = admin ? $('#oAgent').value : '', st = $('#oSt').value;
    const rows = S.offers.filter(o => (!ag || o.owner === ag) && (!st || o.status === st));
    $('#olist').innerHTML = rows.length ? `<table class="list"><tr><th>Created</th>${admin ? '<th>Freelancer</th>' : ''}<th>Client</th><th>Offer</th><th>Total</th><th>Status</th><th>Views</th><th></th></tr>
    ${rows.map(o => `<tr class="click" data-o="${o.id}"><td>${fdate(o.created_at)}</td>${admin ? `<td>${esc(S.people[o.owner]?.full_name || S.people[o.owner]?.email || '')}</td>` : ''}<td>${esc(o.client_name)}</td><td>${esc(o.title || '–')}<div class="sub">${(o.items || []).length} items</div></td><td>${money(o.total, o.currency)}</td>
    <td><span class="pill ${o.status}">${o.status}</span></td><td>${o.view_count}${o.last_viewed_at ? `<div class="sub">${ago(o.last_viewed_at)}</div>` : ''}</td>
    <td style="white-space:nowrap">${o.status !== 'draft' ? `<button class="btn alt" data-won="${o.id}">Won</button> <button class="btn alt" data-lost="${o.id}">Lost</button>` : ''} <button class="btn alt" data-dup="${o.id}" title="Duplicate">⧉</button></td></tr>`).join('')}</table>`
      : '<div class="empty">No offers yet.</div>';
    $$('#olist [data-o]').forEach(tr => tr.onclick = e => { if (e.target.closest('button')) return; const o = S.offers.find(x => x.id === tr.dataset.o); loadOffer(o); });
    $$('#olist [data-won]').forEach(b => b.onclick = () => setStatus(b.dataset.won, 'won'));
    $$('#olist [data-lost]').forEach(b => b.onclick = () => setStatus(b.dataset.lost, 'lost'));
    $$('#olist [data-dup]').forEach(b => b.onclick = () => { const o = S.offers.find(x => x.id === b.dataset.dup); loadOffer({ ...o, id: null, public_token: null, status: 'draft', sent_at: null, title: (o.title || '') + ' (copy)' }); });
  };
  if (admin) $('#oAgent').onchange = paint; $('#oSt').onchange = paint; paint();
}
function loadOffer(o) {
  S.draft = { id: o.id, public_token: o.public_token, status: o.status, sent_at: o.sent_at, client_name: o.client_name || '', client_email: o.client_email || '', title: o.title || '', dates: o.dates || '', pax: o.pax ?? '', intro: o.intro || '', currency: o.currency || 'EUR', items: o.items || [] };
  if (o.owner && o.owner !== S.me.id) S.draft._readonlyOwner = o.owner;
  saveDraftLocal(); openBuilder();
}
async function setStatus(id, status) {
  const { error } = await sb.from('offers').update({ status, closed_at: new Date().toISOString() }).eq('id', id);
  if (error) return toast(errMsg(error)); toast('Marked ' + status); viewOffers();
}

/* ---------------- admin ---------------- */
async function viewAdmin() {
  $('#view').innerHTML = '<div class="page"><h2>Admin</h2><div class="skel"></div></div>';
  const [st, act, offers] = await Promise.all([sb.from('freelancer_stats').select('*'), sb.rpc('admin_activity', { days: 7 }), sb.from('offers').select('status,total,currency,created_at')]);
  const S2 = st.data || [], A = act.data || [], O = offers.data || [];
  const sent = O.filter(o => o.status !== 'draft'), won = O.filter(o => o.status === 'won');
  $('#view').innerHTML = `<div class="page"><h2>Admin</h2>
  <div class="stats"><div><b>${sent.length}</b><small>Offers sent</small></div><div><b>${O.filter(o => ['viewed', 'won', 'lost'].includes(o.status)).length}</b><small>Opened by clients</small></div><div><b>${won.length}</b><small>Won</small></div><div><b>${money(won.reduce((s, o) => s + (+o.total || 0), 0))}</b><small>Won value</small></div></div>
  <h3>Freelancers</h3>
  <table class="list"><tr><th>Name</th><th>Email</th><th>Role</th><th>Sent</th><th>Opened</th><th>Won</th><th>Won value</th><th>Conversion</th><th>Last offer</th><th>Actions 7d</th><th>Blocked</th><th>Access</th></tr>
  ${S2.map(p => `<tr><td>${esc(p.full_name || '–')}</td><td>${esc(p.email)}</td><td>${esc(p.role)}</td><td>${p.offers_sent}</td><td>${p.offers_viewed}</td><td>${p.offers_won}</td><td>${money(p.revenue_won)}</td><td>${p.offers_sent ? Math.round(100 * p.offers_won / p.offers_sent) + '%' : '–'}</td><td>${fdate(p.last_offer)}</td><td>${p.actions_7d}</td><td>${p.blocks ? `<b style="color:#9a3b22">${p.blocks}</b>` : 0}</td>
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
