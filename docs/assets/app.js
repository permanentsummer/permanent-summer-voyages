(function(){
const C = window.CONFIG, IMG = window.IMG, DESTS = window.DESTS, REGIONS = window.REGIONS, THEMES = window.THEMES;
const RETREATS = window.RETREATS || [], RREGIONS = window.RREGIONS || [], ACTIVITIES = window.ACTIVITIES || [];
const EVENTS = window.EVENTS || [], PACKAGES = window.PACKAGES || [], ACTLIB = window.ACTLIB || [], ACTCATS = window.ACTCATS || [], CASES = window.CASES || [];
/* STATIC mode: set by the generated pages (window.SITE = {page, lang, root}); preview uses hash routing */
const STATIC = !!window.SITE;
const ROOT = STATIC ? (window.SITE.root || "") : "";
let lang = STATIC ? window.SITE.lang : "en";
if (!STATIC) { try { const l = localStorage.getItem("ps-lang"); if (l === "en" || l === "fr") lang = l; } catch(e){} }
const state = { prefill:{}, megaOpen:null, megaRegion:"eu", rRegion:"pt", rfilter:"all", drawer:false, acat:"all", calc:{ pax:25, nights:3, level:1, dest:"", region:"", month:"", flights:1, act:"daily", ev:"retreat", dateIn:"", dateOut:"", origins:[{city:"",pax:""}], rooming:"unknown", board:"full", specials:1, selDinners:2, meeting:"av", meetDays:2, transfer:"shared", local:0, open:false } };
const t = o => (o && typeof o === "object") ? (o[lang] ?? o.fr) : o;
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* phones get the 900px version, larger screens the full one */
const img = (k, alt="", eager) => /^https?:/.test(k) ? `<img src="${k}" alt="${esc(alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">` : `<img src="${ROOT}img/${k}.jpg" srcset="${ROOT}img/m/${k}.jpg 1200w, ${ROOT}img/${k}.jpg 1800w" sizes="${eager ? "100vw" : "(max-width:820px) 100vw, 50vw"}" alt="${esc(alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
const byS = s => DESTS.find(d => d.s === s);
const byR = s => RETREATS.find(r => r.s === s);
const slugify = x => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/&/g," ").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const THEME_SLUG = { amis:["entre-amis","friends-trips"], cel:["mariages-et-celebrations","weddings-and-celebrations"], fam:["grandes-familles","extended-families"], club:["associations-et-clubs","associations-and-clubs"], sport:["equipes-sportives","sports-teams"], pil:["pelerinages","pilgrimages"], ski:["neige-et-montagne","snow-and-mountains"], sun:["soleil-d-hiver","winter-sun"], saf:["safaris-en-groupe","group-safaris"], city:["escapades-urbaines","city-breaks"] };
const byE = k => EVENTS.find(e => e.k === k);
/* two sides: business (dark) and personal travel (light) */
const B2C_KEYS = ["voyages","destinations","inspiration","voyageurs","devis"];
const sideOf = k => (B2C_KEYS.includes(k) || k.startsWith("dest-") || k.startsWith("theme-")) ? "b2c" : "b2b";
const curKey = () => STATIC ? window.SITE.page : ((location.hash || "#home").slice(1).split("/")[0] || "home");
const PAGES = {
  fr:{ home:"", voyages:"voyages/", comment:"comment-ca-marche/", partenaires:"proposer-votre-lieu/", planners:"devenir-planner/", retraites:"retraites/", brief:"organiser-une-retraite/", evenements:"evenements/", budget:"calculateur-budget/", activites:"activites-team-building/", guide:"guide-organiser-un-seminaire/", destinations:"destinations/", inspiration:"inspiration/", offres:"offres/", voyageurs:"voyageurs/", groupes:"groupes/", entreprises:"entreprises/", "a-propos":"a-propos/", appel:"reserver-un-appel/", devis:"devis/", mentions:"mentions-legales/" },
  en:{ home:"", voyages:"travel/", comment:"how-it-works/", partenaires:"list-your-venue/", planners:"become-a-planner/", retraites:"company-retreats/", brief:"plan-a-retreat/", evenements:"events/", budget:"budget-calculator/", activites:"team-building-activities/", guide:"offsite-planning-guide/", destinations:"destinations/", inspiration:"inspiration/", offres:"offers/", voyageurs:"travellers/", groupes:"groups/", entreprises:"business/", "a-propos":"about/", appel:"book-a-call/", devis:"quote/", mentions:"legal-notice/" }
};
const destSlug = (d, lg) => lg === "en" ? slugify(d.n.en) : d.s;
/* site-relative path for a route key: English at the root ("destinations/mauritius/"), French under /fr/ ("fr/destinations/maurice/") */
function pathFor(key, lg){
  lg = lg || lang; const pre = lg === "fr" ? "fr/" : "", P = PAGES[lg];
  if (key.startsWith("dest-")) { const d = byS(key.slice(5)); return d ? pre + "destinations/" + destSlug(d, lg) + "/" : pre; }
  if (key.startsWith("theme-")) { const k = key.slice(6); return pre + P.inspiration + (THEME_SLUG[k] ? THEME_SLUG[k][lg==="en"?1:0] : k) + "/"; }
  if (key === "blog") return "blog/";
  if (key.startsWith("post-")) return "blog/" + key.slice(5) + "/";
  if (key.startsWith("offre-")) return pre + P.offres + key.slice(6) + "/";
  if (key.startsWith("event-")) { const e = byE(key.slice(6)); return e ? pre + P.evenements + e.slug[lg==="en"?1:0] + "/" : pre; }
  if (key.startsWith("retraite-")) { const r = byR(key.slice(9)); return r ? pre + P.retraites + (lg === "en" ? slugify(r.n.en) : r.s) + "/" : pre; }
  return pre + (P[key] ?? "");
}
const urlFor = (key, lg) => (ROOT + pathFor(key, lg)) || "./";
/* in STATIC mode, turn every internal "#key" link into a real page URL */
const linkify = html => !STATIC ? html : html.replace(/href="#([a-z0-9-]+)(?:\/([a-z0-9-]+))?"/g, (m, k, anc) => `href="${urlFor(k)}${anc ? "#" + anc : ""}" data-k="${k}"`);
const wa = (msg) => `https://wa.me/${C.whatsapp}${msg ? "?text=" + encodeURIComponent(msg) : ""}`;

const U = {
  dest:{fr:"Destinations",en:"Destinations"}, insp:{fr:"Inspiration",en:"Inspiration"}, groups:{fr:"Groupes",en:"Groups"},
  corp:{fr:"Entreprises",en:"Business"}, about:{fr:"À propos",en:"About"}, book:{fr:"Parler à un expert",en:"Talk to our expert"},
  quote:{fr:"Demander un devis",en:"Request a quote"}, contact:{fr:"Contact",en:"Contact"},
  retreats:{fr:"Séminaires",en:"Retreats"}, retreatsLong:{fr:"Séminaires d'entreprise",en:"Company retreats"}, plan:{fr:"Organiser un séminaire",en:"Plan a retreat"},
  getProposal:{fr:"Commencer",en:"Get started"}, allRetreats:{fr:"Toutes les destinations de séminaire",en:"All retreat destinations"},
  leisure:{fr:"Voyages sur mesure",en:"Tailor-made travel"}, events:{fr:"Événements",en:"Events"}, res:{fr:"Ressources",en:"Resources"},
  calc:{fr:"Calculateur de budget",en:"Budget calculator"}, lib:{fr:"Activités de team building",en:"Team-building activities"}, guide:{fr:"Guide : organiser un séminaire",en:"Guide: planning an offsite"},
  promise:{fr:"Un échange avec notre expert, puis des propositions sur mesure",en:"A call with our expert, then tailored proposals"},
  biz:{fr:"Entreprises",en:"Business"}, perso:{fr:"Particuliers",en:"Personal"}, sol:{fr:"Solutions",en:"Solutions"},
  get3:{fr:"Parler à un expert",en:"Talk to our expert"}, host:{fr:"Proposer votre lieu",en:"List your venue"}, how:{fr:"Comment ça marche",en:"How it works"},
  travel:{fr:"Voyages",en:"Travel"}, grpB2B:{fr:"Associations, clubs & équipes",en:"Associations, clubs & teams"},
  offers:{fr:"Offres",en:"Offers"}, travellers:{fr:"Voyageurs",en:"Travellers"}, from:{fr:"À partir de",en:"From"},
  example:{fr:"Exemple à remplacer",en:"Sample, to replace"}, seeOffer:{fr:"Voir l'offre",en:"See the offer"},
  reach:{fr:"Joignable au",en:"Call us on"}, seeAll:{fr:"Voir toutes les destinations",en:"See all destinations"},
  whatsapp:{fr:"Écrire sur WhatsApp",en:"Message on WhatsApp"}, discover:{fr:"Découvrir",en:"Discover"},
  when:{fr:"Quand partir",en:"When to go"}, flight:{fr:"Y aller",en:"Getting there"}, ideal:{fr:"Idéal pour",en:"Ideal for"},
  itin:{fr:"Idée d'itinéraire",en:"Sample itinerary"}, nearby:{fr:"Dans la même région",en:"In the same region"},
  noIdea:{fr:"Vous ne savez pas où partir ?",en:"Not sure where to go?"}, inspire:{fr:"S'inspirer",en:"Get inspired"},
  indic:{fr:"Temps de vol et compagnies à titre indicatif ; nous confirmons les options exactes dans votre devis.",en:"Flight times and routings are indicative; we confirm exact options in your quote."}
};
const themeName = k => { const th = THEMES.find(x => x.k === k); return th ? t(th) : (k==="grp" ? t(U.groups) : k); };

/* ---------- shell ---------- */
function sideSwitch(){
  const sd = sideOf(curKey());
  return `<nav class="side" aria-label="${t({fr:'Espace',en:'Space'})}"><a href="#home" aria-current="${sd==='b2b'}">${t(U.biz)}</a><a href="#voyages" aria-current="${sd==='b2c'}">${t(U.perso)}</a></nav>`;
}
function header(){
  const b2c = sideOf(curKey()) === "b2c";
  const nav = b2c ? `
        <button data-mega="dest" aria-expanded="${state.megaOpen==='dest'}">${t(U.dest)}</button>
        <button data-mega="insp" aria-expanded="${state.megaOpen==='insp'}">${t(U.insp)}</button>
        <a href="#devis">${t(U.quote)}</a>
        <a href="#a-propos">${t(U.about)}</a>` : `
        <button data-mega="sol" aria-expanded="${state.megaOpen==='sol'}">${t(U.sol)}</button>
        <button data-mega="ret" aria-expanded="${state.megaOpen==='ret'}">${t(U.dest)}</button>
        <button data-mega="res" aria-expanded="${state.megaOpen==='res'}">${t(U.res)}</button>
        <a href="#offres">${t(U.offers)}</a>
        <a href="#planners">${t({fr:"Devenir planner",en:"Become a planner"})}</a>
        <a href="#a-propos">${t(U.about)}</a>`;
  return `
  <div class="util"><div class="wrap">
    <span>${t(U.reach)} <b style="font-weight:400;color:var(--ink)">${esc(C.phone)}</b><span class="hide-s"> · ${t(C.hours)}</span></span>
    <span style="display:flex;gap:14px;align-items:center"><span class="hide-s">Français · English</span>${social()}</span>
  </div></div>
  <header class="site" id="hdr">
    <div class="wrap bar">
      <div class="brand"><a href="${b2c ? "#voyages" : "#home"}" class="logo" aria-label="Permanent Summer Voyages"><b>Permanent Summer</b><span>Voyages</span></a>${sideSwitch()}</div>
      <nav class="main" aria-label="Menu">${nav}
      </nav>
      <div class="right">
        ${b2c ? "" : `<a href="#partenaires" class="hostlink hide-m">${t(U.host)}</a>`}
        <div class="lang" role="group" aria-label="Langue / Language">
          ${["fr","en"].map(l => STATIC
            ? `<a href="${urlFor(window.SITE.page, l)}" hreflang="${l}" lang="${l}" aria-pressed="${lang===l}">${l.toUpperCase()}</a>`
            : `<button data-lang="${l}" aria-pressed="${lang===l}">${l.toUpperCase()}</button>`).join("")}
        </div>
        ${b2c ? `<a href="#devis" class="btn ghost hide-m" style="height:40px;padding:0 18px">${t(U.quote)}</a>` : `<a href="#appel" class="btn ghost hide-m" style="height:40px;padding:0 18px">${t(U.get3)}</a>`}
        <button class="burger" aria-label="Menu" data-act="drawer"><i></i><i></i><i></i></button>
      </div>
    </div>
    ${state.megaOpen==='sol' ? megaSol() : ""}${state.megaOpen==='ret' ? megaRet() : ""}${state.megaOpen==='res' ? megaRes() : ""}${state.megaOpen==='dest' ? megaDest() : ""}${state.megaOpen==='insp' ? megaInsp() : ""}
  </header>`;
}
function megaSol(){
  return `<div class="mega insp sol"><div class="wrap">
    <div class="col"><span class="eyebrow" style="margin-bottom:6px">${t(U.events)}</span>${EVENTS.map(e=>`<a href="#event-${e.k}">${t(e.n)}</a>`).join("")}<a href="#evenements" class="link" style="align-self:flex-start;margin-top:10px">${t({fr:"Tous les événements",en:"All events"})}</a></div>
    <div class="col"><span class="eyebrow" style="margin-bottom:6px">${t({fr:"Groupes & services",en:"Groups & services"})}</span><a href="#groupes">${t(U.grpB2B)}</a><a href="#comment">${t(U.how)}</a><a href="#comment/vols">${t({fr:"Vols de groupe",en:"Group flights"})}</a><a href="#entreprises">${t({fr:"Voyages d'affaires",en:"Business travel"})}</a><a href="#offres">${t({fr:"Formules clés en main",en:"Turnkey retreats"})}</a></div>
    <a class="promo" href="#event-seminaire">${img("offsite_pergola", t(EVENTS[0].n))}<div><div class="eyebrow" style="color:#fff;opacity:.85">${t({fr:"Le plus demandé",en:"Most requested"})}</div><div style="font-size:20px">${t(EVENTS[0].n)}</div></div></a>
  </div></div>`;
}
function megaRet(){
  const r = state.rRegion, list = RETREATS.filter(x => x.r === r), first = list[0];
  return `<div class="mega"><div class="wrap">
    <div class="regions" role="tablist">${RREGIONS.map(x => `<button role="tab" data-rregion="${x.k}" aria-selected="${x.k===r}">${t(x)} <small>${RETREATS.filter(d=>d.r===x.k).length}</small></button>`).join("")}</div>
    <div class="links"><a class="all" href="#retraites">${t(U.allRetreats)} →</a>${list.map(d => `<a href="#retraite-${d.s}">${t(d.n)}</a>`).join("")}<a class="all" href="#offres" style="margin-top:14px">${t({fr:"Formules clés en main & offres",en:"Turnkey retreats & offers"})} →</a></div>
    <a class="promo" href="#retraite-${first.s}">${img(first.img[0], t(first.n))}<div><div class="eyebrow" style="color:#fff;opacity:.85">${t(first.c)}</div><div style="font-size:20px">${t(first.n)}</div></div></a>
  </div></div>`;
}
function megaDest(){
  const r = state.megaRegion, list = DESTS.filter(d => d.r === r), first = list[0];
  return `<div class="mega"><div class="wrap">
    <div class="regions" role="tablist">${REGIONS.map(x => `<button role="tab" data-region="${x.k}" aria-selected="${x.k===r}">${t(x)} <small>${DESTS.filter(d=>d.r===x.k).length}</small></button>`).join("")}</div>
    <div class="links"><a class="all" href="#destinations">${t(U.seeAll)} →</a>${list.map(d => `<a href="#dest-${d.s}">${t(d.n)}</a>`).join("")}<a class="all" href="#inspiration" style="margin-top:14px">${t(U.insp)} →</a></div>
    <a class="promo" href="#dest-${first.s}">${img(first.img[0], t(first.n))}<div><div class="eyebrow" style="color:#fff;opacity:.85">${t(first.c)}</div><div style="font-size:20px">${t(first.n)}</div></div></a>
  </div></div>`;
}
function megaInsp(){
  const half = Math.ceil(THEMES.length/2);
  return `<div class="mega insp"><div class="wrap">
    <div class="col"><span class="eyebrow" style="margin-bottom:6px">${t({fr:"Par envie",en:"By mood"})}</span>${THEMES.slice(0,half).map(x=>`<a href="#theme-${x.k}">${t(x)}</a>`).join("")}</div>
    <div class="col"><span class="eyebrow" style="margin-bottom:6px">&nbsp;</span>${THEMES.slice(half).map(x=>`<a href="#theme-${x.k}">${t(x)}</a>`).join("")}<a href="#inspiration" class="link" style="align-self:flex-start;margin-top:10px">${t({fr:"Toutes les inspirations",en:"All inspiration"})}</a></div>
    <a class="promo" href="#theme-amis">${img("travel_balloons")}<div><div class="eyebrow" style="color:#fff;opacity:.85">${t({fr:"Ce mois-ci",en:"This month"})}</div><div style="font-size:20px">${t(THEMES[0])}</div></div></a>
  </div></div>`;
}
function megaRes(){
  return `<div class="mega insp"><div class="wrap">
    <div class="col"><span class="eyebrow" style="margin-bottom:6px">${t({fr:"Outils",en:"Tools"})}</span><a href="#budget">${t(U.calc)}</a><a href="#activites">${t(U.lib)}</a><a href="#blog">Blog</a><a href="#guide">${t(U.guide)}</a></div>
    <div class="col"><span class="eyebrow" style="margin-bottom:6px">${t({fr:"Démarrer",en:"Get started"})}</span><a href="#appel">${t(U.book)}</a><a href="#brief">${t({fr:"Décrire mon projet",en:"Tell us about your project"})}</a><a href="#partenaires">${t(U.host)}</a></div>
    <a class="promo" href="#budget">${img("nomad_balcony")}<div><div class="eyebrow" style="color:#fff;opacity:.85">${t({fr:"Gratuit",en:"Free"})}</div><div style="font-size:20px">${t({fr:"Estimez votre budget, vols compris",en:"Estimate your budget, flights included"})}</div></div></a>
  </div></div>`;
}
const ICON = {
  facebook:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z"/></svg>',
  instagram:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none"/></svg>'
};
function social(){
  const S = C.social || {};
  if (!["facebook","instagram"].some(k => S[k])) return "";
  return `<span class="social">${["facebook","instagram"].map(k => S[k]
    ? `<a href="${esc(S[k])}" target="_blank" rel="noopener" aria-label="${k}">${ICON[k]}</a>`
    : `<span data-empty title="${t({fr:'Lien à ajouter',en:'Link to add'})}" aria-label="${k}">${ICON[k]}</span>`).join("")}</span>`;
}

function drawer(){
  if (!state.drawer) return "";
  const b2c = sideOf(curKey()) === "b2c";
  const body = b2c ? `
    <details open><summary>${t(U.dest)}</summary><div><a href="#destinations">${t(U.seeAll)}</a>${DESTS.map(d=>`<a href="#dest-${d.s}">${t(d.n)}</a>`).join("")}</div></details>
    <details><summary>${t(U.insp)}</summary><div><a href="#inspiration">${t({fr:"Toutes les inspirations",en:"All inspiration"})}</a>${THEMES.map(x=>`<a href="#theme-${x.k}">${t(x)}</a>`).join("")}</div></details>
    <a href="#a-propos">${t(U.about)}</a>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:28px"><a href="#devis" class="btn accent">${t(U.quote)}</a><a href="#appel" class="btn ghost">${t(U.book)}</a>` : `
    <details open><summary>${t(U.sol)}</summary><div><a href="#evenements">${t({fr:"Tous les événements",en:"All events"})}</a>${EVENTS.map(e=>`<a href="#event-${e.k}">${t(e.n)}</a>`).join("")}<a href="#groupes">${t(U.grpB2B)}</a><a href="#comment">${t(U.how)}</a><a href="#entreprises">${t({fr:"Voyages d'affaires",en:"Business travel"})}</a></div></details>
    <details><summary>${t(U.dest)}</summary><div><a href="#retraites">${t(U.allRetreats)}</a>${RETREATS.map(r=>`<a href="#retraite-${r.s}">${t(r.n)}</a>`).join("")}</div></details>
    <details><summary>${t(U.res)}</summary><div><a href="#blog">Blog</a><a href="#budget">${t(U.calc)}</a><a href="#activites">${t(U.lib)}</a><a href="#guide">${t(U.guide)}</a></div></details>
    <a href="#offres">${t(U.offers)}</a><a href="#partenaires">${t(U.host)}</a><a href="#planners">${t({fr:"Devenir planner",en:"Become a planner"})}</a><a href="#a-propos">${t(U.about)}</a>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:28px"><a href="#appel" class="btn accent">${t(U.book)}</a><a href="#brief" class="btn ghost">${t({fr:"Décrire mon projet",en:"Tell us about your project"})}</a>`;
  return `<div class="drawer" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="top"><a href="${b2c ? "#voyages" : "#home"}" class="logo" style="align-items:flex-start"><b>Permanent Summer</b><span>Voyages</span></a><button class="x" data-act="drawer" aria-label="${t({fr:'Fermer',en:'Close'})}">×</button></div>
    <div style="display:flex;gap:12px;align-items:center;margin-bottom:8px">${sideSwitch()}<div class="lang" role="group" aria-label="Langue / Language">${["fr","en"].map(l => STATIC ? `<a href="${urlFor(window.SITE.page, l)}" hreflang="${l}" lang="${l}" aria-pressed="${lang===l}">${l.toUpperCase()}</a>` : `<button data-lang="${l}" aria-pressed="${lang===l}">${l.toUpperCase()}</button>`).join("")}</div></div>
    ${body}
      <a href="${wa()}" target="_blank" rel="noopener" class="btn ghost">${t(U.whatsapp)}</a>
      <p class="note" style="margin-top:8px">${esc(C.phone)} · ${t(C.hours)}</p>
      <div style="margin-top:8px">${social()}</div>
    </div></div>`;
}
function footer(){
  return `<footer class="site"><div class="wrap">
    <div class="cols">
      <div>
        <a href="#home" class="logo" style="align-items:flex-start"><b>Permanent Summer</b><span>Voyages</span></a>
        <p class="note" style="margin-top:18px;max-width:34ch">${t({fr:"Une fois par mois : idées de lieux, activités et conseils pour organiser vos séminaires et voyages de groupe.",en:"Once a month: venue ideas, activities and tips for planning offsites and group trips."})}</p>
        <div style="margin-top:20px">${social()}</div>
        <form class="news" data-form="news"><label for="nl" class="sr" style="position:absolute;left:-9999px">Email</label><input id="nl" type="email" required placeholder="${t({fr:'Votre e-mail',en:'Your email'})}"><button class="btn">${t({fr:"S'inscrire",en:"Sign up"})}</button></form>
      </div>
      <div><h4>${t(U.biz)}</h4><a href="#retraites">${t(U.retreatsLong)}</a>${EVENTS.map(e=>`<a href="#event-${e.k}">${t(e.n)}</a>`).join("")}<a href="#groupes">${t(U.grpB2B)}</a><a href="#offres">${t(U.offers)}</a><a href="#entreprises">${t({fr:"Voyages d'affaires",en:"Business travel"})}</a></div>
      <div><h4>${t(U.res)}</h4><a href="#blog">Blog</a><a href="#comment">${t(U.how)}</a><a href="#budget">${t(U.calc)}</a><a href="#activites">${t(U.lib)}</a><a href="#guide">${t(U.guide)}</a><a href="#partenaires">${t(U.host)}</a><a href="#a-propos">${t({fr:"Notre histoire",en:"Our story"})}</a><a href="#mentions">${t({fr:"Mentions légales",en:"Legal notice"})}</a></div>
      <div><h4>${t(U.perso)}</h4><a href="#voyages">${t(U.leisure)}</a><a href="#destinations">${t(U.dest)}</a><a href="#inspiration">${t(U.insp)}</a><a href="#devis">${t(U.quote)}</a></div>
      <div><h4>${t(U.contact)}</h4><a href="#appel">${t(U.book)}</a><a href="${wa()}" target="_blank" rel="noopener">WhatsApp</a><span style="display:block;padding:4px 0;font-size:15px;user-select:all">${esc(C.phone)}</span><span style="display:block;padding:4px 0;font-size:15px;user-select:all">${esc(C.email)}</span></div>
    </div>
    <div class="legal"><span>© 2026 Permanent Summer Lda · Portugal</span><span>${t({fr:"Billets d'avion émis par notre partenaire agréé",en:"Flight tickets issued by our licensed partner"})}</span><span><a href="#mentions">${t({fr:"Confidentialité",en:"Privacy"})}</a> · <a href="#mentions">${t({fr:"Conditions",en:"Terms"})}</a></span></div>
  </div></footer>
  <a class="wa" href="${wa(lang==='fr'?'Bonjour, je souhaite organiser un séminaire ou un voyage de groupe.':'Hello, I would like to plan a retreat or group trip.')}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.4-.3z"/></svg><span>WhatsApp</span></a>`;
}

/* ---------- pieces ---------- */
const card = (d, cls="") => `<a class="card ${cls}" href="#dest-${d.s}"><div class="ph">${img(d.img[0], t(d.n))}</div><div><h3>${t(d.n)}</h3><div class="meta">${t(d.c)}</div></div></a>`;
const destOptions = (sel) => `<option value="">${t({fr:"Je ne sais pas encore",en:"Not sure yet"})}</option>` + REGIONS.map(r => `<optgroup label="${esc(t(r))}">${DESTS.filter(d=>d.r===r.k).map(d=>`<option value="${d.s}" ${d.s===sel?"selected":""}>${esc(t(d.n))}</option>`).join("")}</optgroup>`).join("");

/* ---------- pages ---------- */
function statsBar(){
  return `<div class="stats">
    <div><b>2,500+</b><span>${t({fr:"hôtels, villas et lieux partenaires",en:"partner hotels, villas and venues"})}</span></div>
    <div><b>200+</b><span>${t({fr:"destinations",en:"destinations"})}</span></div>
    <div><b>1</b><span>${t({fr:"seul interlocuteur, du lieu aux vols",en:"single contact, from venue to flights"})}</span></div>
    <div><b>35 ${t({fr:"ans",en:"years"})}</b><span>${t({fr:"d'expérience en agence de voyage",en:"of travel agency experience"})}</span></div>
  </div>`;
}
function sizeCards(){
  const S = [["sz_forest","10–29",20,{fr:"Petite équipe",en:"Small team"},{fr:"Villa ou quinta privatisée, programme sur mesure, ambiance de maison partagée. Idéal pour une startup ou un comité de direction.",en:"An exclusive-use villa or quinta, a tailored programme, a shared-house feel. Ideal for a startup or leadership team."}],
             ["sz_company","30–99",50,{fr:"Toute l'entreprise",en:"The whole company"},{fr:"Hôtel boutique ou domaine avec plénière et salles de sous-commission, activités en parallèle, vols depuis plusieurs pays.",en:"A boutique hotel or estate with a plenary and breakout rooms, parallel activities, flights from several countries."}],
             ["sz_hall","100+",150,{fr:"Grand groupe",en:"Large group"},{fr:"Kick-off, convention ou incentive : plusieurs hôtels, arrivées par vagues, transferts et soirée privatisée.",en:"Kickoff, convention or incentive: several hotels, arrivals in waves, transfers and a private party."}]];
  return `<div class="sizes">${S.map(([im,r,pax,h,p])=>`<a class="size" href="#brief" data-pax="${pax}"><div class="ph">${img(im, t(h))}</div><div class="b"><span class="eyebrow">${t(h)}</span><span class="n">${r} <small style="font-family:var(--body);font-size:15px;color:var(--muted)">${t({fr:"personnes",en:"people"})}</small></span><p>${t(p)}</p><span class="link" style="align-self:flex-start">${t(U.getProposal)} →</span></div></a>`).join("")}</div>`;
}
function promiseBox(){
  return `<div class="promise"><div><span class="eyebrow">${t({fr:"Notre engagement",en:"Our promise"})}</span><div style="margin-top:6px"><b>${t(U.promise)}</b></div><p class="note" style="margin-top:6px">${t({fr:"Lieu, programme, activités, vols de chaque participant et budget par personne. Sans engagement.",en:"Venue, programme, activities, every participant's flights and budget per person. No commitment."})}</p></div><a class="btn accent" href="#appel">${t(U.book)}</a></div>`;
}
function compareTable(){
  const Y = `<span class="yes">${t({fr:"Oui",en:"Yes"})}</span>`, N = `<span class="no">${t({fr:"Non",en:"No"})}</span>`, P = x => `<span class="part">${t(x)}</span>`;
  const rows = [
    [{fr:"Recherche et négociation des lieux",en:"Venue search and negotiation"}, Y, P({fr:"Des semaines de recherche",en:"Weeks of searching"}), Y],
    [{fr:"Programme et activités sur mesure",en:"Tailored programme and activities"}, Y, P({fr:"À construire soi-même",en:"Build it yourself"}), Y],
    [{fr:"Vols de chaque participant, depuis sa ville",en:"Every participant's flights, from their own city"}, Y, P({fr:"Chacun réserve le sien",en:"Everyone books their own"}), N, true],
    [{fr:"Arrivées coordonnées le même jour",en:"Coordinated same-day arrivals"}, Y, N, N, true],
    [{fr:"Changements de vol gérés pendant le voyage",en:"Flight changes handled during the trip"}, Y, N, N, true],
    [{fr:"Un budget global par personne, vols inclus",en:"One budget per person, flights included"}, Y, P({fr:"Tableur",en:"Spreadsheet"}), P({fr:"Hors vols",en:"Excl. flights"}), true],
    [{fr:"Un interlocuteur joignable 7j/7",en:"One contact reachable 7 days a week"}, Y, N, P({fr:"Selon l'agence",en:"Depends on the agency"})]
  ];
  return `<div class="cmpwrap"><table class="cmp">
    <thead><tr><th></th><th class="us">Permanent Summer Voyages</th><th>${t({fr:"En interne",en:"In-house"})}</th><th>${t({fr:"Agence de séminaires classique",en:"Typical retreat agency"})}</th></tr></thead>
    <tbody>${rows.map(([l,a,b,c,k])=>`<tr class="${k?'key':''}"><td>${t(l)}</td><td class="us" data-label="Permanent Summer">${a}</td><td data-label="${t({fr:"En interne",en:"In-house"})}">${b}</td><td data-label="${t({fr:"Agence classique",en:"Typical agency"})}">${c}</td></tr>`).join("")}</tbody>
  </table></div>`;
}
const packageCard = k => `<a class="pk" href="#brief" data-rpre="${k.rdest}" data-nights="${k.nights}"><div class="ph">${img(k.img, t(k.n))}<span class="tag">${k.nights} ${t({fr:"nuits",en:"nights"})} · ${t(k.size)} ${t({fr:"pers.",en:"people"})}</span></div>
  <div><span class="eyebrow">${t(k.place)}</span><h3 style="margin-top:4px">${t(k.n)}</h3></div><ul>${t(k.inc).map(x=>`<li>${esc(x)}</li>`).join("")}</ul><span class="link" style="align-self:flex-start">${t({fr:"Recevoir le devis",en:"Get a quote"})} →</span></a>`;
const eventTiles = () => `<div class="evtiles">${EVENTS.map(e=>`<a href="#event-${e.k}"><div class="ph">${img(e.img, t(e.n))}</div><b>${t(e.n)}</b><small>${t(e.size)}</small></a>`).join("")}</div>`;
function casesSection(){
  if (!CASES.length) return "";
  return `<section class="section"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Études de cas",en:"Case studies"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Séminaires récents",en:"Recent retreats"})}</h2></div></div>
    <div class="grid three">${CASES.map(c=>`<article class="card wide"><div class="ph">${img(c.img, c.co)}</div><div><span class="eyebrow">${esc(c.co)}</span><h3 style="margin-top:6px">${c.pax} ${t({fr:"personnes",en:"people"})} · ${c.nights} ${t({fr:"nuits",en:"nights"})} · ${c.cities} ${t({fr:"villes de départ",en:"departure cities"})}</h3><p class="meta" style="margin-top:6px">${t(c.t)}</p>${c.quote?`<p class="it" style="margin-top:10px">« ${t(c.quote)} »</p><p class="note">${esc(c.who||"")}</p>`:""}</div></article>`).join("")}</div>
  </div></section>`;
}
function guideStrip(){
  return `<section class="section surface"><div class="wrap split">
    <div class="text"><span class="eyebrow">${t({fr:"Guide gratuit",en:"Free guide"})}</span><h2 class="h2">${t({fr:"Organiser un séminaire : la checklist complète, de J-6 mois au retour",en:"Planning an offsite: the complete checklist, from 6 months out to back home"})}</h2>
      <p class="lede">${t({fr:"Budget, choix du lieu, vols, programme, communication aux participants : tout ce qu'on vérifie pour chaque séminaire, étape par étape.",en:"Budget, venue, flights, programme, participant comms: everything we check for every retreat, step by step."})}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#guide">${t({fr:"Lire le guide",en:"Read the guide"})}</a><a class="btn ghost" href="#budget">${t(U.calc)}</a></div></div>
    <div class="media ph">${img("act_workshop2", t({fr:"Atelier d'équipe pendant un séminaire",en:"Team workshop during a company offsite"}))}</div>
  </div></section>`;
}

function routeDiagram(){
  /* illustrative only: several cities, one arrival day, one venue */
  const C = [["London",8],["Paris",6],["Berlin",5],["Amsterdam",4],["Lisbon",7]];
  const total = C.reduce((a,c)=>a+c[1],0);
  return `<figure class="converge" aria-label="${t({fr:"Exemple : cinq villes de départ, une arrivée commune",en:"Example: five departure cities, one shared arrival"})}">
    <ol class="cv-cities">${C.map(([n,p],i)=>`<li style="--i:${i}"><span class="cv-plane" aria-hidden="true">✈</span><b>${n}</b><span>${p} ${t({fr:"pers.",en:"people"})}</span></li>`).join("")}</ol>
    <div class="cv-arrow" aria-hidden="true"></div>
    <div class="cv-venue"><small>${t({fr:"Même jour d'arrivée",en:"Same arrival day"})}</small><b>${total} ${t({fr:"participants",en:"people"})}</b><span>${t({fr:"Un seul lieu, un seul programme",en:"One venue, one programme"})}</span></div>
  </figure>`;
}
function homeFaq(){
  const F = window.HOMEFAQ || [];
  if (!F.length) return "";
  return `<div class="faq">${F.map(([q,a])=>`<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join("")}</div>`;
}
function videoSection(){
  /* stays hidden until a real video is listed in window.VIDEOS (data.js). Never placeholders. */
  const v = (window.VIDEOS || []).find(v => v && v.src && v.poster);
  if (!v) return "";
  return `<section class="sx tone-grey film"><div class="wrap">
    <div class="sx-head center"><span class="eyebrow">${t({fr:"En vidéo",en:"Watch"})}</span><h2 class="hx-h2">${t({fr:"Votre séminaire,<br>en une minute.",en:"Your retreat,<br>in one minute."})}</h2></div>
    <figure class="film-frame" data-film>
      <video playsinline preload="none" poster="${ROOT}${esc(v.poster)}" aria-label="${esc(t(v.t))}"><source src="${ROOT}${esc(v.src)}" type="video/mp4"></video>
      <button class="film-play" type="button" aria-label="${t({fr:"Lire la vidéo",en:"Play the video"})}" data-track="video_play"><i><span></span></i>${t({fr:"Voir le film",en:"Watch the film"})} · 0:56</button>
    </figure>
  </div></section>`;
}
const CLIENTS = [["coca-cola","Coca-Cola",124,40],["accenture","Accenture",137,36],["orange","Orange",44,44],["lime","Lime",39,44],["jacks-flight-club","Jack’s Flight Club",129,39],["black-forest-labs","Black Forest Labs",123,41],["stackone","StackOne",200,25],["neuromatch","Neuromatch",117,43],["data-innovations","Data Innovations",196,26],["ips","IPS",107,46],["gyptech","Gyptech",144,35],["freizehn","Freizehn",86,56],["beda","BEDA",132,38],["amna","Amna",96,52],["marketingog","Marketingog",115,43],["smooth-sailing","Smooth Sailing",127,39],["temporales","Temporales",44,44]];
function clientStrip(label){
  const li=(aria)=>CLIENTS.map(([k,n,w,h])=>`<li${aria}><img src="${ROOT}img/clients/${k}.png" alt="${aria?"":esc(n)}" width="${w}" height="${h}" style="--w:${w}px" loading="lazy" decoding="async"></li>`).join("");
  return `<div class="clients"><span class="clients-l">${t({fr:"Ils ont voyagé avec nos fondateurs",en:"Our founders have run retreats for"})}</span><div class="clients-rail"><ul class="clients-track">${li("")}${li(' aria-hidden="true"')}</ul></div></div>`;
}


function home(){
  const featured = ["algarve","lisbonne","ericeira","majorque","athenes","toscane","marrakech","cracovie"].map(byR).filter(Boolean);
  return `
  <section class="hx tone-light">
    <div class="wrap hx-top">
      <span class="eyebrow">${t({fr:"Séminaires · Offsites · Team building",en:"Retreats · Offsites · Team building"})}</span>
      <h1 class="hx-h1">${t({fr:"Vos séminaires d'entreprise,<br>vols compris.",en:"Company retreats,<br>flights included."})}</h1>
      <p class="hx-sub">${t({fr:"Le lieu, le programme et le vol de chacun, depuis n'importe quelle ville. Une seule équipe pour tout.",en:"Venue, programme and everyone's flight, from any city. One team for everything."})}</p>
      <div class="ctas"><a class="btn accent" href="#appel" data-track="hero_talk">${t(U.book)}</a><a class="btn ghost" href="#budget" data-track="hero_budget">${t({fr:"Estimer mon budget",en:"Estimate my budget"})}</a></div>
    </div>
    <div class="hx-band" data-scale>
      <div class="h2media">
        ${(() => {
          const A = {act_surfteam:{fr:"Une équipe part surfer",en:"A team heading out to surf"},act_surfgroup:{fr:"Session de surf en groupe au coucher du soleil",en:"Group surf session at sunset"},act_desert:{fr:"Balade à dos de chameau dans les dunes",en:"Camel ride across the dunes"},act_canyon:{fr:"Canyoning en équipe",en:"Canyoning as a team"},act_rowing:{fr:"Une équipe rame ensemble en mer",en:"A team rowing together at sea"},act_kayak:{fr:"Sortie en kayak",en:"Kayak outing"},act_cleanup:{fr:"Nettoyage de plage en équipe",en:"Team beach clean-up"},act_boat:{fr:"Sortie en catamaran",en:"Catamaran trip"},act_yoga:{fr:"Yoga au coucher du soleil",en:"Sunset yoga"},team_sail:{fr:"Une équipe à la voile",en:"A team out sailing"}};
          const slots = [["act_surfteam","act_surfgroup","act_desert","act_canyon"],["act_rowing","act_kayak","act_cleanup"],["act_boat","act_yoga","team_sail"]];
          const hv = window.HERO_VIDEO && window.HERO_VIDEO.src && window.HERO_VIDEO.poster;
          return slots.map((list,i) => `<div class="m${i+1} ph slides">${(i===0 && hv)
            ? `<video class="on" autoplay muted loop playsinline preload="metadata" poster="${ROOT}${esc(window.HERO_VIDEO.poster)}"><source src="${ROOT}${esc(window.HERO_VIDEO.src)}" type="video/mp4"></video>`
            : list.map((k,j) => img(k, t(A[k]), i===0 && j===0).replace("<img ", `<img class="${j? "" : "on"}" `)).join("")}</div>`).join("");
        })()}
      </div>
    </div>
    <div class="wrap">
      <form class="mini hero-mini" data-form="minibrief" aria-label="${t({fr:"Commencez ici",en:"Start here"})}">
        <label for="m-pax">${t({fr:"Participants",en:"People"})}<input id="m-pax" type="number" min="10" max="2000" value="20"></label>
        <label for="m-dest">${t({fr:"Destination",en:"Destination"})}<select id="m-dest">${retreatOptions()}</select></label>
        <label for="m-month">${t({fr:"Période",en:"When"})}<select id="m-month">${monthOptions()}</select></label>
        <button class="btn accent" type="submit">${t({fr:"Commencer",en:"Get started"})}</button>
      </form>
    </div>
  </section>

  <section class="tone-light clients-sec"><div class="wrap">${clientStrip()}</div></section>

  <section class="sx tone-light"><div class="wrap">
    <div class="sx-head center"><span class="eyebrow">${t({fr:"Qui organise votre séminaire",en:"Who plans your retreat"})}</span><h2 class="hx-h2">${t({fr:"Expertise voyage.<br>Culture hôtelière.",en:"Travel expertise.<br>Hospitality DNA."})}</h2></div>
    <div class="kpis">
      <div><b data-count="2500" data-suffix="+">2,500+</b><span>${t({fr:"hôtels, villas et lieux",en:"hotels, villas and venues"})}</span></div>
      <div><b data-count="200" data-suffix="+">200+</b><span>${t({fr:"destinations",en:"destinations"})}</span></div>
      <div><b data-count="35">35</b><span>${t({fr:"ans d'expertise voyage",en:"years of travel expertise"})}</span></div>
      <div><b>1</b><span>${t({fr:"seul contact, du lieu aux vols",en:"contact, from venue to flights"})}</span></div>
    </div>
    <p class="note center" style="margin-top:22px"><a class="link" href="#a-propos">${t({fr:"Rencontrer l'équipe",en:"Meet the team"})}</a></p>
  </div></section>

  ${videoSection()}

  <section class="sx tone-dark"><div class="wrap split problem">
    <div class="text sticky">
      <span class="eyebrow">${t({fr:"Le problème que nous réglons",en:"The problem we solve"})}</span>
      <h2 class="hx-h2">${t({fr:"Cinq villes.<br>Une seule arrivée.",en:"Five cities.<br>One arrival."})}</h2>
      <p class="lede">${t({fr:"Vols, horaires, transferts : nous coordonnons tout pour que l'équipe atterrisse le même jour, au même endroit.",en:"Flights, timings, transfers: we line it all up so the whole team lands the same day, in the same place."})}</p>
      <ul class="inc">
        <li>${t({fr:"Le vol de chacun, depuis sa ville",en:"Everyone's flight, from their own city"})}</li>
        <li>${t({fr:"Transferts calés sur les arrivées",en:"Transfers timed to arrivals"})}</li>
        <li>${t({fr:"Un budget, un interlocuteur",en:"One budget, one contact"})}</li>
      </ul>
    </div>
    <div>${routeDiagram()}</div>
  </div></section>

  <section class="sx tone-grey"><div class="wrap">
    <div class="sx-head"><span class="eyebrow">${t({fr:"Comment ça marche",en:"How it works"})}</span><h2 class="hx-h2">${t({fr:"Trois étapes.<br>Zéro casse-tête.",en:"Three steps.<br>Zero hassle."})}</h2></div>
    <ol class="bigsteps">
      <li><em>01</em><b>${t({fr:"Parlez-nous de l'équipe",en:"Tell us about your team"})}</b><span>${t({fr:"Taille, villes de départ, dates, budget.",en:"Size, departure cities, dates, budget."})}</span></li>
      <li><em>02</em><b>${t({fr:"Recevez vos propositions",en:"Get tailored proposals"})}</b><span>${t({fr:"Lieux, programme, vols, prix par personne.",en:"Venues, programme, flights, price per person."})}</span></li>
      <li><em>03</em><b>${t({fr:"On s'occupe du reste",en:"We handle the rest"})}</b><span>${t({fr:"Réservations, logistique, assistance 7j/7.",en:"Bookings, logistics, 7-day support."})}</span></li>
    </ol>
    <p style="margin-top:28px"><a class="link" href="#comment">${t({fr:"Le détail du processus",en:"The full process"})}</a></p>
  </div></section>

  <section class="sx tone-light"><div class="wrap">
    <div class="sx-head"><span class="eyebrow">${t({fr:"Pour toutes les tailles d'équipe",en:"For every team size"})}</span><h2 class="hx-h2">${t({fr:"De 10 à 300+<br>participants.",en:"From 10 to 300+<br>people."})}</h2></div>
    ${sizeCards()}
  </div></section>

  <section class="hpin tone-dark" data-hpin><div class="hpin-stick">
    <div class="wrap sx-head row"><div><span class="eyebrow">${t({fr:"En Europe et dans le monde",en:"Europe and worldwide"})}</span><h2 class="hx-h2">${t({fr:"Des lieux qui<br>font naître les idées.",en:"Places that<br>spark ideas."})}</h2></div><a class="link" href="#retraites">${t(U.allRetreats)} (${RETREATS.length})</a></div>
    <div class="hpin-track">${featured.map(retreatCard).join("")}</div>
  </div></section>

  <section class="sx tone-light"><div class="wrap">
    <div class="sx-head row"><div><span class="eyebrow">${t(U.events)}</span><h2 class="hx-h2">${t({fr:"Un format<br>pour chaque objectif.",en:"A format<br>for every goal."})}</h2></div><a class="link" href="#evenements">${t({fr:"Tous les événements",en:"All events"})}</a></div>
    ${eventTiles()}
  </div></section>

  <section class="sx tone-grey"><div class="wrap">
    <div class="sx-head row"><div><span class="eyebrow">${t({fr:"Exemples de programmes",en:"Example programmes"})}</span><h2 class="hx-h2">${t({fr:"Imaginez votre<br>prochain séminaire.",en:"Picture your<br>next retreat."})}</h2></div><a class="link" href="#activites">${t(U.lib)}</a></div>
    <div class="acts">${(window.PROGRAMS||[]).map(g=>{ const r = byR(g.r); return r ? `<a class="act" href="#retraite-${r.s}"><div class="ph">${img(g.img, t(r.n))}</div><span class="eyebrow">${t(r.n)} · ${g.pax} ${t({fr:"personnes",en:"people"})} · ${g.nights} ${t({fr:"nuits",en:"nights"})}</span><p style="color:var(--ink)">${t(g.t)}</p><span class="link" style="align-self:flex-start">${t({fr:"Voir la destination",en:"See the destination"})}</span></a>` : ""; }).join("")}</div>
    <p class="note" style="margin-top:18px">${t({fr:"Exemples pour vous inspirer : chaque séminaire est sur mesure.",en:"Examples for inspiration: every retreat is made to measure."})}</p>
  </div></section>

  <section class="sx tone-dark"><div class="wrap split">
    <div class="text">
      <span class="eyebrow">${t({fr:"Ce qui nous différencie",en:"What makes us different"})}</span>
      <h2 class="hx-h2">${t({fr:"Les autres s'arrêtent au lieu.<br>Nous réservons aussi les vols.",en:"Others stop at the venue.<br>We book the flights too."})}</h2>
      <ul class="inc">
        <li>${t({fr:"Le vol de chacun, même depuis plusieurs villes",en:"Everyone's flight, even from several cities"})}</li>
        <li>${t({fr:"Arrivées et transferts coordonnés",en:"Coordinated arrivals and transfers"})}</li>
        <li>${t({fr:"Un prix par personne, organisation comprise",en:"One price per person, planning included"})}</li>
        <li>${t({fr:"Une vraie personne joignable pendant le voyage",en:"A real person to call during the trip"})}</li>
      </ul>
      <a class="link" href="#comment">${t(U.how)}</a>
    </div>
    <div class="media ph" data-parallax>${img("team_sail", t({fr:"Équipe en voilier pendant un séminaire d'entreprise",en:"Team sailing during a company retreat"}))}</div>
  </div></section>


  <section class="sx tone-light"><div class="wrap split faqsplit">
    <div class="text"><span class="eyebrow">FAQ</span><h2 class="hx-h2">${t({fr:"Vos questions,<br>nos réponses.",en:"Your questions,<br>answered."})}</h2><p class="lede">${t({fr:"Une autre question ? Parlons-en.",en:"Another question? Let's talk."})}</p><a class="link" href="#appel">${t(U.book)}</a></div>
    ${homeFaq()}
  </div></section>

  <section class="sx tone-dark fin"><div class="wrap finalcta">
    <h2 class="hx-h1">${t({fr:"Votre prochain séminaire<br>commence ici.",en:"Your next retreat<br>starts here."})}</h2>
    <p class="lede">${t({fr:"Une conversation, et nous nous occupons du reste.",en:"One conversation, and we take care of the rest."})}</p>
    <div class="ctas"><a class="btn accent" href="#appel" data-track="final_talk">${t(U.book)}</a><a class="btn ghost" href="#budget" data-track="final_budget">${t({fr:"Estimer mon budget",en:"Estimate my budget"})}</a></div>
  </div></section>`;
}
function voyagesHome(){
  const hot = (window.HOT || []).map(byS).filter(Boolean).slice(0,6);
  return `
  <section class="hero lean">
    <div class="ph">${img("travel_couple", t({fr:"Deux voyageurs face à un paysage",en:"Two travellers looking at a view"}), true)}</div>
    <div class="wrap">
      <h1 class="display">${t({fr:"Vos voyages sur mesure, vols compris.",en:"Tailor-made trips, flights included."})}</h1>
      <p class="sub">${t({fr:"En couple, en famille ou entre amis : quelqu'un qui organise tout, et qui répond pendant le voyage.",en:"As a couple, a family or with friends: someone who plans it all, and who answers during the trip."})}</p>
      <div class="ctas"><a class="btn accent" href="#devis">${t(U.quote)}</a><a class="btn light ghost" href="#destinations">${t(U.dest)}</a></div>
    </div>
  </section>

  <section class="section tight"><div class="wrap">
    <div class="minibox"><span class="eyebrow">${t({fr:"Votre prochain voyage",en:"Your next trip"})}</span>
      <form class="mini" data-form="search">
        <label for="s-dest">${t({fr:"Destination",en:"Destination"})}<select id="s-dest">${destOptions()}</select></label>
        <label for="s-out">${t({fr:"Départ",en:"Departure"})}<input id="s-out" type="date"></label>
        <label for="s-pax">${t({fr:"Voyageurs",en:"Travellers"})}<input id="s-pax" type="number" min="1" value="2"></label>
        <button class="btn accent" type="submit">${t(U.quote)}</button>
      </form>
    </div>
  </div></section>

  <section class="section" style="padding-top:24px"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t(U.dest)}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Où partir cette année",en:"Where to go this year"})}</h2></div><a class="link" href="#destinations">${t(U.seeAll)} (${DESTS.length})</a></div>
    <div class="tiles">${hot.map(d=>`<a class="tile" href="#dest-${d.s}">${img(d.img[0],t(d.n))}<div><b>${t(d.n)}</b><small>${t(d.c)}</small></div></a>`).join("")}</div>
  </div></section>

  <section class="section surface"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t(U.insp)}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Partir d'une envie",en:"Start from a feeling"})}</h2></div><a class="link" href="#inspiration">${t({fr:"Toutes les inspirations",en:"All inspiration"})}</a></div>
    <div class="themes">${THEMES.slice(0,6).map(x=>`<a class="theme" href="#theme-${x.k}">${img(x.img,t(x))}<div><h3>${t(x)}</h3><p>${t(x.d)}</p></div></a>`).join("")}</div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="head"><h2 class="h2">${t({fr:"Pourquoi passer par nous",en:"Why book with us"})}</h2></div>
    <div class="why">
      <div><b>${t({fr:"Les bons vols, au bon prix",en:"The right flights, at the right price"})}</b><span>${t({fr:"Accès direct aux tarifs des compagnies : les correspondances qui tiennent, les bagages compris, les meilleurs horaires.",en:"Direct access to airline fares: connections that work, bags included, the best times."})}</span></div>
      <div><b>${t({fr:"Une seule personne",en:"One person"})}</b><span>${t({fr:"Vols, hôtels, transferts, excursions : un seul interlocuteur, du premier message au retour.",en:"Flights, hotels, transfers, excursions: one contact, from the first message to coming home."})}</span></div>
      <div><b>${t({fr:"Quelqu'un répond, même à 2 h du matin",en:"Someone answers, even at 2 am"})}</b><span>${t({fr:"Correspondance annulée ? Nous vous replaçons sur le premier vol avant même que vous arriviez au comptoir.",en:"Connection cancelled? We rebook you on the first flight before you even reach the desk."})}</span></div>
    </div>
  </div></section>

  ${(window.AMBASSADORS||[]).length ? `<section class="section surface"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t(U.travellers)}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Ils sont partis avec nous",en:"They travelled with us"})}</h2></div><a class="link" href="#voyageurs">${t({fr:"Toutes les vidéos",en:"All videos"})}</a></div>
    <div class="reels">${window.AMBASSADORS.slice(0,3).map((a,i)=>reel(a,i)).join("")}</div>
  </div></section>` : ""}

  <section class="section"><div class="wrap split">
    <div class="text"><span class="eyebrow">${t(U.book)}</span><h2 class="h2">${t({fr:"Parlons de votre prochain voyage",en:"Let's talk about your next trip"})}</h2><p class="lede">${t({fr:"Trente minutes pour poser les bases : dates, budget, envies. Vous recevez ensuite un devis détaillé.",en:"Thirty minutes to set the basics: dates, budget, wishes. Then you get a detailed quote."})}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn accent" href="#appel">${t(U.book)}</a><a class="btn ghost" href="${wa()}" target="_blank" rel="noopener">WhatsApp</a></div></div>
    <div class="media ph">${img("travel_balloons", t({fr:"Montgolfières au lever du soleil",en:"Hot-air balloons at sunrise"}))}</div>
  </div></section>`;
}

function howPage(){
  return `
  <section class="section"><div class="wrap">
    <span class="eyebrow">${t(U.how)}</span>
    <h1 class="display" style="font-size:clamp(38px,5vw,64px);margin:12px 0 14px;max-width:18ch">${t({fr:"Du brief au retour de toute l'équipe",en:"From brief to everyone back home"})}</h1>
    <p class="lede" style="margin-bottom:44px">${t({fr:"Un seul interlocuteur pour le lieu, le programme, les activités et les vols de chaque participant.",en:"One contact for the venue, programme, activities and every participant's flights."})}</p>
    ${howSteps()}
  </div></section>
  <section class="section surface" id="vols" style="scroll-margin-top:90px"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Vols de groupe",en:"Group flights"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Les autres agences s'arrêtent au lieu. Nous réservons aussi les vols.",en:"Other agencies stop at the venue. We book the flights too."})}</h2></div></div>
    ${compareTable()}
  </div></section>
  <section class="section"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"L'assistance autrement",en:"Assistance, done differently"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Quand ça se complique, quelqu'un répond.",en:"When things go wrong, someone answers."})}</h2></div></div>
    <div class="scen">
      ${[["plane2",{fr:"02:10 · Francfort",en:"02:10 · Frankfurt"},{fr:"Correspondance annulée",en:"Connection cancelled"},{fr:"Rebooking sur le premier vol du matin et nuit d'hôtel avant même d'arriver au comptoir.",en:"Rebooked on the first morning flight with a hotel night before you reach the desk."}],
         ["plane",{fr:"07:45 · Lisbonne",en:"07:45 · Lisbon"},{fr:"Un participant bloqué",en:"One participant stranded"},{fr:"Son vol depuis Berlin est annulé : il arrive l'après-midi même, l'équipe ne l'attend pas.",en:"Their Berlin flight is cancelled: they arrive the same afternoon, the team doesn't wait."}],
         ["mallorca2",{fr:"11:00 · Majorque",en:"11:00 · Mallorca"},{fr:"Météo capricieuse",en:"Bad weather"},{fr:"Le catamaran est déplacé au lendemain, un cours de cuisine le remplace.",en:"The catamaran moves to the next day; a cooking class takes its place."}],
         ["act_longtable",{fr:"18:30 · Toscane",en:"18:30 · Tuscany"},{fr:"Huit personnes de plus",en:"Eight extra people"},{fr:"La direction s'invite au dernier dîner : table, chambres et transferts ajoutés dans l'heure.",en:"Leadership joins the last dinner: table, rooms and transfers added within the hour."}]
        ].map(([k,c,h,p])=>`<div><div class="ph">${img(k)}</div><div class="t"><span class="clock">${t(c)}</span><b>${t(h)}</b><span>${t(p)}</span></div></div>`).join("")}
    </div>
  </div></section>
  <section class="section" id="paiement" style="scroll-margin-top:90px"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Paiement",en:"Payment"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Vous ne payez qu'un seul interlocuteur : nous",en:"You pay one partner only: us"})}</h2></div></div>
    <p class="lede" style="max-width:62ch;margin-bottom:34px">${t({fr:"Pas de factures de dix prestataires différents. Un seul contact, une seule facturation, en deux étapes. On commence par le plus important.",en:"No invoices from ten different suppliers. One contact, one billing, in two stages. We start with what matters most."})}</p>
    <div class="paygrid">
      <div class="paystep"><span class="eyebrow">${t({fr:"Étape 1 · Premier paiement",en:"Stage 1 · First payment"})}</span><h3>${t({fr:"On sécurise l'essentiel",en:"We secure the essentials"})}</h3><ul><li>${t({fr:"La destination",en:"The destination"})}</li><li>${t({fr:"Le lieu et l'hébergement",en:"The venue and accommodation"})}</li><li>${t({fr:"Les repas",en:"Meals"})}</li><li>${t({fr:"La salle de réunion, si besoin",en:"The meeting room, if needed"})}</li><li>${t({fr:"Les vols de chaque participant",en:"Every participant's flights"})}</li></ul></div>
      <div class="paystep"><span class="eyebrow">${t({fr:"Étape 2 · Second paiement",en:"Stage 2 · Second payment"})}</span><h3>${t({fr:"On finalise les détails",en:"We finalise the details"})}</h3><ul><li>${t({fr:"Les activités",en:"Activities"})}</li><li>${t({fr:"Les dîners spéciaux",en:"Special dinners"})}</li><li>${t({fr:"Les transferts",en:"Transfers"})}</li></ul></div>
    </div>
  </div></section>
  <section class="section surface"><div class="wrap">
    <div class="faq" style="max-width:820px"><h2 class="h2" style="margin-bottom:14px">${t({fr:"Prix et facturation",en:"Pricing and invoicing"})}</h2>
      ${[[{fr:"Comment est fixé le prix ?",en:"How is the price set?"},{fr:"Chaque proposition détaille le budget par personne : lieu, vols, activités et nos honoraires d'organisation, fixés à l'avance. Pas de frais cachés.",en:"Each proposal details the budget per person: venue, flights, activities and our planning fee, agreed upfront. No hidden costs."}],
         [{fr:"Qui dois-je payer ?",en:"Who do we pay?"},{fr:"Uniquement nous. Vous n'avez pas à régler chaque hôtel, restaurant ou prestataire séparément : nous gérons tous les paiements fournisseurs pour vous.",en:"Only us. You don't pay each hotel, restaurant or supplier separately: we handle every supplier payment for you."}],
         [{fr:"Quand paie-t-on ?",en:"When do we pay?"},{fr:"En deux étapes. D'abord, nous sécurisons la destination, le lieu, les repas, la salle de réunion si besoin et les vols : c'est le premier paiement. Ensuite, nous finalisons les activités, les dîners spéciaux et les transferts : c'est le second paiement.",en:"In two stages. First, we secure the destination, venue, meals, meeting room if needed and flights: that's the first payment. Then we finalise activities, special dinners and transfers: that's the second payment."}],
         [{fr:"Quel budget prévoir ?",en:"What budget should we plan?"},{fr:"Tout dépend de la destination, de la période, de la taille du groupe et des activités souhaitées. Utilisez notre calculateur de budget pour une première estimation, puis réservez un appel avec notre expert : nous vous enverrons des propositions sur mesure.",en:"It all depends on the destination, the time of year, the group size and the activities you want. Use our budget calculator for a first estimate, then book a call with our expert and we'll send you tailor-made proposals."}]
        ].map(([q,a])=>`<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join("")}
    </div>
  </div></section>
  <section class="section"><div class="wrap">${promiseBox()}</div></section>`;
}

/* ---------- venue partners ---------- */
function partnersPage(){
  const types = [["venue_hotel",{fr:"Hôtels boutique",en:"Boutique hotels"},{fr:"15 à 80 chambres, une salle de réunion, un restaurant.",en:"15 to 80 rooms, a meeting room, a restaurant."}],
                 ["terrace_sea",{fr:"Villas & fincas",en:"Villas & fincas"},{fr:"Privatisées pour 10 à 30 personnes, avec chef.",en:"Exclusive use for 10 to 30 people, with a chef."}],
                 ["tuscany",{fr:"Domaines, quintas & manoirs",en:"Estates, quintas & manors"},{fr:"De l'espace, du calme et une grande table.",en:"Space, calm and one long table."}],
                 ["ericeira2",{fr:"Surf houses & hôtels de plage",en:"Surf houses & beach hotels"},{fr:"Pour les équipes qui veulent bouger.",en:"For teams who want to get active."}]];
  return `
  <section class="hero lean"><div class="ph">${img("venue_manor", t({fr:"Un manoir avec jardins",en:"A manor house with gardens"}), true)}</div><div class="wrap">
    <h1 class="display">${t({fr:"Remplissez vos semaines avec des séminaires d'entreprise.",en:"Fill your weekdays with company retreats."})}</h1>
    <p class="sub">${t({fr:"Rejoignez un réseau de plus de 2 500 hôtels, villas et lieux partenaires. Des équipes entières, plusieurs nuits, chambres, repas et salles réservés ensemble. Inscription gratuite.",en:"Join a network of over 2,500 partner hotels, villas and venues. Whole teams, several nights, rooms, meals and meeting space booked together. Free to list."})}</p>
    <div class="ctas"><a class="btn accent" href="#partenaires/vform">${t(U.host)}</a><a class="btn light ghost" href="#appel">${t(U.book)}</a></div>
  </div></section>
  <section class="section tight"><div class="wrap"><div class="stats">
    <div><b>10–150</b><span>${t({fr:"invités par groupe",en:"guests per group"})}</span></div>
    <div><b>2–5</b><span>${t({fr:"nuits, surtout du lundi au jeudi",en:"nights, mostly Monday to Thursday"})}</span></div>
    <div><b>3–6</b><span>${t({fr:"mois de réservation à l'avance en moyenne",en:"months booked ahead on average"})}</span></div>
    <div><b>2,500+</b><span>${t({fr:"lieux partenaires dans plus de 70 pays, à vos côtés",en:"partner venues in 70+ countries, alongside yours"})}</span></div>
  </div></div></section>
  <section class="section" style="padding-top:24px"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Une réservation, plusieurs revenus",en:"One booking, several revenue lines"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Ce qu'un séminaire apporte à votre lieu",en:"What a retreat brings to your venue"})}</h2></div></div>
    <div class="why">
      <div><b>${t({fr:"Toutes les chambres, d'un coup",en:"Every room, in one go"})}</b><span>${t({fr:"Souvent en privatisation, sur vos jours les plus calmes.",en:"Often exclusive use, on your quietest days."})}</span></div>
      <div><b>${t({fr:"Pension complète",en:"Full board"})}</b><span>${t({fr:"Petits-déjeuners, déjeuners, pauses café et dîners pour tout le groupe.",en:"Breakfasts, lunches, coffee breaks and dinners for the whole group."})}</span></div>
      <div><b>${t({fr:"Salles et matériel",en:"Meeting space and equipment"})}</b><span>${t({fr:"Plénière, sous-commissions, vidéoprojecteur : facturés à la journée.",en:"Plenary, breakouts, AV: charged by the day."})}</span></div>
      <div><b>${t({fr:"Activités et soirées",en:"Activities and evenings"})}</b><span>${t({fr:"Spa, dîner privé, cours de cuisine, bar : les équipes dépensent sur place.",en:"Spa, private dinner, cooking class, bar: teams spend on site."})}</span></div>
      <div><b>${t({fr:"Des arrivées groupées",en:"Grouped arrivals"})}</b><span>${t({fr:"Nous réservons les vols de chacun : un seul check-in, pas quarante.",en:"We book everyone's flights: one check-in, not forty."})}</span></div>
      <div><b>${t({fr:"Des clients qui reviennent",en:"Clients who come back"})}</b><span>${t({fr:"Un séminaire réussi devient souvent un rendez-vous annuel.",en:"A great retreat often becomes an annual event."})}</span></div>
    </div>
  </div></section>
  <section class="section surface"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Les lieux que nous recherchons",en:"The places we're looking for"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Des lieux où une équipe peut travailler et se retrouver",en:"Places where a team can work and reconnect"})}</h2></div></div>
    <div class="grid">${types.map(([k,h,d])=>`<div class="card"><div class="ph">${img(k, t(h))}</div><div><h3>${t(h)}</h3><p class="meta" style="margin-top:6px">${t(d)}</p></div></div>`).join("")}</div>
    <ul class="inc" style="margin-top:36px;max-width:760px">
      <li>${t({fr:"10 chambres ou plus, ou la possibilité de privatiser",en:"10 or more rooms, or the option of exclusive use"})}</li>
      <li>${t({fr:"Une salle de réunion ou un espace adaptable, et un wifi fiable",en:"A meeting room or flexible space, and reliable wifi"})}</li>
      <li>${t({fr:"À moins de 1 h 30 d'un aéroport, avec des activités autour",en:"Within 1.5 hours of an airport, with activities nearby"})}</li>
    </ul>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="head"><h2 class="h2">${t(U.how)}</h2></div>
    <ol class="steps">
      <li><b>${t({fr:"Présentez votre lieu",en:"Present your venue"})}</b><span>${t({fr:"Le formulaire ci-dessous prend 10 minutes.",en:"The form below takes 10 minutes."})}</span></li>
      <li><b>${t({fr:"Premier échange",en:"First call"})}</b><span>${t({fr:"Capacités, tarifs groupe, saisons et conditions.",en:"Capacity, group rates, seasons and terms."})}</span></li>
      <li><b>${t({fr:"Proposé à nos clients",en:"Proposed to our clients"})}</b><span>${t({fr:"Votre lieu entre dans nos propositions quand il correspond au brief.",en:"Your venue goes into our proposals when it fits the brief."})}</span></li>
      <li><b>${t({fr:"Réservation",en:"Booking"})}</b><span>${t({fr:"Le client nous paie, nous vous payons. Nous coordonnons tout le reste.",en:"The client pays us, we pay you. We coordinate everything else."})}</span></li>
    </ol>
  </div></section>
  <section class="section surface" id="vform" style="scroll-margin-top:90px"><div class="wrap dgrid" style="align-items:start">
    <form class="form" data-form="venue">
      <label class="field"><span>${t({fr:"Nom du lieu",en:"Venue name"})}</span><input id="v-name" required></label>
      <label class="field"><span>${t({fr:"Site web",en:"Website"})}</span><input id="v-web" type="url" placeholder="https://"></label>
      <label class="field"><span>${t({fr:"Ville et pays",en:"City and country"})}</span><input id="v-loc" required></label>
      <label class="field"><span>${t({fr:"Type de lieu",en:"Venue type"})}</span><select id="v-type">${[{fr:"Hôtel",en:"Hotel"},{fr:"Villa",en:"Villa"},{fr:"Domaine / quinta / finca",en:"Estate / quinta / finca"},{fr:"Manoir / château",en:"Manor / château"},{fr:"Résidence / appartements",en:"Serviced apartments"},{fr:"Autre",en:"Other"}].map(x=>`<option>${t(x)}</option>`).join("")}</select></label>
      <label class="field"><span>${t({fr:"Nombre de chambres",en:"Number of rooms"})}</span><input id="v-rooms" type="number" min="1"></label>
      <label class="field"><span>${t({fr:"Capacité max. (personnes)",en:"Max capacity (people)"})}</span><input id="v-cap" type="number" min="1"></label>
      <label class="field"><span>${t({fr:"Salle de réunion (personnes)",en:"Meeting room (people)"})}</span><input id="v-meet" type="number" min="0"></label>
      <label class="field"><span>${t({fr:"Aéroport le plus proche",en:"Nearest airport"})}</span><input id="v-air"></label>
      <label class="field"><span>${t({fr:"Votre nom",en:"Your name"})}</span><input id="v-contact" required autocomplete="name"></label>
      <label class="field"><span>Email</span><input id="v-mail" type="email" required autocomplete="email"></label>
      <label class="field full"><span>${t({fr:"Téléphone",en:"Phone"})}</span><input id="v-tel" autocomplete="tel"></label>
      <label class="field full"><span>${t({fr:"Présentez votre lieu",en:"Tell us about your venue"})}</span><textarea id="v-msg" placeholder="${t({fr:'Activités, saisons, privatisation possible, tarifs groupe…',en:'Activities, seasons, exclusive use, group rates…'})}"></textarea></label>
      <div class="full"><button class="btn accent" type="submit">${t(U.host)}</button></div>
    </form>
    <aside class="aside">
      <h3>${t({fr:"Questions fréquentes",en:"FAQ"})}</h3>
      <div class="row"><span>${t({fr:"Combien ça coûte ?",en:"What does it cost?"})}</span><span>${t({fr:"L'inscription est gratuite. Nous travaillons à la commission sur les réservations confirmées, convenue avec vous.",en:"Listing is free. We work on commission on confirmed bookings, agreed with you."})}</span></div>
      <div class="row"><span>${t({fr:"Qui facture ?",en:"Who invoices?"})}</span><span>${t({fr:"Nous. Nous sommes le guichet unique : le client nous paie, et nous payons le lieu et les prestataires.",en:"We do. We are the one-stop shop: the client pays us, and we pay the venue and suppliers."})}</span></div>
      <div class="row"><span>${t({fr:"Quelles régions ?",en:"Which regions?"})}</span><span>${t({fr:"Europe, Méditerranée et destinations long-courrier sur demande.",en:"Europe, the Mediterranean and long-haul destinations on request."})}</span></div>
      <a class="btn ghost" href="#appel">${t(U.book)}</a>
    </aside>
  </div></section>`;
}

/* ---------- independent planners (commission-only partners) ---------- */
const PLANNER = { pct: 40 };
function plannersPage(){
  const P = PLANNER.pct;
  return `<div class="plp">
  <section class="plp-hero"><div class="wrap plp-hgrid">
    <div>
      <span class="tag">${t({fr:"Planner séminaires · 100 % à distance, partout dans le monde",en:"Retreat planner · Fully remote, anywhere in the world"})}</span>
      <h1>${t({fr:"Vendez des séminaires d'entreprise.",en:"Sell company retreats."})}<br><mark class="hl">${t({fr:"Depuis n'importe où.",en:"From anywhere."})}</mark></h1>
      <p class="lead">${t({fr:"Depuis une plage, une villa ou votre canapé. Vous signez l'entreprise, notre équipe organise l'événement, et vous touchez une commission attractive sur chaque séminaire, sans plafond.",en:"From a beach, a villa or your sofa. You sign the company, our team runs the event, and you earn an attractive commission on every retreat, with no cap."})}</p>
      <div class="plp-ctas"><a class="btn accent" href="#planners/apply" data-track="planner_apply_top">${t({fr:"Postuler en 2 minutes",en:"Apply in 2 minutes"})}</a><button class="plp-link" type="button" data-scroll="pl-offer">${t({fr:"Lire l'offre complète",en:"Read the full offer"})} ↓</button></div>
    </div>
    <div class="plp-hphoto">${img("pl_beachlaptop", t({fr:"Un planner travaille sur son ordinateur depuis une plage",en:"A planner working on a laptop from the beach"}), true)}</div>
  </div>
  <div class="wrap plp-trust"><span>${t({fr:"Un réseau à votre disposition",en:"A network at your fingertips"})}</span><div><b>2,500+</b> ${t({fr:"lieux",en:"venues"})}</div><div><b>200+</b> destinations</div><div><b>35</b> ${t({fr:"ans d'expertise voyage",en:"years of travel expertise"})}</div><div><b>10–300+</b> ${t({fr:"participants",en:"people per event"})}</div></div>
  <div class="wrap">${clientStrip()}</div>
  </section>

  <section class="plp-sec white" id="pl-offer"><div class="wrap">
    <div class="plp-offer">
      <div class="plp-offer-l">
        <span class="tag">01 ${t({fr:"L'offre",en:"The offer"})}</span>
        <h2>${t({fr:"Apportez le deal.",en:"Bring the deal."})}<br><mark class="hl">${t({fr:"Soyez payé à l'acompte.",en:"Get paid at deposit."})}</mark></h2>
        <p>${t({fr:"Pour les profils issus de l'hôtellerie, de l'événementiel ou du voyage, basés n'importe où dans le monde.",en:"For people with hotel, events or travel experience, based anywhere in the world."})}</p>
        <a class="btn accent" href="#planners/apply">${t({fr:"Postuler en 2 minutes",en:"Apply in 2 minutes"})}</a>
      </div>
      <div class="plp-offer-r">
        <div><i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg></i><div><small>${t({fr:"Ce que vous faites",en:"What you do"})}</small><b>${t({fr:"Trouver des entreprises qui préparent un séminaire, un offsite ou un kick-off, et les signer avec nous.",en:"Find companies planning a retreat, offsite or kickoff, and sign them with us."})}</b></div></div>
        <div class="on"><i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg></i><div><small>${t({fr:"Comment vous gagnez",en:"How you earn"})}</small><b>${t({fr:"Une commission attractive sur chaque deal, sans plafond. Payée sous 15 jours après l'acompte du client.",en:"An attractive commission on every deal, no cap. Paid within 15 days of the client's deposit."})}</b></div></div>
        <div><i><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg></i><div><small>${t({fr:"Comment vous travaillez",en:"How you work"})}</small><b>${t({fr:"Indépendant, 100 % à distance, à votre rythme.",en:"Independent, fully remote, on your own schedule."})}</b></div></div>
      </div>
      <details class="plp-full"><summary>${t({fr:"Lire l'offre complète",en:"Read the full offer"})} <span>↓</span></summary>
        <div class="plp-full-grid">
          <div><h4>${t({fr:"Le rôle",en:"The role"})}</h4><p>${t({fr:"Vous êtes le commercial et le visage de Permanent Summer Voyages auprès de vos clients : vous comprenez leurs objectifs, présentez nos propositions et signez. Pas de logistique, pas de fournisseurs à gérer.",en:"You are the salesperson and the face of Permanent Summer Voyages for your clients: you understand their goals, present our proposals and sign the deal. No logistics, no suppliers to manage."})}</p></div>
          <div><h4>${t({fr:"À qui vous vendez",en:"Who you sell to"})}</h4><p>${t({fr:"Fondateurs, RH, office managers, assistants de direction et équipes événementielles d'entreprises de 10 à plusieurs centaines de personnes.",en:"Founders, HR, office managers, executive assistants and event teams at companies of 10 to several hundred people."})}</p></div>
          <div><h4>${t({fr:"Comment vous travaillez",en:"How you work"})}</h4><p>${t({fr:"Vous accédez à notre base de lieux et à notre outil de devis. Vous préparez la sélection avec le client ; notre équipe vérifie les disponibilités et sécurise les contrats.",en:"You get our venue database and quote builder. You build the shortlist with the client; our team checks availability and secures the contracts."})}</p></div>
          <div><h4>${t({fr:"Comment vous gagnez",en:"How you earn"})}</h4><p>${t({fr:"Une commission attractive sur chaque séminaire signé, sans plafond, payée sous 15 jours après le premier paiement du client. Les détails vous sont présentés lors du premier appel.",en:"An attractive commission on every retreat you sign, with no cap, paid within 15 days of the client's first payment. We walk you through the details on your first call."})}</p></div>
          <div><h4>${t({fr:"Ce que vous recevez",en:"What you get"})}</h4><p>${t({fr:"Notre base de lieux, nos tarifs, l'outil de devis, une session de prise en main et une ligne directe avec notre équipe.",en:"Our venue database, our rates, the quote builder, an onboarding session and a direct line to our team."})}</p></div>
          <div><h4>${t({fr:"Pour qui",en:"Who it's for"})}</h4><p>${t({fr:"Une expérience en hôtellerie, événementiel ou voyage, l'envie de vendre, un réseau d'entreprises et un statut d'indépendant.",en:"Hotel, events or travel experience, an appetite to sell, a network of companies and self-employed status."})}</p></div>
        </div>
      </details>
    </div>
  </div></section>

  <section class="plp-sec cream"><div class="wrap plp-remote">
    <div class="plp-rphoto">${img("pl_jungledesk", t({fr:"Un bureau en bois face à la jungle",en:"A wooden desk overlooking the jungle"}))}</div>
    <div>
      <span class="tag">02 ${t({fr:"Votre bureau",en:"Your office"})}</span>
      <h2>${t({fr:"Votre bureau,",en:"Your office,"})}<br><mark class="hl">${t({fr:"où vous voulez.",en:"wherever you want."})}</mark></h2>
      <p class="big">${t({fr:"Pas de bureau, pas de trajets, pas d'horaires imposés. Tout ce qu'il faut pour vendre tient dans votre ordinateur, que vous soyez à Lisbonne, à Bali ou chez vous.",en:"No office, no commute, no fixed hours. Everything you need to sell fits in your laptop, whether you're in Lisbon, Bali or at home."})}</p>
      <div class="plp-rlist">
        <div><b>${t({fr:"Vos horaires",en:"Your hours"})}</b><span>${t({fr:"Travaillez le matin, le soir ou entre deux sessions de surf.",en:"Work mornings, evenings or between two surf sessions."})}</span></div>
        <div><b>${t({fr:"Tout est en ligne",en:"Everything online"})}</b><span>${t({fr:"Base de lieux, outil de devis et propositions, accessibles partout.",en:"Venue database, quote builder and proposals, available anywhere."})}</span></div>
        <div><b>${t({fr:"Jamais seul",en:"Never alone"})}</b><span>${t({fr:"Notre équipe vous répond sur WhatsApp quand un dossier se complique.",en:"Our team answers on WhatsApp when a deal gets complicated."})}</span></div>
        <div><b>${t({fr:"Voyagez en travaillant",en:"Travel while you work"})}</b><span>${t({fr:"Changez de ville quand vous voulez : vos clients vous suivent.",en:"Change city whenever you like: your clients come with you."})}</span></div>
      </div>
    </div>
  </div></section>

  <section class="plp-sec cream"><div class="wrap plp-about">
    <div>
      <span class="tag">03 ${t({fr:"Qui sommes-nous",en:"About us"})}</span>
      <h2>${t({fr:"Des séminaires pensés",en:"Retreats designed"})}<br><mark class="hl">${t({fr:"de l'intérieur.",en:"from the inside."})}</mark></h2>
      <p class="big">${t({fr:"Permanent Summer Voyages organise des séminaires d'entreprise en Europe et dans le monde, vols de chaque participant compris. Notre équipe vient de l'hôtellerie et du voyage : nous connaissons l'envers du décor, et nous le mettons au service de nos clients.",en:"Permanent Summer Voyages plans company retreats in Europe and worldwide, with every participant's flight included. Our team comes from hospitality and travel: we know what happens behind the scenes, and we put it to work for our clients."})}</p>
      <div class="plp-stats"><div><b>2,500+</b><span>${t({fr:"hôtels, villas et domaines",en:"hotels, villas and estates"})}</span></div><div><b>35 ${t({fr:"ans",en:"years"})}</b><span>${t({fr:"d'expertise voyage",en:"of travel expertise"})}</span></div><div><b>${t({fr:"7j/7",en:"7 days"})}</b><span>${t({fr:"assistance pendant le voyage",en:"a week of support during the trip"})}</span></div></div>
    </div>
    <div>
      <div class="plp-aphoto">${img("pl_stringlights", t({fr:"Un dîner d'équipe sous les guirlandes lumineuses",en:"A team dinner under string lights"}))}</div>
      <blockquote class="plp-quote">${t({fr:"J'ai passé des années dans de grands hôtels, là où l'on travaille les week-ends, les nuits et les jours fériés. Les meilleurs talents de l'hôtellerie méritent mieux qu'un planning. Nous ne voulions pas proposer un simple poste, mais une autre façon de travailler : votre expérience paie, et c'est vous qui choisissez où et quand.",en:"I spent years in luxury hotels, where you work weekends, nights and holidays. The best people in hospitality deserve better than a rota. We didn't want to offer just another job, but a different way of working: your experience pays, and you choose where and when."})}<cite><b>${t({fr:"Co-fondateur",en:"Co-founder"})}</b>, Permanent Summer Voyages</cite></blockquote>
    </div>
  </div></section>

  <section class="plp-sec white"><div class="wrap">
    <span class="tag">04 ${t({fr:"Ce que vous recevez",en:"What you get"})}</span>
    <h2>${t({fr:"Ce qui rend l'offre",en:"What makes it"})} <mark class="hl">${t({fr:"intéressante",en:"worth it"})}</mark></h2>
    <div class="plp-cards">
      <div class="pl-card"><h3>${t({fr:"Gagnez ce que vous apportez",en:"Earn what you bring"})}</h3><ul><li><i class="ck">✓</i><span>${t({fr:"Une commission attractive sur chaque séminaire signé, sans plafond.",en:"An attractive commission on every retreat you sign, no cap."})}</span></li><li><i class="ck">✓</i><span>${t({fr:"Payé sous 15 jours après le premier paiement du client.",en:"Paid within 15 days of the client's first payment."})}</span></li><li><i class="ck">✓</i><span>${t({fr:"Nous facturons et encaissons : vous ne relancez jamais.",en:"We bill and collect: you never chase an invoice."})}</span></li></ul></div>
      <div class="pl-card"><h3>${t({fr:"Votre activité, vos règles",en:"Your business, your rules"})}</h3><ul><li><i class="ck">✓</i><span>${t({fr:"Vos horaires, votre réseau, vos clients.",en:"Your hours, your network, your clients."})}</span></li><li><i class="ck">✓</i><span>${t({fr:"100 % à distance, depuis n'importe où dans le monde.",en:"Fully remote, from anywhere in the world."})}</span></li><li><i class="ck">✓</i><span>${t({fr:"Aucun objectif imposé, aucun frais d'entrée.",en:"No imposed targets, no joining fee."})}</span></li></ul></div>
      <div class="pl-card"><h3>${t({fr:"Vous vendez, nous organisons",en:"You sell, we run the rest"})}</h3><ul><li><i class="ck">✓</i><span>${t({fr:"Vous : trouver l'entreprise, créer la relation, signer.",en:"You: find the company, build the relationship, sign the deal."})}</span></li><li><i class="ck">✓</i><span>${t({fr:"Nous : lieux, contrats, vols de chaque participant, facturation, jour J.",en:"Us: venues, contracts, every participant's flight, billing, the event itself."})}</span></li><li><i class="ck">✓</i><span>${t({fr:"Une équipe qui vous répond quand un dossier se complique.",en:"A team that answers when a deal gets complicated."})}</span></li></ul></div>
      <div class="pl-card"><h3>${t({fr:"Tout pour closer",en:"Everything to close"})}</h3><ul><li><i class="ck">✓</i><span>${t({fr:"Une base de plus de 2 500 hôtels, villas et domaines.",en:"A database of 2,500+ hotels, villas and estates."})}</span></li><li><i class="ck">✓</i><span>${t({fr:"Un outil de devis pour des propositions soignées.",en:"A quote builder for polished proposals."})}</span></li><li><i class="ck">✓</i><span>${t({fr:"Une session de prise en main pour bien démarrer.",en:"An onboarding session to get you started."})}</span></li></ul></div>
    </div>
    <div style="text-align:center;margin-top:40px"><a class="btn accent" href="#planners/apply">${t({fr:"Postuler en 2 minutes",en:"Apply in 2 minutes"})}</a></div>
  </div></section>


  <section class="plp-sec white"><div class="wrap">
    <span class="tag">05 ${t({fr:"Ce que vous vendez",en:"What you sell"})}</span>
    <h2>${t({fr:"Des séminaires",en:"Retreats people"})} <mark class="hl">${t({fr:"dont on se souvient.",en:"remember."})}</mark></h2>
    <div class="evtiles pl-tiles">
      <a href="#evenements"><div class="ph">${img("pl_rooftop", t({fr:"Une équipe travaille sur un rooftop face à la mer",en:"A team working on a rooftop terrace by the sea"}))}</div><div class="cap"><b>${t({fr:"Offsites & stratégie",en:"Offsites & strategy days"})}</b><span>${t({fr:"Ateliers, plénières, sous-commissions.",en:"Workshops, plenaries, breakouts."})}</span></div></a>
      <a href="#activites"><div class="ph">${img("pl_rafting", t({fr:"Une équipe en rafting",en:"A team white-water rafting"}))}</div><div class="cap"><b>Team building</b><span>${t({fr:"Rafting, surf, voile, cours de cuisine.",en:"Rafting, surf, sailing, cooking classes."})}</span></div></a>
      <a href="#retraites"><div class="ph">${img("pl_bosphorus", t({fr:"Croisière privée sur le Bosphore",en:"Private cruise on the Bosphorus"}))}</div><div class="cap"><b>${t({fr:"Expériences uniques",en:"Unique experiences"})}</b><span>${t({fr:"Croisières, dîners privés, soirées.",en:"Cruises, private dinners, parties."})}</span></div></a>
      <a href="#evenements"><div class="ph">${img("pl_lakesunrise", t({fr:"Une équipe au lever du soleil au bord d'un lac",en:"A team at sunrise by a lake"}))}</div><div class="cap"><b>${t({fr:"Kick-offs & incentives",en:"Kickoffs & incentives"})}</b><span>${t({fr:"Toute l'entreprise, un seul voyage.",en:"The whole company, one trip."})}</span></div></a>
    </div>
  </div></section>

  <section class="plp-sec cream"><div class="wrap">
    <span class="tag">06 ${t({fr:"Étape par étape",en:"Step by step"})}</span>
    <h2>${t({fr:"De la rencontre",en:"From first call"})} <mark class="hl">${t({fr:"à la commission.",en:"to commission."})}</mark></h2>
    <ol class="pl-steps">
      <li><em>1</em><b>${t({fr:"Vous rencontrez une entreprise",en:"You meet a company"})}</b><span>${t({fr:"Dans votre réseau, sur LinkedIn ou par recommandation.",en:"From your network, LinkedIn or a referral."})}</span></li>
      <li><em>2</em><b>${t({fr:"Vous prenez le brief",en:"You take the brief"})}</b><span>${t({fr:"Taille, villes de départ, dates, budget, objectifs.",en:"Size, departure cities, dates, budget, goals."})}</span></li>
      <li><em>3</em><b>${t({fr:"Vous présentez la proposition",en:"You present the proposal"})}</b><span>${t({fr:"Lieux et prix tirés de notre base, vérifiés par notre équipe.",en:"Venues and prices from our database, checked by our team."})}</span></li>
      <li class="hl"><em>4</em><b>${t({fr:"Le client signe et paie l'acompte",en:"The client signs and pays"})}</b><span>${t({fr:"Votre commission est versée sous 15 jours.",en:"Your commission is paid within 15 days."})}</span></li>
      <li><em>5</em><b>${t({fr:"Nous organisons le séminaire",en:"We run the retreat"})}</b><span>${t({fr:"Et vous restez le contact du client pour le suivant.",en:"And you stay the client's contact for the next one."})}</span></li>
    </ol>
  </div></section>

  <section class="plp-sec white"><div class="wrap plp-faq">
    <div><span class="tag">07 FAQ</span><h2>${t({fr:"Vos questions,",en:"Your questions,"})}<br><mark class="hl">${t({fr:"nos réponses.",en:"answered."})}</mark></h2><p class="big">${t({fr:"Une autre question ? Écrivez-nous sur WhatsApp.",en:"Another question? Message us on WhatsApp."})}</p></div>
    <div class="faq"><details><summary>${t({fr:"Y a-t-il un salaire fixe ?",en:"Is there a base salary?"})}</summary><p>${t({fr:"Non. C'est 100 % à la commission : une commission attractive sur chaque séminaire que vous signez, sans plafond. Nous vous présentons les détails lors du premier appel.",en:"No. It's commission only: an attractive commission on every retreat you sign, with no cap. We share the details on your first call."})}</p></details><details><summary>${t({fr:"Quand suis-je payé ?",en:"When do I get paid?"})}</summary><p>${t({fr:`Sous 15 jours après le premier paiement du client. Si le client annule et que nous le remboursons, la commission est déduite de votre séminaire suivant.`,en:`Within 15 days of the client's first payment. If the client cancels and we refund them, the commission is deducted from your next deal.`})}</p></details><details><summary>${t({fr:"Me fournissez-vous des clients ?",en:"Do you give me leads?"})}</summary><p>${t({fr:`Non, vous trouvez vos propres clients. En échange, vous avez notre base de lieux, nos tarifs et notre outil de devis pour les convaincre.`,en:`No, you find your own clients. In return, you get our venue database, our rates and our quote builder to win them over.`})}</p></details><details><summary>${t({fr:"Dois-je chercher les lieux moi-même ?",en:"Do I have to find the venues myself?"})}</summary><p>${t({fr:`Non. Vous choisissez dans notre base de plus de 2 500 hôtels, villas et domaines. Si le client veut autre chose, notre équipe s'en charge.`,en:`No. You pick from our database of 2,500+ hotels, villas and estates. If the client wants something else, our team sources it.`})}</p></details><details><summary>${t({fr:"Qui organise le séminaire ?",en:"Who runs the retreat?"})}</summary><p>${t({fr:`Nous : contrats, vols de chaque participant, transferts, activités et assistance 7j/7 pendant le voyage. Vous restez le contact privilégié du client.`,en:`We do: contracts, every participant's flights, transfers, activities and 7-day support during the trip. You stay the client's main contact.`})}</p></details><details><summary>${t({fr:"Quels événements puis-je vendre ?",en:"What can I sell?"})}</summary><p>${t({fr:`Séminaires résidentiels, offsites, kick-offs, séminaires de direction, incentives et team buildings, de 10 à plus de 300 personnes.`,en:`Company retreats, offsites, kickoffs, leadership retreats, incentives and team building, from 10 to 300+ people.`})}</p></details><details><summary>${t({fr:"Quelles destinations ?",en:"Which destinations?"})}</summary><p>${t({fr:`L'Europe et la Méditerranée, et des destinations long-courrier sur demande.`,en:`Europe and the Mediterranean, plus long-haul destinations on request.`})}</p></details><details><summary>${t({fr:"Puis-je garder mon emploi actuel ?",en:"Can I keep my current job?"})}</summary><p>${t({fr:`Oui, si votre contrat le permet. Vous travaillez à votre rythme, sans objectif imposé.`,en:`Yes, if your contract allows it. You work at your own pace, with no imposed targets.`})}</p></details><details><summary>${t({fr:"Dois-je avoir de l'expérience commerciale ?",en:"Do I need sales experience?"})}</summary><p>${t({fr:`C'est un plus, pas une obligation. Votre expérience en hôtellerie, événementiel ou voyage est votre meilleur atout.`,en:`It helps but isn't required. Your hotel, events or travel experience is your best asset.`})}</p></details><details><summary>${t({fr:"Où puis-je être basé ?",en:"Where can I be based?"})}</summary><p>${t({fr:`N'importe où dans le monde. Vous travaillez à distance, avec vos propres horaires.`,en:`Anywhere in the world. You work remotely, on your own schedule.`})}</p></details><details><summary>${t({fr:"Comment suis-je payé légalement ?",en:"How am I paid legally?"})}</summary><p>${t({fr:`En indépendant : vous nous facturez votre commission. Vous signez un accord partenaire qui inclut la confidentialité de notre base de lieux.`,en:`As an independent contractor: you invoice us for your commission. You sign a partner agreement that includes confidentiality on our venue database.`})}</p></details></div>
  </div></section>

  <section class="plp-sec cream" id="apply" style="scroll-margin-top:80px"><div class="wrap">
    <div class="plp-apply">
      <div class="plp-apply-l">
        <span class="tag">${t({fr:"Postuler",en:"Apply"})}</span>
        <h2>${t({fr:"Prêt à",en:"Ready to"})} <mark class="hl">${t({fr:"vous lancer ?",en:"start?"})}</mark></h2>
        <p class="big">${t({fr:"Dix questions, deux minutes, aucun CV à joindre. Nous revenons vers vous pour un premier appel.",en:"Ten questions, two minutes, no CV needed. We'll come back to you for a first call."})}</p>
        <div class="plp-aphoto small">${img("pl_cafeteam", t({fr:"Une équipe travaille en terrasse avec ses ordinateurs",en:"A team working together at an outdoor café"}))}</div>
      </div>
      <form class="wz" data-form="planner" data-step="1" novalidate><div class="wz-prog"><span class="wz-n">1 / 10</span><div class="wz-bar"><i style="width:10%"></i></div></div><div class="wz-step on" data-s="1"><label class="wz-q" for="pl-name">${t({fr:"Commençons par le début : comment vous appelez-vous ?",en:"First things first: what's your name?"})}</label><input class="wz-in" id="pl-name" required autocomplete="name" placeholder="${t({fr:"Tapez votre réponse…",en:"Type your answer here…"})}"><div class="wz-foot"><button class="btn accent wz-ok" type="submit">OK</button><span class="wz-hint">${t({fr:"appuyez sur <b>Entrée</b> ↵",en:"press <b>Enter</b> ↵"})}</span></div></div><div class="wz-step" data-s="2" hidden><label class="wz-q" for="pl-mail">${t({fr:"Ravi de vous rencontrer",en:"Nice to meet you"})}<span class="wz-nm"></span>${t({fr:" ! ",en:"! "})}${t({fr:"Votre e-mail ?",en:"What's your email?"})}</label><input class="wz-in" id="pl-mail" type="email" required autocomplete="email" placeholder="you@example.com"><div class="wz-foot"><button class="btn accent wz-ok" type="submit">OK</button><span class="wz-hint">${t({fr:"appuyez sur <b>Entrée</b> ↵",en:"press <b>Enter</b> ↵"})}</span><button type="button" class="wz-back" data-wzback>← ${t({fr:"Retour",en:"Back"})}</button></div></div><div class="wz-step" data-s="3" hidden><label class="wz-q" for="pl-tel">${t({fr:"Et votre numéro ? WhatsApp fonctionne aussi.",en:"And your number? WhatsApp works too."})}</label><p class="wz-sub">${t({fr:"Seulement pour parler de votre candidature. Pas de spam, promis.",en:"Only to talk about your application. No spam, promise."})}</p><div class="wz-phone"><select id="pl-cc" class="wz-in" aria-label="${t({fr:"Indicatif",en:"Country code"})}"><option value="+351">Portugal (+351)</option><option value="+33">France (+33)</option><option value="+44">United Kingdom (+44)</option><option value="+34">Spain (+34)</option><option value="+39">Italy (+39)</option><option value="+49">Germany (+49)</option><option value="+41">Switzerland (+41)</option><option value="+32">Belgium (+32)</option><option value="+31">Netherlands (+31)</option><option value="+353">Ireland (+353)</option><option value="+30">Greece (+30)</option><option value="+212">Morocco (+212)</option><option value="+230">Mauritius (+230)</option><option value="+971">United Arab Emirates (+971)</option><option value="+1">United States / Canada (+1)</option><option value="+55">Brazil (+55)</option><option value="+27">South Africa (+27)</option><option value="+61">Australia (+61)</option><option value="">${t({fr:"Autre",en:"Other"})}</option></select><input class="wz-in" id="pl-tel" type="tel" required autocomplete="tel-national" placeholder="912 345 678"></div><div class="wz-foot"><button class="btn accent wz-ok" type="submit">OK</button><span class="wz-hint">${t({fr:"appuyez sur <b>Entrée</b> ↵",en:"press <b>Enter</b> ↵"})}</span><button type="button" class="wz-back" data-wzback>← ${t({fr:"Retour",en:"Back"})}</button></div></div><div class="wz-step" data-s="4" hidden><label class="wz-q" for="pl-li">${t({fr:"Montrez-nous votre LinkedIn",en:"Show us your LinkedIn"})}</label><input class="wz-in" id="pl-li" required placeholder="linkedin.com/in/your-name" pattern=".*linkedin\.com/.+"><p class="wz-sub">${t({fr:"Un profil LinkedIn est requis pour ce rôle.",en:"A LinkedIn profile is required for this role."})}</p><details class="wz-help"><summary>${t({fr:"Vous ne trouvez pas votre lien ?",en:"Can't find your link?"})}</summary><div><b>${t({fr:"Dans l'app LinkedIn :",en:"In the LinkedIn app:"})}</b><ol><li>${t({fr:"Touchez votre photo, puis Voir le profil.",en:"Tap your profile photo, then View profile."})}</li><li>${t({fr:"Touchez les trois points (···) à côté de votre nom.",en:"Tap the three dots (···) next to your name."})}</li><li>${t({fr:"Touchez Partager le profil, puis Copier le lien.",en:"Tap Share profile via, then Copy link."})}</li></ol><b>${t({fr:"Sur ordinateur ou dans le navigateur :",en:"On a computer or in your phone's browser:"})}</b><p><a class="wz-pill" href="https://www.linkedin.com/in/me/" target="_blank" rel="noopener">${t({fr:"Ouvrir mon profil LinkedIn",en:"Open my LinkedIn profile"})}</a></p><p>${t({fr:"Puis revenez le coller ici. Il ressemble à linkedin.com/in/votre-nom.",en:"Then come back and paste it here. It looks like linkedin.com/in/your-name."})}</p></div></details><div class="wz-foot"><button class="btn accent wz-ok" type="submit">OK</button><span class="wz-hint">${t({fr:"appuyez sur <b>Entrée</b> ↵",en:"press <b>Enter</b> ↵"})}</span><button type="button" class="wz-back" data-wzback>← ${t({fr:"Retour",en:"Back"})}</button></div></div><div class="wz-step" data-s="5" hidden><label class="wz-q" for="pl-loc">${t({fr:"Où êtes-vous basé, et d'où venez-vous professionnellement ?",en:"Where are you based, and where do you come from professionally?"})}</label><input class="wz-in" id="pl-loc" required placeholder="${t({fr:"Ville, pays",en:"City, country"})}"><div class="wz-two"><select class="wz-in" id="pl-bg" aria-label="${t({fr:"Votre expérience",en:"Your background"})}">${[{fr:"Hôtellerie",en:"Hotels"},{fr:"Événementiel",en:"Events"},{fr:"Agence de voyage",en:"Travel agency"},{fr:"Vente B2B",en:"B2B sales"},{fr:"Autre",en:"Other"}].map(o=>`<option>${t(o)}</option>`).join("")}</select><select class="wz-in" id="pl-yrs" aria-label="${t({fr:"Années d'expérience",en:"Years of experience"})}">${["0–2","3–5","6–10","10+"].map(o=>`<option value="${o}">${o} ${t({fr:"ans",en:"years"})}</option>`).join("")}</select></div><div class="wz-foot"><button class="btn accent wz-ok" type="submit">OK</button><span class="wz-hint">${t({fr:"appuyez sur <b>Entrée</b> ↵",en:"press <b>Enter</b> ↵"})}</span><button type="button" class="wz-back" data-wzback>← ${t({fr:"Retour",en:"Back"})}</button></div></div><div class="wz-step" data-s="6" hidden><p class="wz-q">${t({fr:"Demain, vous travaillez d'où ?",en:"Tomorrow, where are you working from?"})}</p><p class="wz-sub">${t({fr:"Aucune mauvaise réponse. Enfin, presque.",en:"No wrong answers. Well, almost."})}</p><div class="wz-tiles"><label><input type="radio" name="pl-spot" value="beach" required><span><i>🏖️</i>${t({fr:"Une plage, les pieds dans le sable",en:"A beach, toes in the sand"})}</span></label><label><input type="radio" name="pl-spot" value="mountains"><span><i>⛰️</i>${t({fr:"Un chalet à la montagne",en:"A cabin in the mountains"})}</span></label><label><input type="radio" name="pl-spot" value="cafe"><span><i>☕</i>${t({fr:"Un café à Lisbonne",en:"A café in Lisbon"})}</span></label><label><input type="radio" name="pl-spot" value="home"><span><i>🏡</i>${t({fr:"Mon canapé, et c'est très bien",en:"My sofa, and that's fine"})}</span></label></div><div class="wz-foot"><button class="btn accent wz-ok" type="submit">OK</button><span class="wz-hint">${t({fr:"appuyez sur <b>Entrée</b> ↵",en:"press <b>Enter</b> ↵"})}</span><button type="button" class="wz-back" data-wzback>← ${t({fr:"Retour",en:"Back"})}</button></div></div><div class="wz-step" data-s="7" hidden><p class="wz-q">${t({fr:"Le séminaire que vous rêvez de vendre en premier ?",en:"The retreat you'd love to sell first?"})}</p><p class="wz-sub">${t({fr:"Pour savoir ce qui vous fait vibrer.",en:"Just so we know what gets you going."})}</p><div class="wz-tiles"><label><input type="radio" name="pl-dream" value="surf" required><span><i>🏄</i>${t({fr:"Une semaine de surf au Portugal",en:"A surf week in Portugal"})}</span></label><label><input type="radio" name="pl-dream" value="wine"><span><i>🍷</i>${t({fr:"Vignobles en Toscane",en:"Vineyards in Tuscany"})}</span></label><label><input type="radio" name="pl-dream" value="desert"><span><i>🐪</i>${t({fr:"Le désert marocain",en:"The Moroccan desert"})}</span></label><label><input type="radio" name="pl-dream" value="bosphorus"><span><i>⛵</i>${t({fr:"Le Bosphore à Istanbul",en:"The Bosphorus in Istanbul"})}</span></label></div><div class="wz-foot"><button class="btn accent wz-ok" type="submit">OK</button><span class="wz-hint">${t({fr:"appuyez sur <b>Entrée</b> ↵",en:"press <b>Enter</b> ↵"})}</span><button type="button" class="wz-back" data-wzback>← ${t({fr:"Retour",en:"Back"})}</button></div></div><div class="wz-step" data-s="8" hidden><p class="wz-q">${t({fr:"Avant d'aller plus loin, confirmez que vous avez bien lu et compris ce qui suit.",en:"Before we go further, please confirm you have read and understood the following."})}</p><p class="wz-sub">${t({fr:"Cochez les trois cases. Une case non cochée rend la candidature non recevable.",en:"Tick all three. Leaving any of them unticked disqualifies the application."})}</p><label class="wz-check"><input type="checkbox" required id="pl-c1"><span>${t({fr:"Je comprends qu'il s'agit d'abord d'un rôle commercial : mon travail est d'apporter des clients.",en:"I understand this is a sales role first: my job is to bring in clients."})}</span></label><label class="wz-check"><input type="checkbox" required id="pl-c2"><span>${t({fr:"Je comprends que je développe mon propre portefeuille : Permanent Summer Voyages ne me fournit pas de clients.",en:"I understand I build my own book of business: Permanent Summer Voyages does not hand me leads."})}</span></label><label class="wz-check"><input type="checkbox" required id="pl-c3"><span>${t({fr:"J'ai une expérience dans l'hôtellerie, l'événementiel ou le voyage.",en:"I have experience in hospitality, events or travel."})}</span></label><div class="wz-foot"><button class="btn accent wz-ok" type="submit">OK</button><span class="wz-hint">${t({fr:"appuyez sur <b>Entrée</b> ↵",en:"press <b>Enter</b> ↵"})}</span><button type="button" class="wz-back" data-wzback>← ${t({fr:"Retour",en:"Back"})}</button></div></div><div class="wz-step" data-s="9" hidden><label class="wz-q" for="pl-msg">${t({fr:"Le vrai test : comment trouveriez-vous vos dix premiers clients ?",en:"The real test: how would you land your first ten clients?"})}</label><p class="wz-sub">${t({fr:"Décrivez votre approche : quels canaux, quel type d'entreprises vous viseriez et pourquoi, et ce qui rendrait votre prise de contact personnelle. Deux ou trois lignes suffisent. Les réponses génériques écrites par une IA ne seront pas retenues.",en:"Describe your approach: which channels, which type of company you'd go after and why, and what would make your outreach feel personal. Two or three lines is enough. Generic AI-written answers will not be considered."})}</p><textarea class="wz-in wz-ta" id="pl-msg" rows="4" required placeholder="${t({fr:"Tapez votre réponse…",en:"Type your answer here…"})}"></textarea><div class="wz-foot"><button class="btn accent wz-ok" type="submit">OK</button><span class="wz-hint">${t({fr:"<b>Maj ⇧ + Entrée ↵</b> pour un retour à la ligne",en:"<b>Shift ⇧ + Enter ↵</b> for a new line"})}</span><button type="button" class="wz-back" data-wzback>← ${t({fr:"Retour",en:"Back"})}</button></div></div><div class="wz-step" data-s="10" hidden><p class="wz-q">${t({fr:"Dernière question : 100 % à la commission. Pas de salaire fixe, pas de plafond. Partant ?",en:"Last one: commission only. No fixed salary, no ceiling. You in?"})}</p><div class="wz-yn"><label><input type="radio" name="pl-comm" value="yes" required><span>${t({fr:"Je suis partant",en:"I'm in"})}</span></label><label><input type="radio" name="pl-comm" value="no"><span>${t({fr:"Pas pour moi",en:"Not for me"})}</span></label></div><label class="wz-check small"><input type="checkbox" id="pl-ok" required><span>${t({fr:"J'accepte d'être recontacté au sujet de ma candidature.",en:"I agree to be contacted about my application."})}</span></label><div class="wz-foot"><button class="btn accent wz-ok" type="submit">${t({fr:"Envoyer ma candidature",en:"Send my application"})}</button><span class="wz-hint">${t({fr:"appuyez sur <b>Entrée</b> ↵",en:"press <b>Enter</b> ↵"})}</span><button type="button" class="wz-back" data-wzback>← ${t({fr:"Retour",en:"Back"})}</button></div></div></form>
    </div>
  </div></section>
  </div>`;
}
/* ---------- retreats ---------- */
const retreatCard = r => `<a class="card rcard" href="#retraite-${r.s}"><div class="ph">${img(r.img[0], t(r.n))}</div><div><h3>${t(r.n)}</h3><div class="meta">${t(r.c)}</div><div class="vibes">${t(r.vibe).map(v=>`<span>${esc(v)}</span>`).join("")}</div></div></a>`;
const retreatOptions = sel => `<option value="">${t({fr:"Ouvert aux idées",en:"Open to ideas"})}</option>` + RREGIONS.map(g => `<optgroup label="${esc(t(g))}">${RETREATS.filter(r=>r.r===g.k).map(r=>`<option value="${r.s}" ${r.s===sel?"selected":""}>${esc(t(r.n))}</option>`).join("")}</optgroup>`).join("");
function monthOptions(sel){
  const now = new Date(); let o = `<option value="">${t({fr:"Flexible",en:"Flexible"})}</option>`;
  for (let i = 1; i <= 15; i++){ const d = new Date(now.getFullYear(), now.getMonth()+i, 1); const v = d.toISOString().slice(0,7);
    const l = d.toLocaleDateString(lang==='fr'?'fr-FR':'en-GB',{month:'long',year:'numeric'}); o += `<option value="${v}" ${v===sel?"selected":""}>${l.charAt(0).toUpperCase()+l.slice(1)}</option>`; }
  return o;
}
function howSteps(){
  return `<ol class="steps">
      <li><b>${t({fr:"Un échange avec notre expert",en:"A call with our expert"})}</b><span>${t({fr:"Pour bien comprendre votre équipe : taille, villes de départ, dates, budget, objectifs. Nous n'envoyons aucune proposition sans cet appel.",en:"To properly understand your team: size, departure cities, dates, budget, goals. We never send proposals without this call."})}</span></li>
      <li><b>${t({fr:"Des propositions sur mesure",en:"Tailored proposals"})}</b><span>${t({fr:"Des options complètes : lieu, programme, activités, vols et budget par personne.",en:"Complete options: venue, programme, activities, flights and budget per person."})}</span></li>
      <li><b>${t({fr:"On sécurise l'essentiel",en:"We secure the essentials"})}</b><span>${t({fr:"Destination, lieu, repas, salle de réunion si besoin et vols. Vous réglez ici un premier paiement.",en:"Destination, venue, meals, meeting room if needed, and flights. This is when you make the first payment."})}</span></li>
      <li><b>${t({fr:"On finalise les détails",en:"We finalise the details"})}</b><span>${t({fr:"Activités, dîners spéciaux et transferts, dans un second temps.",en:"Activities, special dinners and transfers, in a second stage."})}</span></li>
      <li><b>${t({fr:"On reste joignables",en:"We stay on call"})}</b><span>${t({fr:"Un interlocuteur sur WhatsApp 7j/7, jusqu'au retour de tous.",en:"One contact on WhatsApp 7 days a week, until everyone is home."})}</span></li>
    </ol>`;
}
function retreatsPage(){
  const f = state.rfilter || "all";
  const groups = f === "all" ? RREGIONS : RREGIONS.filter(g => g.k === f);
  return `
  <section class="hero short"><div class="ph">${img("team_villa2","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${RETREATS.length} destinations</div>
    <h1 class="display" style="margin-top:12px">${t(U.retreatsLong)}</h1>
    <p class="sub">${t({fr:"Séminaires, offsites et voyages de récompense, dès 10 personnes et sans limite. Nous organisons tout, y compris les vols de chaque participant.",en:"Offsites, retreats and reward trips, from 10 people with no upper limit. We organise everything, including every participant's flights."})}</p>
    <div class="ctas"><a class="btn light" href="#brief">${t(U.plan)}</a><a class="btn light ghost" href="#appel">${t(U.book)}</a></div>
  </div></section>
  <section class="section tight"><div class="wrap">
    <div class="chips" role="group" aria-label="${t({fr:'Filtrer par région',en:'Filter by region'})}">
      <button class="chip" data-rfilter="all" aria-pressed="${f==='all'}">${t({fr:"Toutes",en:"All"})}</button>
      ${RREGIONS.map(g=>`<button class="chip" data-rfilter="${g.k}" aria-pressed="${f===g.k}">${t(g)}</button>`).join("")}
    </div>
  </div></section>
  ${groups.map(g=>`<section class="section tight" id="rregion-${g.k}" style="padding-top:0;scroll-margin-top:90px"><div class="wrap">
    <div class="head" style="margin-bottom:22px"><h2 class="h2">${t(g)}</h2><span class="note">${RETREATS.filter(r=>r.r===g.k).length} destinations</span></div>
    <div class="grid">${RETREATS.filter(r=>r.r===g.k).map(retreatCard).join("")}</div>
  </div></section>`).join("")}
  <section class="section surface"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Inclus",en:"Included"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Ce dont on s'occupe",en:"What we take care of"})}</h2></div></div>
    <div class="incl">
      <ul class="inc">
        <li>${t({fr:"Recherche et négociation du lieu",en:"Venue search and negotiation"})}</li>
        <li>${t({fr:"Vols de chaque participant, depuis sa ville",en:"Every participant's flights, from their own city"})}</li>
        <li>${t({fr:"Transferts aéroport et déplacements sur place",en:"Airport transfers and local transport"})}</li>
        <li>${t({fr:"Salles et matériel pour les ateliers",en:"Meeting rooms and workshop equipment"})}</li>
      </ul>
      <ul class="inc">
        <li>${t({fr:"Programme, activités et dîners",en:"Programme, activities and dinners"})}</li>
        <li>${t({fr:"Régimes alimentaires et besoins particuliers",en:"Dietary and accessibility needs"})}</li>
        <li>${t({fr:"Liste des participants tenue à jour",en:"An up-to-date participant list"})}</li>
        <li>${t({fr:"Un interlocuteur joignable 7j/7",en:"One contact reachable 7 days a week"})}</li>
      </ul>
    </div>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Comment ça marche",en:"How it works"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Quatre étapes, un seul interlocuteur",en:"Four steps, one contact"})}</h2></div></div>
    ${howSteps()}
  </div></section>
  <section class="section surface"><div class="wrap dgrid">
    <div class="faq">
      <h2 class="h2" style="margin-bottom:14px">${t({fr:"Questions fréquentes",en:"Frequently asked questions"})}</h2>
      ${[[{fr:"Pour combien de personnes ?",en:"For how many people?"},{fr:"Dès 10 personnes, sans limite. Au-delà de 60, nous combinons plusieurs lieux ou privatisons un hôtel.",en:"From 10 people, no upper limit. Above 60, we combine several venues or take over a whole hotel."}],
         [{fr:"Combien de temps à l'avance ?",en:"How far in advance?"},{fr:"Idéalement 3 à 6 mois, pour avoir le choix des lieux et de bons tarifs aériens. Nous savons aussi faire en quelques semaines.",en:"Ideally 3 to 6 months ahead, for the best venues and fares. We can also do it in a few weeks."}],
         [{fr:"Comment est fixé le prix ?",en:"How is the price set?"},{fr:"Chaque proposition détaille le budget par personne : lieu, vols, activités et nos honoraires d'organisation, fixés à l'avance. Pas de frais cachés.",en:"Each proposal details the budget per person: venue, flights, activities and our planning fee, agreed upfront. No hidden costs."}],
         [{fr:"Qui facture quoi ?",en:"Who invoices what?"},{fr:"Nous facturons tout. Vous ne payez que nous, en deux étapes, et nous payons le lieu, les vols et chaque prestataire. Vous gardez une vision claire de chaque dépense.",en:"We invoice everything. You pay only us, in two stages, and we pay the venue, the flights and every supplier. You keep a clear view of every cost."}],
         [{fr:"Quel budget prévoir ?",en:"What budget should we plan?"},{fr:"Tout dépend de la destination, de la période, de la taille du groupe et des activités souhaitées. Utilisez notre calculateur de budget pour une première estimation, puis réservez un appel avec notre expert : nous vous enverrons des propositions sur mesure.",en:"It all depends on the destination, the time of year, the group size and the activities you want. Use our budget calculator for a first estimate, then book a call with our expert and we'll send you tailor-made proposals."}],
         [{fr:"Nos équipes partent de villes différentes, c'est possible ?",en:"Our team flies from different cities, is that OK?"},{fr:"C'est notre spécialité. Chaque participant a son vol depuis sa ville, coordonné pour que tout le monde arrive le même jour.",en:"That's our speciality. Each participant flies from their own city, coordinated so everyone lands the same day."}],
         [{fr:"Et si quelque chose se passe mal sur place ?",en:"What if something goes wrong on site?"},{fr:"Vous avez un interlocuteur sur WhatsApp 7j/7. Vol annulé, météo, imprévu : on gère.",en:"You have one contact on WhatsApp 7 days a week. Cancelled flight, weather, surprises: we handle it."}]
        ].map(([q,a])=>`<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join("")}
    </div>
    <aside class="aside">
      <div class="ph" style="aspect-ratio:4/3;border-radius:2px;overflow:hidden">${img("act_workshop", t({fr:"Séance de travail en groupe lors d'un séminaire",en:"Group working session at a company retreat"}))}</div>
      <h3>${t({fr:"Un projet de séminaire ?",en:"Planning a retreat?"})}</h3>
      <p class="note">${t({fr:"Quelques questions rapides, un échange avec notre expert, puis des propositions complètes, vols compris.",en:"A few quick questions, a call with our expert, then complete proposals, flights included."})}</p>
      <a class="btn accent" href="#brief">${t(U.plan)}</a>
      <a class="btn ghost" href="#budget">${t(U.calc)}</a>
      <a class="btn ghost" href="#appel">${t(U.book)}</a>
    </aside>
  </div></section>`;
}
/* indicative flight time between two airports: great-circle distance at ~780 km/h + 45 min */
function flyTime(a, b){
  const R = 6371, rad = x => x*Math.PI/180, dLat = rad(b[0]-a[0]), dLon = rad(b[1]-a[1]);
  const h = Math.sin(dLat/2)**2 + Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dLon/2)**2;
  const km = 2*R*Math.asin(Math.sqrt(h));
  if (km < 120) return null;
  const mins = Math.round((km/780*60 + 45)/15)*15, hh = Math.floor(mins/60), mm = mins%60;
  return { km, txt: (lang==='fr' ? `≈ ${hh} h${mm?(" "+String(mm).padStart(2,"0")):""}` : `≈ ${hh}h${mm?(" "+mm+"m"):""}`), long: km > 5000 };
}
function hubsList(slug){
  const c = (window.RCOORD||{})[slug]; if (!c) return "";
  const road = c[2];
  return `<ul class="hubs">${(window.HUBS||[]).map(hb => { const f = flyTime(hb.c, c);
    return `<li><span>${t(hb.n)}</span><span>${f ? f.txt + (f.long ? t({fr:" · 1 escale possible",en:" · may be 1 stop"}) : "") : t({fr:"sur place",en:"local"})}</span></li>`; }).join("")}</ul>
    ${road ? `<p class="note" style="margin-top:8px">${t({fr:`Puis environ ${road} min de route depuis l'aéroport.`,en:`Then about ${road} min by road from the airport.`})}</p>` : ""}`;
}
function advisor(){
  return `<div class="advisor"><div class="ph adv-ic" aria-hidden="true">✈</div><div><b style="font-weight:400">${t({fr:"Votre équipe dédiée",en:"Your dedicated team"})}</b><p class="note">${t({fr:"Votre contact unique pour le lieu, les vols et le programme, avant, pendant et après le voyage.",en:"Your single point of contact for venue, flights and programme, before, during and after the trip."})}</p></div></div>`;
}
function retreatPage(sl){
  const r = byR(sl); if (!r) return notFound();
  const g = RREGIONS.find(x => x.k === r.r);
  const near = RETREATS.filter(x => x.r === r.r && x.s !== r.s).slice(0,4);
  const more = near.length < 4 ? RETREATS.filter(x => x.s !== r.s && !near.includes(x)).slice(0, 4 - near.length) : [];
  const usedImg = new Set([...r.img, ...near.concat(more).map(x => x.img[0])]);
  const acts = ACTLIB.filter(a => a.where.includes(r.s) && !usedImg.has(a.img)).slice(0,3);
  const name = t(r.n), vs = (window.VSTATS||{})[r.s], vOk = vs && vs.n >= 3;
  const faq = [
    ...(vOk ? [[{fr:`Combien de lieux proposez-vous à ${name} ?`,en:`How many venues do you have in ${name}?`}, {fr:`Notre réseau compte ${vs.n} hôtels, villas et lieux adaptés aux groupes à ${name}${vs.cap ? `, avec des salles de réunion jusqu'à ${vs.cap.toLocaleString("fr-FR")} personnes` : ""}. Nous en sélectionnons quelques-uns selon vos dates, votre budget et la taille de l'équipe.`,en:`Our network has ${vs.n} group-friendly hotels, villas and venues in ${name}${vs.cap ? `, with meeting rooms for up to ${vs.cap.toLocaleString("en-GB")} people` : ""}. We shortlist a few based on your dates, budget and team size.`}]] : []),
    [{fr:`Pourquoi choisir ${name} pour un séminaire ?`,en:`Why choose ${name} for a retreat?`}, r.t],
    [{fr:`Comment s'y rendre ?`,en:`How do we get there?`}, {fr:r.fly.fr+" Nous réservons les vols de chaque participant depuis sa ville et coordonnons les arrivées.",en:r.fly.en+" We book every participant's flights from their own city and coordinate arrivals."}],
    [{fr:"Quelle est la meilleure période ?",en:"When is the best time to go?"}, r.when],
    [{fr:"Où loger un groupe ?",en:"Where can a group stay?"}, {fr:r.stay.fr+". Au-delà de 60 personnes, nous combinons plusieurs lieux ou privatisons un hôtel.",en:r.stay.en+". Above 60 people, we combine venues or book out a whole hotel."}],
    [{fr:"Quelles activités pour l'équipe ?",en:"What team activities are there?"}, {fr:r.acts.fr.join(", ")+".",en:r.acts.en.join(", ")+"."}],
    [{fr:"Quel budget prévoir ?",en:"What budget should we plan?"}, {fr:"Tout dépend de la destination, de la période, de la taille du groupe et des activités souhaitées. Utilisez notre calculateur de budget pour une première estimation, puis réservez un appel avec notre expert : nous vous enverrons des propositions sur mesure.",en:"It all depends on the destination, the time of year, the group size and the activities you want. Use our budget calculator for a first estimate, then book a call with our expert and we'll send you tailor-made proposals."}]
  ];
  return `
  <section class="hero short"><div class="ph">${img(r.img[0], name, true)}</div><div class="wrap">
    <div class="crumbs"><a href="#retraites">${t(U.retreatsLong)}</a> / ${t(g)}</div>
    <h1 class="display">${t({fr:"Séminaire d'entreprise : ",en:"Company retreat: "})}${name}</h1>
    <p class="sub">${t(r.t)}</p>
  </div></section>
  <section class="section"><div class="wrap dgrid">
    <div style="display:flex;flex-direction:column;gap:44px;min-width:0">
      <div class="prose"><span class="eyebrow">${t({fr:`${name} pour votre équipe`,en:`Why ${name} for your team`})}</span><p>${t(r.d)}</p><div class="vibes">${t(r.vibe).map(v=>`<span>${esc(v)}</span>`).join("")}</div></div>
      ${vOk ? `<div class="stats" style="margin:0"><div><b>${vs.n}</b><span>${t({fr:`lieux pour les groupes à ${name}`,en:`group venues in ${name}`})}</span></div>${vs.cap ? `<div><b>${vs.cap.toLocaleString(lang==="fr"?"fr-FR":"en-GB")}</b><span>${t({fr:"personnes dans la plus grande salle",en:"people in the largest meeting room"})}</span></div>` : ""}<div><b>${t({fr:"Dès 10",en:"From 10"})}</b><span>${t({fr:"personnes, sans limite haute",en:"people, no upper limit"})}</span></div></div>` : ""}
      <div class="ph" style="aspect-ratio:16/9;border-radius:2px;overflow:hidden">${img(r.img[1], name)}</div>
      <div><h2 class="h2" style="margin-bottom:14px">${t({fr:"Activités pour l'équipe",en:"Team activities"})}</h2><ul class="inc">${t(r.acts).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
        ${acts.length ? `<div class="acts" style="margin-top:28px">${acts.map(actCard).join("")}</div>` : ""}
        <p style="margin-top:18px"><a class="link" href="#activites">${t({fr:"Toutes les activités de team building",en:"All team-building activities"})}</a></p></div>
      <div><h2 class="h2" style="margin-bottom:12px">${t({fr:"Exemple de programme",en:"Sample programme"})}</h2><p class="note" style="margin-bottom:18px">${t({fr:"Une base de 3 jours, adaptée à vos objectifs, à votre budget et à la taille du groupe.",en:"A 3-day starting point, adapted to your goals, budget and group size."})}</p>
        <ol class="itin">${t(r.prog).map(x=>`<li><span>${esc(x)}</span></li>`).join("")}</ol></div>
      <div><h2 class="h2" style="margin-bottom:6px">${t({fr:"Temps de vol depuis vos bureaux",en:"Flight times from your offices"})}</h2><p class="note" style="margin-bottom:12px">${t({fr:"Indicatif, vol direct quand il existe. Nous réservons les vols de chaque participant, quelle que soit sa ville.",en:"Indicative, direct flight where one exists. We book every participant's flights, whatever their city."})}</p>${hubsList(r.s)}</div>
      <div class="faq"><h2 class="h2" style="margin-bottom:14px">${t({fr:`Questions fréquentes : ${name}`,en:`FAQ: a retreat in ${name}`})}</h2>
        ${faq.map(([q,a])=>`<details><summary>${t(q)}</summary><p>${esc(t(a))}</p></details>`).join("")}</div>
    </div>
    <aside class="aside">
      <h3>${t({fr:"En bref",en:"At a glance"})}</h3>
      <div class="row"><span>${t({fr:"Taille du groupe",en:"Group size"})}</span><span>${t({fr:"Dès 10 personnes, sans limite",en:"From 10 people, no upper limit"})}</span></div>
      <div class="row"><span>${t({fr:"Où dormir",en:"Where to stay"})}</span><span>${t(r.stay)}</span></div>
      <div class="row"><span>${t({fr:"Y aller",en:"Getting there"})}</span><span>${t(r.fly)}</span></div>
      <div class="row"><span>${t(U.when)}</span><span>${t(r.when)}</span></div>
      <a href="#brief" class="btn accent" data-rpre="${r.s}">${t({fr:"Préparer mon séminaire : ",en:"Plan my retreat: "})}${name}</a>
      <a href="#appel" class="btn ghost">${t(U.book)}</a>
      ${advisor()}
      <p class="note">${t({fr:"Un échange avec notre expert, puis des propositions : lieux, programme, vols et budget par personne.",en:"A call with our expert, then tailored proposals: venues, programme, flights and budget per person."})}</p>
    </aside>
  </div></section>
  <section class="section surface"><div class="wrap">
    <div class="head"><h2 class="h2">${t({fr:"Autres idées de séminaire",en:"More retreat ideas"})}</h2><a class="link" href="#retraites">${t(U.allRetreats)}</a></div>
    <div class="grid">${near.concat(more).map(retreatCard).join("")}</div>
  </div></section>`;
}
function briefPage(){
  const p = state.prefill || {};
  const goals = [{fr:"Stratégie & ateliers",en:"Strategy & workshops"},{fr:"Cohésion d'équipe",en:"Team building"},{fr:"Récompense / célébration",en:"Reward / celebration"},{fr:"Intégration des nouveaux",en:"Onboarding new hires"},{fr:"Repos & bien-être",en:"Rest & wellness"}];
  const acts = [{fr:"Surf",en:"Surf"},{fr:"Cuisine",en:"Cooking"},{fr:"Bateau",en:"Boat"},{fr:"Randonnée",en:"Hiking"},{fr:"Vin",en:"Wine"},{fr:"Yoga",en:"Yoga"},{fr:"Culture",en:"Culture"},{fr:"Soirées",en:"Nightlife"}];
  const chips = (name, list) => `<div class="chipset">${list.map((x,i)=>`<label><input type="checkbox" name="${name}" value="${esc(t(x))}"> ${t(x)}</label>`).join("")}</div>`;
  return `
  <section class="section"><div class="wrap dgrid" style="align-items:start">
    <div style="display:flex;flex-direction:column;gap:24px;min-width:0">
      <span class="eyebrow">${t(U.plan)}</span>
      <h1 class="display" style="font-size:clamp(38px,5vw,64px)">${t({fr:"Parlez-nous de votre équipe",en:"Tell us about your team"})}</h1>
      <p class="lede">${t({fr:"Quelques questions rapides, puis un échange avec notre expert pour bien comprendre vos besoins. Ensuite, des propositions complètes, vols compris.",en:"A few quick questions, then a call with our expert to properly understand your needs. Then complete proposals, flights included."})}</p>
      <div id="bwrap"><form class="form stepper" data-form="brief" id="bf">
        <div class="sprog"><span class="scount">1 / 6</span><div class="sbar"><i></i></div></div>
        <div class="step"><h3 class="sq">${t({fr:"Que préparez-vous ?",en:"What are you planning?"})}</h3><div class="sfields">
          <label class="field full"><span>${t({fr:"Type d'événement",en:"Event type"})}</span><select id="b-type">${EVENTS.map(e=>`<option value="${e.k}" ${e.k===(p.ev||"seminaire")?"selected":""}>${esc(t(e.n))}</option>`).join("")}<option value="group" ${p.ev==="group"?"selected":""}>${t({fr:"Association, club ou équipe sportive",en:"Association, club or sports team"})}</option></select></label>
        </div></div>
        <div class="step" hidden><h3 class="sq">${t({fr:"Combien de personnes, et combien de temps ?",en:"How many people, and for how long?"})}</h3><div class="sfields">
          <label class="field"><span>${t({fr:"Nombre de participants",en:"Number of people"})}</span><input id="b-pax" type="number" min="10" value="${esc(p.pax || 20)}" required></label>
          <label class="field"><span>${t({fr:"Nombre de nuits",en:"Number of nights"})}</span><select id="b-nights">${["2","3","4","5","6+"].map(n=>`<option ${n===String(p.nights||"3")?"selected":""}>${n}</option>`).join("")}</select></label>
        </div></div>
        <div class="step" hidden><h3 class="sq">${t({fr:"Où et quand ?",en:"Where and when?"})}</h3><div class="sfields">
          <label class="field"><span>${t({fr:"Destination",en:"Destination"})}</span><select id="b-dest">${retreatOptions(p.rdest)}</select></label>
          <label class="field"><span>${t({fr:"Période souhaitée",en:"Preferred period"})}</span><select id="b-month">${monthOptions(p.month)}</select></label>
        </div></div>
        <div class="step" hidden><h3 class="sq">${t({fr:"D'où partent les participants ?",en:"Where will people fly from?"})}</h3><div class="sfields">
          <label class="field full"><span>${t({fr:"Villes de départ des participants",en:"Participants' departure cities"})}</span><input id="b-cities" placeholder="${t({fr:'Ex. : Lisbonne 12, Berlin 8, Londres 5',en:'E.g. Lisbon 12, Berlin 8, London 5'})}"></label>
          <label class="field"><span>${t({fr:"On s'occupe des vols ?",en:"Shall we book the flights?"})}</span><select id="b-flights"><option>${t({fr:"Oui, pour tout le monde",en:"Yes, for everyone"})}</option><option>${t({fr:"Pour une partie du groupe",en:"For part of the group"})}</option><option>${t({fr:"Non, pas besoin",en:"No, not needed"})}</option></select></label>
        </div></div>
        <div class="step" hidden><h3 class="sq">${t({fr:"Qu'est-ce qui compte le plus ?",en:"What matters most?"})}</h3><div class="sfields">
          <div class="field full"><span>${t({fr:"Objectifs",en:"Goals"})}</span>${chips("goal", goals)}</div>
          <div class="field full"><span>${t({fr:"Activités qui vous tentent",en:"Activities you like"})}</span>${chips("act", acts)}</div>
          <label class="field"><span>${t({fr:"Budget par personne (hors vols)",en:"Budget per person (excl. flights)"})}</span><select id="b-budget"><option>${t({fr:"À définir",en:"To be defined"})}</option><option>&lt; €800</option><option>€800 – €1,500</option><option>€1,500 – €2,500</option><option>&gt; €2,500</option></select></label>
        </div></div>
        <div class="step" hidden><h3 class="sq">${t({fr:"Avec qui parlons-nous ?",en:"Who should we talk to?"})}</h3><div class="sfields">
          <label class="field"><span>${t({fr:"Entreprise ou organisation",en:"Company or organisation"})}</span><input id="b-co" required autocomplete="organization"></label>
          <label class="field"><span>${t({fr:"Votre nom",en:"Your name"})}</span><input id="b-name" required autocomplete="name"></label>
          <label class="field"><span>Email</span><input id="b-mail" type="email" required autocomplete="email"></label>
          <label class="field"><span>${t({fr:"Téléphone / WhatsApp",en:"Phone / WhatsApp"})}</span><input id="b-tel" autocomplete="tel"></label>
          <label class="field full"><span>${t({fr:"Autre chose à savoir ?",en:"Anything else?"})}</span><textarea id="b-msg" placeholder="${t({fr:'Style de lieu, besoins en salles, régimes alimentaires, dates fixes…',en:'Venue style, meeting room needs, dietary needs, fixed dates…'})}">${p.offer ? esc(t({fr:"Offre : ",en:"Offer: "}) + p.offer) : ""}</textarea></label>
        </div></div>
        <div class="snav"><button type="button" class="btn ghost sback" hidden>${t({fr:"Retour",en:"Back"})}</button><button type="button" class="btn accent snext">${t({fr:"Continuer",en:"Continue"})}</button><button class="btn accent ssend" type="submit" hidden>${t({fr:"Envoyer et réserver mon appel",en:"Send & book my call"})}</button></div>
      </form></div>
    </div>
    <aside class="aside">
      <div class="ph" style="aspect-ratio:4/3;border-radius:2px;overflow:hidden">${img("act_cooking", t({fr:"Cours de cuisine en équipe",en:"Team cooking class"}))}</div>
      <h3>${t({fr:"Et ensuite ?",en:"What happens next?"})}</h3>
      <div class="row"><span>${t({fr:"Un appel",en:"A call"})}</span><span>${t({fr:"Un échange avec notre expert pour bien comprendre vos besoins. Indispensable avant toute proposition.",en:"A call with our expert to properly understand your needs. Required before any proposal."})}</span></div>
      <div class="row"><span>${t({fr:"Ensuite",en:"Next"})}</span><span>${t({fr:"Des propositions : lieux, programme, vols, budget par personne.",en:"Tailored proposals: venues, programme, flights, budget per person."})}</span></div>
      <div class="row"><span>${t({fr:"On réserve",en:"We book"})}</span><span>${t({fr:"Vous validez, nous réservons tout.",en:"You approve, we book everything."})}</span></div>
      <a class="btn ghost" href="#appel">${t(U.book)}</a>
      ${advisor()}
    </aside>
  </div></section>`;
}

function destinations(){
  const f = state.filter || "all";
  const list = f==="all" ? REGIONS : REGIONS.filter(r=>r.k===f);
  return `
  <section class="hero short"><div class="ph">${img("grp_beachsunset","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${DESTS.length} destinations</div>
    <h1 class="display" style="margin-top:12px">${t({fr:"Où partir",en:"Where to go"})}</h1>
    <p class="sub">${t({fr:"En couple, en famille ou entre amis : les destinations que nous organisons le plus souvent, vols compris. Et si la vôtre n'y est pas, nous réservons partout dans le monde.",en:"As a couple, a family or with friends: the destinations we organise most often, flights included. If yours isn't here, we book anywhere in the world."})}</p>
  </div></section>
  <section class="section tight"><div class="wrap">
    <div class="chips" role="group" aria-label="${t({fr:'Filtrer par région',en:'Filter by region'})}">
      <button class="chip" data-filter="all" aria-pressed="${f==='all'}">${t({fr:"Toutes",en:"All"})}</button>
      ${REGIONS.map(r=>`<button class="chip" data-filter="${r.k}" aria-pressed="${f===r.k}">${t(r)}</button>`).join("")}
    </div>
  </div></section>
  ${list.map(r=>`<section class="section tight" id="region-${r.k}" style="padding-top:0;scroll-margin-top:90px"><div class="wrap">
    <div class="head" style="margin-bottom:22px"><h2 class="h2">${t(r)}</h2><span class="note">${DESTS.filter(d=>d.r===r.k).length} destinations</span></div>
    <div class="grid">${DESTS.filter(d=>d.r===r.k).map(d=>card(d)).join("")}</div>
  </div></section>`).join("")}
  <div style="height:48px"></div>`;
}

function destPage(s){
  const d = byS(s); if (!d) return notFound();
  const region = REGIONS.find(r=>r.k===d.r);
  const near = DESTS.filter(x=>x.r===d.r && x.s!==d.s).slice(0,4);
  const more = near.length < 4 ? DESTS.filter(x=>x.s!==d.s && !near.includes(x) && x.th.some(k=>d.th.includes(k))).slice(0,4-near.length) : [];
  const second = d.img[1] || d.img[0], third = d.img[2] || "act_longtable";
  return `
  <section class="hero short"><div class="ph">${img(d.img[0], t(d.n), true)}</div><div class="wrap">
    <div class="crumbs"><a href="#destinations">${t(U.dest)}</a> / ${t(region)}</div>
    <h1 class="display">${t(d.n)}</h1>
    <p class="sub">${t(d.t)}</p>
  </div></section>
  <section class="section"><div class="wrap dgrid">
    <div style="display:flex;flex-direction:column;gap:48px;min-width:0">
      <div class="prose"><span class="eyebrow">${t(d.c)}</span><p>${t(d.d)}</p></div>
      ${d.img[2] ? `<div class="pair"><div class="ph">${img(second, t(d.n))}</div><div class="ph">${img(third, "")}</div></div>` : `<div class="ph" style="aspect-ratio:16/9;border-radius:2px;overflow:hidden">${img(second, t(d.n))}</div>`}
      <div><h2 class="h2" style="margin-bottom:12px">${t(U.itin)}</h2><p class="note" style="margin-bottom:18px">${t({fr:"Une base de travail, que nous adaptons à vos dates et à votre rythme.",en:"A starting point, adapted to your dates and pace."})}</p>
        <ol class="itin">${t(d.it).map(x=>`<li><span>${esc(x)}</span></li>`).join("")}</ol></div>
    </div>
    <aside class="aside">
      <h3>${t({fr:"Préparer ce voyage",en:"Plan this trip"})}</h3>
      <div class="row"><span>${t(U.when)}</span><span>${t(d.when)}</span></div>
      <div class="row"><span>${t(U.flight)}</span><span>${t(d.fl)}</span></div>
      <div class="row"><span>${t(U.ideal)}</span><span>${d.th.map(themeName).join(" · ")}</span></div>
      <a href="#devis" class="btn accent" data-pre="${d.s}">${t(U.quote)}</a>
      <a href="#appel" class="btn ghost">${t(U.book)}</a>
      <p class="note">${t(U.indic)}</p>
      ${advisor()}
    </aside>
  </div></section>
  <section class="section surface"><div class="wrap">
    <div class="head"><h2 class="h2">${near.length ? t(U.nearby) : t({fr:"Vous aimerez aussi",en:"You may also like"})}</h2><a class="link" href="#destinations">${t(U.seeAll)}</a></div>
    <div class="grid">${near.concat(more).map(x=>card(x)).join("")}</div>
  </div></section>`;
}

function inspiration(){
  return `
  <section class="hero short"><div class="ph">${img("travel_seniors","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${t(U.insp)}</div>
    <h1 class="display" style="margin-top:12px">${t(U.noIdea)}</h1>
    <p class="sub">${t({fr:"Partez d'une envie plutôt que d'un lieu. Nous faisons le reste.",en:"Start from a feeling rather than a place. We'll do the rest."})}</p>
  </div></section>
  <section class="section"><div class="wrap"><div class="themes">
    ${THEMES.map(x=>`<a class="theme" href="#theme-${x.k}">${img(x.img,t(x))}<div><h3>${t(x)}</h3><p>${t(x.d)}</p></div></a>`).join("")}
  </div></div></section>`;
}
function themePage(k){
  const th = THEMES.find(x=>x.k===k); if (!th) return notFound();
  const list = DESTS.filter(d=>d.th.includes(k));
  const others = THEMES.filter(x=>x.k!==k).slice(0,3);
  return `
  <section class="hero short"><div class="ph">${img(th.img,t(th),true)}</div><div class="wrap">
    <div class="crumbs"><a href="#inspiration">${t(U.insp)}</a></div>
    <h1 class="display">${t(th)}</h1><p class="sub">${t(th.d)}</p>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="head"><h2 class="h2">${list.length} ${t({fr:"idées de destinations",en:"destination ideas"})}</h2><a class="btn ghost" href="#appel">${t(U.book)}</a></div>
    <div class="grid">${list.map(d=>card(d)).join("")}</div>
  </div></section>
  <section class="section surface"><div class="wrap">
    <div class="head"><h2 class="h2">${t({fr:"Autres inspirations",en:"More inspiration"})}</h2><a class="link" href="#inspiration">${t({fr:"Toutes",en:"All"})}</a></div>
    <div class="themes">${others.map(x=>`<a class="theme" href="#theme-${x.k}">${img(x.img,t(x))}<div><h3>${t(x)}</h3></div></a>`).join("")}</div>
  </div></section>`;
}

function groups(){
  const types = [
    ["act_longtable",{fr:"Associations & clubs",en:"Associations & clubs"},{fr:"Voyages culturels, rencontres annuelles, clubs de service : tarifs de groupe et liste de participants tenue à jour.",en:"Cultural trips, annual gatherings, service clubs: group rates and an up-to-date participant list."}],
    ["sport_team",{fr:"Équipes sportives",en:"Sports teams"},{fr:"Tournois, stages et tournées : vols de groupe, hébergement, terrains et transport du matériel.",en:"Tournaments, training camps and tours: group flights, accommodation, pitches and kit transport."}],
    ["corporate",{fr:"CSE & comités d'entreprise",en:"Works councils & staff committees"},{fr:"Voyages de salariés clés en main, avec un budget maîtrisé et un seul interlocuteur.",en:"Turnkey staff trips, on a controlled budget with one contact."}],
    ["act_workshop2",{fr:"Écoles, universités & alumni",en:"Schools, universities & alumni"},{fr:"Voyages d'études, séminaires de promotion et retrouvailles d'anciens élèves.",en:"Study trips, class seminars and alumni reunions."}]
  ];
  return `
  <section class="hero short"><div class="ph">${img("act_rowing","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${t(U.biz)}</div>
    <h1 class="display" style="margin-top:12px">${t(U.grpB2B)}</h1>
    <p class="sub">${t({fr:"Des groupes de 10 à 300 personnes, partis de villes différentes, coordonnés par une seule équipe.",en:"Groups of 10 to 300 people, flying from different cities, coordinated by one team."})}</p>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="types">${types.map(([k,h,p])=>`<a class="card wide" href="#brief" data-ev="group"><div class="ph">${img(k, t(h))}</div><div><h3>${t(h)}</h3><p class="meta" style="margin-top:6px">${t(p)}</p></div></a>`).join("")}</div>
  </div></section>
  <section class="section surface"><div class="wrap">
    <div class="head"><h2 class="h2">${t(U.how)}</h2></div>
    <ol class="steps">
      <li><b>${t({fr:"Premier échange",en:"First conversation"})}</b><span>${t({fr:"Taille du groupe, dates, budget et contraintes.",en:"Group size, dates, budget and constraints."})}</span></li>
      <li><b>${t({fr:"Tarifs de groupe",en:"Group fares"})}</b><span>${t({fr:"Demande aux compagnies et aux hôtels, puis propositions détaillées.",en:"Requests to airlines and hotels, then detailed proposals."})}</span></li>
      <li><b>${t({fr:"Acomptes & noms",en:"Deposits & names"})}</b><span>${t({fr:"Acomptes échelonnés, liste de passagers mise à jour avec vous.",en:"Staged deposits, passenger list updated with you."})}</span></li>
      <li><b>${t({fr:"Départ accompagné",en:"Supported departure"})}</b><span>${t({fr:"Documents envoyés, assistance joignable pendant tout le voyage.",en:"Documents sent, support reachable for the whole trip."})}</span></li>
    </ol>
    <div style="margin-top:40px"><a class="btn accent" href="#appel">${t(U.book)}</a></div>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t(U.dest)}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Destinations faciles pour les groupes",en:"Easy destinations for groups"})}</h2></div><a class="link" href="#retraites">${t(U.allRetreats)}</a></div>
    <div class="grid">${["lisbonne","barcelone","cracovie","athenes"].map(byR).filter(Boolean).map(retreatCard).join("")}</div>
  </div></section>`;
}

function corporate(){
  return `
  <section class="hero short"><div class="ph">${img("plane","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${t(U.corp)}</div>
    <h1 class="display" style="margin-top:12px">${t({fr:"Vos déplacements, gérés en une journée",en:"Your company travel, sorted in a day"})}</h1>
    <p class="sub">${t({fr:"Pour les PME, startups et équipes internationales : billets, hôtels, factures et assistance, avec un interlocuteur qui connaît vos voyageurs.",en:"For SMEs, startups and international teams: tickets, hotels, invoices and assistance, with one contact who knows your travellers."})}</p>
  </div></section>
  <section class="section"><div class="wrap">
    <dl class="facts">
      <div><dt>${t({fr:"Réponse",en:"Response"})}</dt><dd>${t({fr:"Sous 2 heures ouvrées",en:"Within 2 working hours"})}</dd></div>
      <div><dt>${t({fr:"Facturation",en:"Invoicing"})}</dt><dd>${t({fr:"Une facture par voyage ou mensuelle",en:"Per trip or monthly"})}</dd></div>
      <div><dt>${t({fr:"Urgences",en:"Emergencies"})}</dt><dd>${t({fr:"Ligne WhatsApp 7j/7",en:"WhatsApp line 7 days a week"})}</dd></div>
    </dl>
  </div></section>
  <section class="section" style="padding-top:0"><div class="wrap pillars">
    <div class="pillar"><div class="big">${t({fr:"Tarifs",en:"Fares"})} <em>${t({fr:"négociés",en:"that work"})}</em></div><p>${t({fr:"Tarifs flexibles ou économiques selon le voyageur, classes affaires au bon moment, et suivi des avoirs non utilisés.",en:"Flexible or saver fares depending on the traveller, business class when it counts, and unused credits tracked."})}</p></div>
    <div class="pillar"><div class="big">${t({fr:"Profils",en:"Traveller"})} <em>${t({fr:"voyageurs",en:"profiles"})}</em></div><p>${t({fr:"Passeports, cartes de fidélité et préférences de sièges enregistrés une fois, pour ne plus jamais les redemander.",en:"Passports, loyalty cards and seat preferences stored once, so we never need to ask again."})}</p></div>
    <div class="pillar"><div class="big">${t({fr:"Devoir",en:"Duty"})} <em>${t({fr:"de protection",en:"of care"})}</em></div><p>${t({fr:"Nous savons où sont vos voyageurs et pouvons les réacheminer rapidement en cas de grève, météo ou crise.",en:"We know where your travellers are and can reroute them quickly in case of strikes, weather or crises."})}</p></div>
  </div></section>
  <section class="band"><div class="ph">${img("corporate", t({fr:"Voyageurs d'affaires à l'aéroport",en:"Business travellers at the airport"}))}</div><div class="wrap">
    <h2 class="display">${t({fr:"Un échange avec notre expert pour faire le point",en:"A call with our expert to review your travel"})}</h2>
    <p>${t({fr:"Nombre de voyages par an, destinations habituelles, process de validation : nous vous proposons une organisation simple.",en:"Trips per year, usual destinations, approval process: we'll propose a simple setup."})}</p>
    <div class="ctas"><a href="#appel" class="btn light">${t(U.book)}</a><a href="#devis" class="btn light ghost">${t(U.quote)}</a></div>
  </div></section>`;
}

function about(){
  const J = {fr:[
      "Depuis trente-cinq ans, j'organise des voyages pour des groupes internationaux, des entreprises partenaires et des voyageurs loisirs : billets d'avion, hôtels, groupes, voyages d'affaires, et surtout les imprévus.",
      "Après des décennies au sein de grandes agences, j'ai choisi l'indépendance pour revenir à l'essentiel : connaître chaque client, répondre moi-même au téléphone et suivre chaque dossier jusqu'au retour."],
    en:[
      "For thirty-five years I've organised travel for international corporations, B2B partners and leisure travellers: flights, hotels, groups, business trips and, above all, the unexpected.",
      "After decades inside large agencies, I chose independence to get back to what matters: knowing every client, answering the phone myself and following every booking until you're home."]};
  const K = {fr:[
      "J'ai fait mes armes dans l'hôtellerie internationale, dans certains des établissements les plus prestigieux de Hong Kong et de Suisse. J'ai ensuite travaillé avec des startups et des entreprises internationales. Aujourd'hui, je suis spécialiste des séminaires d'entreprise, voyageur et digital nomad : je sais ce qu'une équipe attend d'un lieu pour travailler, décrocher et se retrouver.",
      "Voyageur dans l'âme, je cherche toujours les adresses confidentielles : la table que personne ne connaît, la plage au bout du chemin, l'hôtel qui fait la différence. Ces pépites, je les partage avec nos clients.",
      "De l'hôtellerie, je garde un regard de l'intérieur sur ce qui fait un séjour réussi, et je l'apporte à chaque voyage que nous organisons."],
    en:[
      "I trained in international hospitality, in some of the most prestigious establishments in Hong Kong and Switzerland, then worked with startups and international companies. Today I'm a company retreat specialist, a traveller and a digital nomad: I know what a team needs from a place to work, switch off and reconnect.",
      "A traveller at heart, I'm always looking for the places that don't make the guidebooks: the table nobody knows, the beach at the end of the path, the hotel that makes the difference. I share those hidden gems with our clients.",
      "Hospitality taught me what makes a stay work from the inside, and I bring that eye to every trip we plan."]};
  const profile = (k, name, role, paras, extra="") => `<article class="profile noph">
      <div class="pbody"><h2 class="display" style="font-size:clamp(30px,3.2vw,40px)">${t(name)}</h2><span class="eyebrow">${t(role)}</span>
        <div class="prose" style="font-size:17px;gap:14px">${paras[lang].map(x=>`<p>${esc(x)}</p>`).join("")}${extra}</div></div>
    </article>`;
  return `
  <section class="section"><div class="wrap split" style="align-items:center">
    <div class="text">
      <span class="eyebrow">${t({fr:"Notre histoire",en:"Our story"})}</span>
      <h1 class="display" style="font-size:clamp(42px,5.6vw,76px)">${t({fr:"Deux experts, un seul interlocuteur",en:"Two experts, one point of contact"})}</h1>
      <p class="lede">${t({fr:"Trente-cinq ans d'agence de voyage d'un côté, l'hôtellerie internationale et les séminaires d'entreprise de l'autre, et la même envie : que chaque voyage se passe comme prévu, ou mieux.",en:"Thirty-five years in travel agencies on one side, international hospitality and company retreats on the other, and the same goal: that every trip goes to plan, or better."})}</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><a href="#appel" class="btn accent">${t(U.book)}</a><a href="${wa()}" target="_blank" rel="noopener" class="btn ghost">${t(U.whatsapp)}</a></div>
    </div>
    <div class="about-facts"><div><b>35</b><span>${t({fr:"ans en agence de voyage",en:"years in travel agencies"})}</span></div><div><b>2,500+</b><span>${t({fr:"lieux dans notre réseau",en:"venues in our network"})}</span></div><div><b>1</b><span>${t({fr:"seul interlocuteur, du lieu aux vols",en:"contact, from venue to flights"})}</span></div></div>
  </div></section>
  <section class="section surface"><div class="wrap team">
    ${profile("jennifer",{fr:"L'experte voyage",en:"The travel expert"},{fr:"Co-fondatrice · 35 ans d'agence",en:"Co-founder · 35 years in travel"},J,
      `<p class="it" style="font-size:21px;color:var(--ink)">${t({fr:"« Un voyage réussi, c'est souvent celui où l'on n'a pas eu à penser aux détails. »",en:"“A good trip is often one where you never had to think about the details.”"})}</p>`)}
    ${profile("christopher",{fr:"Le spécialiste des séminaires",en:"The retreat specialist"},{fr:"Co-fondateur · Hôtellerie internationale",en:"Co-founder · International hospitality"},K)}
  </div></section>
  <section class="section tight"><div class="wrap">
    <dl class="facts">
      <div><dt>${t({fr:"Expérience",en:"Experience"})}</dt><dd>${t({fr:"35 ans en agence, et l'hôtellerie internationale",en:"35 years in agencies, plus international hospitality"})}</dd></div>
      <div><dt>${t({fr:"Services",en:"Services"})}</dt><dd>${t({fr:"Séminaires, événements, groupes, vols",en:"Retreats, offsites, groups, flights"})}</dd></div>
      <div><dt>${t({fr:"Langues",en:"Languages"})}</dt><dd>Français · English</dd></div>
    </dl>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="head"><h2 class="h2">${t({fr:"Notre approche",en:"Our approach"})}</h2></div>
    <div class="pillars">
      <div class="pillar"><div class="big"><em>${t({fr:"Écouter",en:"Listen"})}</em></div><p>${t({fr:"Comprendre le voyage que vous voulez vraiment, pas seulement la destination.",en:"Understand the trip you really want, not just the destination."})}</p></div>
      <div class="pillar"><div class="big"><em>${t({fr:"Conseiller",en:"Advise"})}</em></div><p>${t({fr:"Vous dire honnêtement quand une option est mauvaise, même si elle est moins chère.",en:"Tell you honestly when an option is a bad one, even if it's cheaper."})}</p></div>
      <div class="pillar"><div class="big"><em>${t({fr:"Rester là",en:"Stay with you"})}</em></div><p>${t({fr:"Être joignable du premier devis jusqu'au retour à la maison.",en:"Be reachable from the first quote until you're back home."})}</p></div>
    </div>
  </div></section>`;
}

function book(){
  return `
  <section class="section"><div class="wrap dgrid" style="align-items:start">
    <div style="display:flex;flex-direction:column;gap:24px;min-width:0">
      <span class="eyebrow">${t(U.book)}</span>
      <h1 class="display" style="font-size:clamp(38px,5vw,64px)">${t({fr:"Choisissez un créneau, nous vous appelons.",en:"Pick a time, we'll call you."})}</h1>
      <div class="cal" id="cal">
        <div class="calendly-inline-widget" data-url="${esc(C.calendly)}?hide_gdpr_banner=1" id="calw" style="min-width:280px;height:700px"></div>
        <p class="note" style="margin-top:10px">${t({fr:"Le calendrier ne s'affiche pas ?",en:"Calendar not showing?"})} <a class="link" href="${esc(C.calendly)}" target="_blank" rel="noopener">${t({fr:"Ouvrir le calendrier",en:"Open the calendar"})}</a></p>
        <div class="calfb" id="calfb" hidden>
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap"><b style="font-weight:400;font-size:20px">${t({fr:"Échange avec un expert",en:"Call with our expert"})}</b><span class="note">${t({fr:"Affiché dans votre fuseau horaire",en:"Shown in your time zone"})}</span></div>
          ${miniCal()}
          <p class="note">${(STATIC ? t({fr:"Le calendrier ne s'est pas chargé. Ouvrez-le directement :",en:"The calendar didn't load. Open it directly:"}) : t({fr:"Aperçu : le calendrier Calendly s'affiche ici une fois le site en ligne.",en:"Preview: the Calendly calendar appears here once the site is live."}))}</p>
          <a class="btn accent" href="${esc(C.calendly)}" target="_blank" rel="noopener">${t({fr:"Ouvrir le calendrier",en:"Open the calendar"})}</a>
        </div>
      </div>
    </div>
    <aside class="aside">
      <h3>${t({fr:"Ce que nous verrons",en:"What we'll cover"})}</h3>
      <div class="row"><span>${t({fr:"Votre projet",en:"Your plans"})}</span><span>${t({fr:"Destination, dates, nombre de voyageurs, budget.",en:"Destination, dates, number of travellers, budget."})}</span></div>
      <div class="row"><span>${t({fr:"Nos conseils",en:"Our advice"})}</span><span>${t({fr:"Meilleures routes, saisons, hôtels adaptés.",en:"Best routings, seasons, suitable hotels."})}</span></div>
      <div class="row"><span>${t({fr:"La suite",en:"Next step"})}</span><span>${t({fr:"Un devis détaillé, sans engagement.",en:"A detailed quote, no commitment."})}</span></div>
      <p class="note">${t({fr:"Vous préférez écrire ?",en:"Prefer to write?"})}</p>
      <a class="btn ghost" href="${wa()}" target="_blank" rel="noopener">${t(U.whatsapp)}</a>
      <p class="note" style="user-select:all">${esc(C.phone)}<br>${esc(C.email)}</p>
    </aside>
  </div></section>`;
}
function miniCal(){
  const wk = lang==='fr' ? ["L","M","M","J","V","S","D"] : ["M","T","W","T","F","S","S"];
  const today = new Date(); const y = today.getFullYear(), m = today.getMonth();
  const first = (new Date(y,m,1).getDay()+6)%7, days = new Date(y,m+1,0).getDate();
  let cells = wk.map(w=>`<div class="wk">${w}</div>`).join("");
  for (let i=0;i<first;i++) cells += "<div></div>";
  for (let d=1; d<=days; d++){ const dow=(first+d-1)%7; const on = d>today.getDate() && dow<6; cells += `<div class="${on?'on':''}">${d}</div>`; }
  const mn = today.toLocaleDateString(lang==='fr'?'fr-FR':'en-GB',{month:'long',year:'numeric'});
  return `<div><div style="text-transform:capitalize;margin-bottom:10px">${mn}</div><div class="slots">${cells}</div></div>`;
}

function quoteForm(o={}){
  const pre = state.prefill || {};
  const g = !!o.group;
  return `<form class="form stepper" data-form="quote" id="qf">
        <div class="sprog"><span class="scount">1 / 5</span><div class="sbar"><i></i></div></div>
        <div class="step"><h3 class="sq">${t({fr:"Quel voyage préparez-vous ?",en:"What trip are you planning?"})}</h3><div class="sfields">
      <label class="field"><span>${t({fr:"Type de voyage",en:"Trip type"})}</span><select id="q-type">${[["couple",{fr:"En couple",en:"Couple"}],["family",{fr:"En famille",en:"Family"}],["friends",{fr:"Entre amis",en:"Friends"}],["cel",{fr:"Mariage / célébration",en:"Wedding / celebration"}],["solo",{fr:"En solo",en:"Solo"}],["pil",{fr:"Pèlerinage",en:"Pilgrimage"}]].map(([v,l])=>`<option value="${v}" ${(g&&v==='group')?'selected':''}>${t(l)}</option>`).join("")}</select></label>
      <label class="field"><span>${t({fr:"Villes de départ",en:"Departure cities"})}</span><input id="q-from" placeholder="${t({fr:'Ex. : Paris',en:'E.g. London'})}"></label>
        </div></div>
        <div class="step" hidden><h3 class="sq">${t({fr:"Où et quand ?",en:"Where and when?"})}</h3><div class="sfields">
      <label class="field full"><span>${t({fr:"Destination",en:"Destination"})}</span><select id="q-dest">${destOptions(pre.dest)}<option value="other">${t({fr:"Autre destination",en:"Other destination"})}</option></select></label>
      <label class="field"><span>${t({fr:"Départ",en:"Departure"})}</span><input id="q-out" type="date" value="${esc(pre.out||'')}"></label>
      <label class="field"><span>${t({fr:"Retour",en:"Return"})}</span><input id="q-back" type="date" value="${esc(pre.back||'')}"></label>
        </div></div>
        <div class="step" hidden><h3 class="sq">${t({fr:"Qui voyage ?",en:"Who is travelling?"})}</h3><div class="sfields">
      <label class="field"><span>${g?t({fr:"Nombre de participants",en:"Number of participants"}):t({fr:"Adultes",en:"Adults"})}</span><input id="q-ad" type="number" min="1" value="${esc(pre.pax|| (g?20:2))}"></label>
      <label class="field"><span>${g?t({fr:"Dont enfants / seniors",en:"Of which children / seniors"}):t({fr:"Enfants",en:"Children"})}</span><input id="q-ch" type="number" min="0" value="0"></label>
      <label class="field"><span>${t({fr:"Budget par personne",en:"Budget per person"})}</span><select id="q-bud"><option>${t({fr:"À définir",en:"To be defined"})}</option><option>&lt; €600</option><option>€600 – €1,200</option><option>€1,200 – €2,500</option><option>&gt; €2,500</option></select></label>
      <label class="field"><span>${t({fr:"Classe",en:"Cabin"})}</span><select id="q-cab"><option>Economy</option><option>Premium Economy</option><option>Business</option><option>First</option></select></label>
        </div></div>
        <div class="step" hidden><h3 class="sq">${t({fr:"De quoi avez-vous besoin ?",en:"What do you need?"})}</h3><div class="sfields">
      <div class="field full"><span>${t({fr:"Services souhaités",en:"Services needed"})}</span><div class="checks">${[{fr:"Vols",en:"Flights"},{fr:"Hôtel",en:"Hotel"},{fr:"Transferts",en:"Transfers"},{fr:"Excursions",en:"Excursions"},{fr:"Assurance voyage",en:"Travel insurance"},{fr:"Visa",en:"Visa"}].map((s,i)=>`<label><input type="checkbox" name="svc" value="${esc(t(s))}" ${i<2?'checked':''}> ${t(s)}</label>`).join("")}</div></div>
        </div></div>
        <div class="step" hidden><h3 class="sq">${t({fr:"Comment vous joindre ?",en:"How can we reach you?"})}</h3><div class="sfields">
      <label class="field"><span>${t({fr:"Nom",en:"Name"})}</span><input id="q-name" required autocomplete="name"></label>
      <label class="field"><span>WhatsApp / ${t({fr:"téléphone",en:"phone"})}</span><input id="q-tel" required autocomplete="tel" placeholder="+33 …"></label>
      <label class="field full"><span>Email</span><input id="q-mail" type="email" autocomplete="email"></label>
      <label class="field full"><span>${t({fr:"Votre projet",en:"Your plans"})}</span><textarea id="q-msg" placeholder="${t({fr:'Occasion, hôtels préférés, contraintes, flexibilité des dates…',en:'Occasion, preferred hotels, constraints, date flexibility…'})}">${pre.offer ? esc(t({fr:"Offre : ",en:"Offer: "}) + pre.offer) : ""}</textarea></label>
        </div></div>
        <div class="snav"><button type="button" class="btn ghost sback" hidden>${t({fr:"Retour",en:"Back"})}</button><button type="button" class="btn accent snext">${t({fr:"Continuer",en:"Continue"})}</button><button class="btn accent ssend" type="submit" hidden>${t({fr:"Envoyer et réserver mon appel",en:"Send & book my call"})}</button></div>
  </form>`;
}
function quotePage(){
  return `
  <section class="section"><div class="wrap dgrid" style="align-items:start">
    <div style="display:flex;flex-direction:column;gap:24px;min-width:0">
      <span class="eyebrow">${t(U.quote)}</span>
      <h1 class="display" style="font-size:clamp(38px,5vw,64px)">${t({fr:"Racontez-nous votre voyage",en:"Tell us about your trip"})}</h1>
      <p class="lede">${t({fr:"Plus vous nous donnez de détails, plus le premier devis sera juste. Rien n'est engageant.",en:"The more detail you give, the more accurate the first quote. Nothing is binding."})}</p>
      <div id="qwrap">${quoteForm({group: state.prefill && state.prefill.type==='group'})}</div>
    </div>
    <aside class="aside">
      <div class="ph" style="aspect-ratio:4/3;border-radius:2px;overflow:hidden">${img("map", t({fr:"Carte pour planifier un voyage de groupe",en:"Map for planning a group trip"}))}</div>
      <h3>${t({fr:"Pourquoi passer par nous",en:"Why book with us"})}</h3>
      <div class="row"><span>${t({fr:"Tarifs",en:"Fares"})}</span><span>${t({fr:"Accès direct aux tarifs des compagnies et aux tarifs de groupe.",en:"Direct access to airline and group fares."})}</span></div>
      <div class="row"><span>${t({fr:"Suivi",en:"Follow-up"})}</span><span>${t({fr:"Une seule personne pour tout votre voyage.",en:"One person for your whole trip."})}</span></div>
      <div class="row"><span>${t({fr:"Assistance",en:"Support"})}</span><span>${t({fr:"Joignable sur WhatsApp pendant le voyage.",en:"Reachable on WhatsApp during the trip."})}</span></div>
    </aside>
  </div></section>`;
}
const offerCard = o => `<a class="ocard" href="#offre-${o.id}"><div class="ph">${img(o.img, t(o.title))}<span class="otag">${t(o.tag)}</span></div>
  <div class="body"><span class="note">${t(o.valid)}</span><h3>${t(o.title)}</h3>
  <div class="price"><small>${t(U.from)}</small><b>${esc(o.price)}</b><span>${t(o.per)}</span></div>
  ${o.sample ? `<span class="sample" style="align-self:flex-start">${t(U.example)}</span>` : ""}</div></a>`;
function offersPage(){
  const list = window.OFFERS || [];
  return `
  <section class="hero short"><div class="ph">${img("venue_hotel","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${t(U.offers)}</div>
    <h1 class="display" style="margin-top:12px">${t({fr:"Offres & formules clés en main",en:"Offers & turnkey retreats"})}</h1>
    <p class="sub">${t({fr:"Nos séminaires les plus demandés, prêtes à adapter à votre équipe. Devis avec les vols de chaque participant.",en:"Our most requested retreats, ready to adapt to your team. Quote with every participant's flights."})}</p>
  </div></section>
  ${list.length ? `<section class="section"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t(U.offers)}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Offres du moment",en:"Current offers"})}</h2></div></div>
    <div class="offers-grid">${list.map(offerCard).join("")}</div>
  </div></section>` : ""}
  <section class="section ${list.length ? "surface" : ""}"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Formules clés en main",en:"Turnkey retreats"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Nos séminaires les plus demandés",en:"Our most requested retreats"})}</h2></div></div>
    <div class="grid">${PACKAGES.map(packageCard).join("")}</div>
  </div></section>
  <section class="section"><div class="wrap">${promiseBox()}</div></section>`;
}
function offerPage(id){
  const o = (window.OFFERS||[]).find(x=>x.id===id); if (!o) return notFound();
  const r = o.rdest ? byR(o.rdest) : null;
  const msg = (lang==='fr' ? "Bonjour, nous sommes intéressés par l'offre : " : "Hello, we're interested in the offer: ") + t(o.title) + " (" + o.price + ")";
  const others = (window.OFFERS||[]).filter(x=>x.id!==o.id).slice(0,3);
  return `
  <section class="hero short"><div class="ph">${img(o.img, t(o.title), true)}</div><div class="wrap">
    <div class="crumbs"><a href="#offres">${t(U.offers)}</a> / ${t(o.tag)}</div>
    <h1 class="display">${t(o.title)}</h1><p class="sub">${t(o.valid)}</p>
  </div></section>
  <section class="section"><div class="wrap dgrid">
    <div style="display:flex;flex-direction:column;gap:32px;min-width:0">
      ${o.sample ? `<span class="sample" style="align-self:flex-start;margin:0">${t(U.example)}</span>` : ""}
      <div><h2 class="h2" style="margin-bottom:14px">${t({fr:"Ce qui est inclus",en:"What's included"})}</h2><ul class="inc">${t(o.inc).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
      <p class="note">${t(o.cond)}</p>
      ${r ? `<div class="split" style="grid-template-columns:1fr 1fr;gap:24px;align-items:center"><a class="ph" href="#retraite-${r.s}" style="aspect-ratio:4/3;border-radius:2px;overflow:hidden">${img(r.img[0], t(r.n))}</a><div class="text" style="gap:12px"><span class="eyebrow">${t(U.dest)}</span><h3 style="font-size:24px">${t(r.n)}</h3><p class="note">${t(r.t)}</p><a class="link" href="#retraite-${r.s}">${t(U.discover)}</a></div></div>` : ""}
    </div>
    <aside class="aside">
      <div class="price" style="border:0;padding:0;margin:0"><small>${t(U.from)}</small><b>${esc(o.price)}</b></div>
      <span class="note" style="margin-top:-10px">${t(o.per)}</span>
      <div class="row"><span>${t({fr:"Validité",en:"Validity"})}</span><span>${t(o.valid)}</span></div>
      <a class="btn accent" href="#brief" data-offer="${o.id}" data-rpre="${o.rdest||""}">${t({fr:"Recevoir le devis avec vols",en:"Get the quote with flights"})}</a>
      <a class="btn ghost" href="${wa(msg)}" target="_blank" rel="noopener">WhatsApp</a>
      <a class="btn ghost" href="#appel">${t(U.book)}</a>
    </aside>
  </div></section>
  ${others.length ? `<section class="section surface"><div class="wrap"><div class="head"><h2 class="h2">${t({fr:"Autres offres",en:"Other offers"})}</h2><a class="link" href="#offres">${t({fr:"Toutes les offres",en:"All offers"})}</a></div><div class="offers-grid">${others.map(offerCard).join("")}</div></div></section>` : ""}`;
}
function reel(a, i, small){
  const d = byS(a.dest);
  return `<button class="reel" data-video="${i}" type="button" aria-label="${esc(t(a.trip))}">
    <div class="ph">${img(a.poster, t(a.trip))}<span class="play"></span><span class="cap"><small>${esc(a.handle)}</small><b>${t(a.trip)}</b></span></div>
    ${small ? "" : `<blockquote>« ${t(a.q)} »</blockquote><span class="note">${t(a.name)}${d ? ` · ${t(d.n)}` : ""}</span>`}
    ${a.sample && !small ? `<span class="sample" style="margin:0;align-self:flex-start">${t(U.example)}</span>` : ""}
  </button>`;
}
function travellers(){
  const list = window.AMBASSADORS || [];
  return `
  <section class="hero short"><div class="ph">${img("plane2","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${t(U.travellers)}</div>
    <h1 class="display" style="margin-top:12px">${t({fr:"Ils sont partis avec nous",en:"They travelled with us"})}</h1>
    <p class="sub">${t({fr:"Nos ambassadeurs racontent leur voyage en quelques secondes. Des vraies personnes, de vrais itinéraires.",en:"Our ambassadors share their trip in a few seconds. Real people, real itineraries."})}</p>
  </div></section>
  <section class="section"><div class="wrap"><div class="reels">${list.map((a,i)=>reel(a,i)).join("")}</div></div></section>
  <section class="section surface"><div class="wrap split">
    <div class="text"><span class="eyebrow">${t({fr:"Ambassadeurs",en:"Ambassadors"})}</span><h2 class="h2">${t({fr:"Vous créez du contenu voyage ?",en:"Do you create travel content?"})}</h2><p class="lede">${t({fr:"Nous travaillons avec des voyageurs, couples et familles qui aiment partager. Parlons d'une collaboration.",en:"We work with travellers, couples and families who love to share. Let's talk about working together."})}</p>
      <a class="btn" href="${wa(lang==='fr'?"Bonjour, je souhaite devenir ambassadeur Permanent Summer Voyages.":"Hello, I'd like to become a Permanent Summer Voyages ambassador.")}" target="_blank" rel="noopener">${t({fr:"Devenir ambassadeur",en:"Become an ambassador"})}</a></div>
    <div class="media ph">${img("santorini2", t({fr:"Santorin, Grèce",en:"Santorini, Greece"}))}</div>
  </div></section>`;
}
function videoModal(){
  if (state.video == null) return "";
  const a = (window.AMBASSADORS||[])[state.video]; if (!a) return "";
  return `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(t(a.trip))}" data-act="closevideo">
    <button class="close" data-act="closevideo" aria-label="${t({fr:'Fermer',en:'Close'})}">×</button>
    ${a.video ? `<video src="${esc(a.video)}" poster="${ROOT}img/${a.poster}.jpg" controls autoplay playsinline></video>`
      : `<div class="soon">${img(a.poster)}<span class="eyebrow" style="color:#fff">${esc(a.handle)}</span><b style="font-weight:400;font-size:22px">${t(a.trip)}</b><span>${t({fr:"Vidéo bientôt disponible",en:"Video coming soon"})}</span></div>`}
  </div>`;
}


/* ---------- blog (English only) ---------- */
const BLOGCAT = { guide:"Planning guides", dest:"Destinations", ideas:"Ideas & programmes", compare:"Comparisons", trends:"Trends & news" };
const fmtDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day:"numeric", month:"long", year:"numeric" });
function postCard(p){
  return `<a class="pcard" href="#post-${p.slug}"><div class="ph">${img(p.cover, p.coverAlt || p.title)}</div><div class="b"><span class="eyebrow">${BLOGCAT[p.cat] || "Blog"} · ${p.minutes} min read</span><h3>${esc(p.title)}</h3><p class="note">${esc(p.desc)}</p></div></a>`;
}
function blogIndex(){
  const B = (window.BLOG || []).slice().sort((a,b) => b.date.localeCompare(a.date));
  const f = state.bcat || "all"; const list = f === "all" ? B : B.filter(p => p.cat === f);
  const lead = list.find(p => p.pin) || list[0];
  return `<section class="section"><div class="wrap">
    <span class="eyebrow">Blog</span>
    <h1 class="display" style="font-size:clamp(38px,5vw,64px);margin:12px 0 14px;max-width:20ch">Company retreats, offsites and team travel</h1>
    <p class="lede" style="max-width:62ch">Planning guides, destination ideas, budgets and trends from the team that books your venue, your programme and every participant's flight.</p>
    <div class="chips" style="margin:28px 0 34px">${[["all","All"],...Object.entries(BLOGCAT)].map(([k,l])=>`<button type="button" class="chip" data-bcat="${k}" aria-pressed="${f===k}">${l}</button>`).join("")}</div>
    ${lead ? `<a class="plead" href="#post-${lead.slug}"><div class="ph">${img(lead.cover, lead.coverAlt || lead.title)}</div><div class="b"><span class="eyebrow">${BLOGCAT[lead.cat]} · ${lead.minutes} min read</span><h2 class="h2">${esc(lead.title)}</h2><p class="lede">${esc(lead.desc)}</p><span class="link">Read the article →</span></div></a>` : ""}
    <div class="pgrid">${list.filter(p => p !== lead).map(postCard).join("")}</div>
  </div></section>
  <section class="section surface"><div class="wrap">${promiseBox()}</div></section>`;
}
function postPage(slug){
  const p = (window.BLOGPOST && window.BLOGPOST.slug === slug) ? window.BLOGPOST : null;
  const meta = (window.BLOG || []).find(x => x.slug === slug);
  if (!p || !meta) return `<section class="section"><div class="wrap"><h1 class="h2">Article not found</h1><p><a class="link" href="#blog">Back to the blog</a></p></div></section>`;
  const body = p.html.replace(/<img src="IMG:([\w-]+)" alt="([^"]*)"[^>]*>/g, (m, k, a) => `<span class="ph pfig">${img(k, a)}</span>`);
  const related = (window.BLOG || []).filter(x => x.slug !== slug && (p.related || []).includes(x.slug)).concat((window.BLOG || []).filter(x => x.slug !== slug && x.cat === meta.cat)).filter((x,i,a) => a.findIndex(y => y.slug === x.slug) === i).slice(0, 3);
  return `<article class="section post"><div class="wrap">
    <nav class="crumbs note"><a href="#blog">Blog</a> · <span>${BLOGCAT[meta.cat]}</span></nav>
    <h1 class="display">${esc(meta.title)}</h1>
    <p class="lede pdesc">${esc(meta.desc)}</p>
    <div class="pmeta note">By the Permanent Summer Voyages team · ${fmtDate(meta.date)} · ${meta.minutes} min read</div>
    <div class="ph pcover">${img(meta.cover, meta.coverAlt || meta.title, true)}</div>
    <div class="pbody"><div class="prose">${body}</div>
      <aside class="pside"><div class="pbox"><span class="eyebrow">Planning a retreat?</span><b>A call with our expert, then tailored proposals, flights included.</b><a class="btn accent" href="#appel">${t(U.book)}</a><a class="btn ghost" href="#budget">${t(U.calc)}</a></div></aside>
    </div>
    <div class="pcta"><div><span class="eyebrow">Next step</span><h2 class="h2" style="margin-top:8px">Let's plan your team's next retreat</h2><p class="note">Venue, programme, activities and every participant's flight, handled by one team. It starts with a call with our expert.</p></div><div class="ctas"><a class="btn accent" href="#appel">${t(U.book)}</a><a class="btn ghost" href="#brief">Tell us about your project</a></div></div>
    ${related.length ? `<div class="head" style="margin-top:70px"><h2 class="h2">Keep reading</h2><a class="link" href="#blog">All articles</a></div><div class="pgrid">${related.map(postCard).join("")}</div>` : ""}
  </div></article>`;
}
/* ---------- events ---------- */
function eventsHub(){
  return `
  <section class="hero short"><div class="ph">${img("team_park","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${t(U.events)}</div>
    <h1 class="display" style="margin-top:12px">${t({fr:"Séminaires, team building, incentives et voyages de groupe",en:"Offsites, team building, incentives and group trips"})}</h1>
    <p class="sub">${t({fr:"Un format pour chaque objectif, de 6 à 500 personnes. Toujours avec les vols de chaque participant.",en:"A format for every goal, from 6 to 500 people. Always with every participant's flights."})}</p>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="types">${EVENTS.map(e=>`<a class="card wide" href="#event-${e.k}"><div class="ph">${img(e.img, t(e.n))}</div><div><span class="eyebrow">${t(e.size)} · ${t(e.len)}</span><h3 style="margin-top:6px">${t(e.n)}</h3><p class="meta" style="margin-top:6px">${t(e.t)}</p></div></a>`).join("")}
      <a class="card wide" href="#groupes"><div class="ph">${img("sport_team", t(U.grpB2B))}</div><div><span class="eyebrow">${t({fr:"Dès 10 personnes",en:"From 10 people"})}</span><h3 style="margin-top:6px">${t(U.grpB2B)}</h3><p class="meta" style="margin-top:6px">${t({fr:"Associations, clubs, équipes sportives, CSE, écoles.",en:"Associations, clubs, sports teams, works councils, schools."})}</p></div></a>
    </div>
    <div style="margin-top:48px">${promiseBox()}</div>
  </div></section>`;
}
function eventPage(k){
  const e = byE(k); if (!e) return notFound();
  const dests = e.dests.map(byR).filter(Boolean);
  return `
  <section class="hero short"><div class="ph">${img(e.img, t(e.n), true)}</div><div class="wrap">
    <div class="crumbs"><a href="#evenements">${t(U.events)}</a></div>
    <h1 class="display">${t(e.n)}</h1>
    <p class="sub">${t(e.t)}</p>
  </div></section>
  <section class="section"><div class="wrap dgrid">
    <div style="display:flex;flex-direction:column;gap:44px;min-width:0">
      <div class="prose"><span class="eyebrow">${t({fr:"Le format",en:"The format"})}</span><p>${t(e.d)}</p></div>
      <dl class="facts"><div><dt>${t({fr:"Taille du groupe",en:"Group size"})}</dt><dd>${t(e.size)}</dd></div><div><dt>${t({fr:"Durée",en:"Length"})}</dt><dd>${t(e.len)}</dd></div><div><dt>${t({fr:"S'y prendre",en:"Book ahead"})}</dt><dd>${t(e.lead)}</dd></div></dl>
      <div><h2 class="h2" style="margin-bottom:14px">${t({fr:"Pour qui ?",en:"Who is it for?"})}</h2><ul class="inc">${t(e.who).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
      <div><h2 class="h2" style="margin-bottom:12px">${t({fr:"Exemple de programme",en:"Sample agenda"})}</h2><ol class="itin">${t(e.agenda).map(x=>`<li><span>${esc(x)}</span></li>`).join("")}</ol></div>
      <div class="faq"><h2 class="h2" style="margin-bottom:14px">${t({fr:"Questions fréquentes",en:"Frequently asked questions"})}</h2>${e.faq.map(([q,a])=>`<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join("")}</div>
    </div>
    <aside class="aside">
      <h3>${t({fr:"Votre projet",en:"Your project"})}</h3>
      <p class="note">${t({fr:"Quelques questions rapides, un échange avec notre expert, puis des propositions complètes, vols compris.",en:"A few quick questions, a call with our expert, then complete proposals, flights included."})}</p>
      <a href="#brief" class="btn accent" data-ev="${e.k}">${t(U.getProposal)}</a>
      <a href="#budget" class="btn ghost">${t(U.calc)}</a>
      <a href="#appel" class="btn ghost">${t(U.book)}</a>
      ${advisor()}
    </aside>
  </div></section>
  <section class="section surface"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Destinations recommandées",en:"Recommended destinations"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Où l'organiser",en:"Where to hold it"})}</h2></div><a class="link" href="#retraites">${t(U.allRetreats)}</a></div>
    <div class="grid">${dests.map(retreatCard).join("")}</div>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="head"><div><span class="eyebrow">${t({fr:"Ce qui nous différencie",en:"What makes us different"})}</span><h2 class="h2" style="margin-top:10px">${t({fr:"Nous réservons aussi les vols",en:"We book the flights too"})}</h2></div></div>
    ${compareTable()}
  </div></section>`;
}

/* ---------- budget calculator (engine and pricing in data.js: PRICING, PSVCALC) ---------- */
const CL = {
  stay:{fr:"Hébergement (petit-déjeuner inclus)",en:"Accommodation (breakfast included)"}, meals:{fr:"Repas et dîners",en:"Meals and dinners"},
  meeting:{fr:"Salles et matériel",en:"Meeting rooms and equipment"}, activities:{fr:"Activités",en:"Activities"},
  transfers:{fr:"Transferts aéroport",en:"Airport transfers"}, local:{fr:"Transport sur place",en:"Local transport"}, flights:{fr:"Vols aller-retour",en:"Return flights"}
};
const eur = n => (lang==='fr' ? Math.round(n).toLocaleString('fr-FR') + " €" : "€" + Math.round(n).toLocaleString('en-GB'));
function calcInput(){
  const c = state.calc, r = c.dest && c.dest[0] !== "@" ? byR(c.dest) : null;
  const region = r ? r.r : (c.dest === "@world" ? null : "eu_avg");
  const month = c.dateIn ? (new Date(c.dateIn).getMonth()+1) : (Number(c.month) || null);
  let nights = c.nights;
  if (c.dateIn && c.dateOut){ const d = Math.round((new Date(c.dateOut) - new Date(c.dateIn)) / 864e5); if (d > 0) nights = d; }
  const zone = city => { const o = PRICING.origins.find(x => x[0] === city); return o ? o[1] : "other"; };
  return { pax:c.pax, nights, level:c.level, region, month, exactDates: !!(c.dateIn && c.dateOut), destKnown: !!r,
    rooming:c.rooming, board:c.board, selectedDinners:c.selDinners, specialDinners:c.specials, meeting:c.meeting, meetingDays:c.meetDays,
    act:c.act, transfer:c.transfer, localTransport:c.local, flights:c.flights,
    origins: c.flights ? c.origins.filter(o => o.city && Number(o.pax) > 0).map(o => ({ city:o.city, zone:zone(o.city), pax:Number(o.pax) })) : [] };
}
function calcOut(){
  const L = lang === 'fr', i = calcInput(), r = PSVCALC.compute(i), c = state.calc;
  if (r.errors.includes("pax") || r.errors.includes("nights")) return `<p class="note">${t({fr:"Indiquez au moins 1 participant et 1 nuit.",en:"Enter at least 1 person and 1 night."})}</p>`;
  const req = r.onRequest, reqTxt = [];
  if (!r.priced) reqTxt.push(t({fr:"cette destination (hébergement, repas, salles, activités, transferts)",en:"this destination (accommodation, meals, meeting rooms, activities, transfers)"}));
  if (req.includes("activities") && r.priced) reqTxt.push(t({fr:"le programme d'activités sur mesure",en:"the bespoke activity programme"}));
  if (req.includes("flights")) reqTxt.push(t({fr:"les vols",en:"the flights"}));
  if (req.includes("flights_fix")) reqTxt.push(t({fr:"les vols (vérifiez le nombre de voyageurs)",en:"the flights (check the number of travellers)"}));
  if (req.includes("flights_some")) reqTxt.push(t({fr:"les vols depuis les villes hors Europe",en:"flights from cities outside Europe"}));
  const flightErr = r.errors.includes("origins_total");
  const conf = { broad:{fr:"Estimation large : informations limitées",en:"Broad estimate: limited information"}, detailed:{fr:"Estimation détaillée : destination, dates et villes de départ renseignées",en:"More detailed estimate: destination, dates and departure cities supplied"} }[r.confidence];
  const head = r.lines.length ? `<span class="eyebrow">${t({fr:"Budget total estimé pour le groupe",en:"Total estimated group budget"})}</span>
    <div class="big">${eur(r.totalShown[0])} – ${eur(r.totalShown[1])}</div>
    <div class="pp"><span>${t({fr:"Par personne",en:"Per person"})}</span><b>${eur(r.perPerson[0])} – ${eur(r.perPerson[1])}</b></div>
    <div class="note">${r.pax} ${t({fr:"personnes",en:"people"})}, ${r.nights} ${t({fr:"nuits",en:"nights"})} · ${t({fr:"organisation et coordination comprises",en:"planning and coordination included"})}</div>
    <div class="lines">${r.lines.map(l=>`<div><span>${t(CL[l.key])}</span><span>${eur(l.shown[0])} – ${eur(l.shown[1])}</span></div>`).join("")}</div>`
    : `<span class="eyebrow">${t({fr:"Estimation sur mesure",en:"Tailored estimate"})}</span><div class="big" style="font-size:clamp(26px,3vw,36px)">${t({fr:"Sur demande",en:"On request"})}</div>`;
  return `${head}
    ${flightErr ? `<p class="warn">${t({fr:"Le total des voyageurs par ville de départ doit être égal au nombre de participants",en:"The travellers per departure city must add up to the number of people"})} (${c.origins.reduce((s,o)=>s+(Number(o.pax)||0),0)} / ${r.pax}).</p>` : ""}
    ${reqTxt.length ? `<p class="note"><b style="font-weight:500;color:var(--ink)">${t({fr:"Sur demande, non inclus dans le total",en:"On request, not included in the total"})} :</b> ${reqTxt.join(", ")}. ${t({fr:"Nous les chiffrons dans votre proposition.",en:"We price them in your proposal."})}</p>` : ""}
    <p class="conf">${t(conf)}</p>
    <details class="assume"><summary>${t({fr:"Hypothèses de calcul",en:"How we calculated this"})}</summary><ul>
      <li>${t({fr:"Prix de référence moyens par personne, ajustés selon la région et le niveau du lieu. Mis à jour le",en:"Average reference prices per person, adjusted for the region and venue level. Updated"})} ${esc(PRICING.updated)}.</li>
      <li>${t({fr:"Chambres",en:"Rooms"})} : ${t({shared:{fr:"partagées (double ou twin)",en:"shared (double or twin)"},single:{fr:"individuelles",en:"single occupancy"},mixed:{fr:"moitié individuelles, moitié partagées",en:"half single, half shared"},unknown:{fr:"partagées par défaut (à préciser)",en:"shared by default (to be confirmed)"}}[c.rooming])}.</li>
      ${c.flights ? `<li>${r.assumptions.includes("origins_unknown") ? t({fr:"Villes de départ inconnues : fourchette de vols intra-Europe aller-retour, bagage cabine.",en:"Departure cities unknown: return flights within Europe, cabin baggage."}) : t({fr:"Vols aller-retour depuis chaque ville indiquée, classe économique, bagage cabine. Les tarifs réels dépendent des dates et des disponibilités.",en:"Return flights from each city entered, economy, cabin baggage. Actual fares depend on dates and availability."})}</li>` : ""}
      <li>${t({fr:"Nos honoraires d'organisation sont compris dans chaque montant.",en:"Our planning fee is included in every figure."})}</li>
      <li>${t({fr:"Taxes de séjour et pourboires non inclus.",en:"Tourist taxes and gratuities not included."})}</li>
    </ul></details>
    <p class="note">${t({fr:"Ceci est une estimation indicative, pas un devis confirmé. Les prix finaux dépendent des disponibilités des prestataires, des dates, des tarifs aériens et du programme final.",en:"This is an indicative planning estimate, not a confirmed quotation. Final prices depend on supplier availability, travel dates, flight fares and the final programme."})}</p>
    <button type="button" class="btn accent" data-scroll="calc-lead" data-track="calc_proposal">${t({fr:"Transformer cette estimation en proposition",en:"Turn this estimate into your proposal"})}</button>`;
}
function calcSummary(){
  const c = state.calc, i = calcInput(), r = PSVCALC.compute(i), L = lang === 'fr', d = c.dest && c.dest[0] !== "@" ? byR(c.dest) : null;
  const dest = d ? t(d.n) : (c.dest === "@world" ? (L?"Ouvert aux idées, hors Europe":"Open to ideas, outside Europe") : (L?"Ouvert aux idées, en Europe":"Open to ideas, in Europe"));
  return [
    `${L?"Type":"Type"} : ${t((CEVENTS.find(e=>e[0]===c.ev)||CEVENTS[0])[1])}`,
    `${L?"Participants":"People"} : ${i.pax} · ${L?"Nuits":"Nights"} : ${i.nights}`,
    `${L?"Destination":"Destination"} : ${dest}`,
    `${L?"Dates":"Dates"} : ${c.dateIn && c.dateOut ? c.dateIn+" → "+c.dateOut : (i.month ? MONTHS[lang][i.month-1] : (L?"Flexibles":"Flexible"))}`,
    `${L?"Niveau":"Level"} : ${["Simple","Comfort","Premium"][i.level]} · ${L?"Chambres":"Rooms"} : ${c.rooming} · ${L?"Repas":"Meals"} : ${c.board}`,
    `${L?"Salles":"Meeting"} : ${c.meeting} × ${c.meetDays} · ${L?"Activités":"Activities"} : ${c.act} · ${L?"Transferts":"Transfers"} : ${c.transfer}`,
    `${L?"Vols":"Flights"} : ${c.flights ? (i.origins.length ? i.origins.map(o=>o.city+" ("+o.pax+")").join(", ") : (L?"villes inconnues":"cities unknown")) : (L?"non":"no")}`,
    r.lines.length ? `${L?"Estimation":"Estimate"} : ${eur(r.totalShown[0])} – ${eur(r.totalShown[1])} (${eur(r.perPerson[0])} – ${eur(r.perPerson[1])} ${L?"par personne":"per person"})` : `${L?"Estimation":"Estimate"} : ${L?"sur demande":"on request"}`
  ].join("\n");
}
const CEVENTS = [["retreat",{fr:"Séminaire résidentiel",en:"Company retreat"}],["offsite",{fr:"Séminaire",en:"Company offsite"}],["teambuilding",{fr:"Team building",en:"Team-building retreat"}],["leadership",{fr:"Séminaire de direction",en:"Leadership retreat"}],["kickoff",{fr:"Kick-off commercial",en:"Sales kickoff"}],["incentive",{fr:"Voyage incentive",en:"Incentive trip"}],["clients",{fr:"Événement clients et partenaires",en:"Client and partner event"}],["other",{fr:"Autre",en:"Other"}]];
const MONTHS = { fr:["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"], en:["January","February","March","April","May","June","July","August","September","October","November","December"] };
function originRows(){
  const c = state.calc;
  return c.origins.map((o,k)=>`<div class="orow"><select data-orig="${k}" data-f="city" aria-label="${t({fr:"Ville de départ",en:"Departure city"})}"><option value="">${t({fr:"Ville de départ",en:"Departure city"})}</option>${PRICING.origins.map(([n])=>`<option ${o.city===n?"selected":""}>${n}</option>`).join("")}<option value="Other" ${o.city==="Other"?"selected":""}>${t({fr:"Autre (hors liste)",en:"Other (not listed)"})}</option></select><input type="number" min="1" max="2000" value="${esc(o.pax||"")}" data-orig="${k}" data-f="pax" aria-label="${t({fr:"Voyageurs",en:"Travellers"})}" placeholder="${t({fr:"Pers.",en:"People"})}"><button type="button" class="x" data-orig-del="${k}" aria-label="${t({fr:"Retirer",en:"Remove"})}">×</button></div>`).join("");
}
function budgetPage(){
  const c = state.calc, L = lang === 'fr';
  const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v,l])=>`<button type="button" data-calc="${key}" data-v="${v}" aria-pressed="${String(c[key])===String(v)}">${t(l)}</button>`).join("")}</div>`;
  const sel = (key, opts, label) => `<select data-calc="${key}" aria-label="${esc(t(label))}">${opts.map(([v,l])=>`<option value="${v}" ${String(c[key])===String(v)?"selected":""}>${t(l)}</option>`).join("")}</select>`;
  const regionOpts = `<option value="" ${!c.dest?"selected":""}>${t({fr:"Ouvert aux idées, en Europe",en:"Open to ideas, in Europe"})}</option><option value="@world" ${c.dest==="@world"?"selected":""}>${t({fr:"Ouvert aux idées, hors Europe",en:"Open to ideas, outside Europe"})}</option>` + RREGIONS.map(g=>`<optgroup label="${esc(t(g))}">${RETREATS.filter(r=>r.r===g.k).map(r=>`<option value="${r.s}" ${r.s===c.dest?"selected":""}>${esc(t(r.n))}</option>`).join("")}</optgroup>`).join("");
  return `
  <section class="section"><div class="wrap">
    <span class="eyebrow">${t(U.calc)}</span>
    <h1 class="display" style="font-size:clamp(38px,5vw,64px);margin:12px 0 14px">${t({fr:"Combien coûte un séminaire d'entreprise, vols compris ?",en:"How much does a company retreat cost, flights included?"})}</h1>
    <p class="lede" style="margin-bottom:40px">${t({fr:"Une première estimation en 30 secondes, puis plus de détails si vous le souhaitez : villes de départ, chambres, repas, salles. Nos prix de référence couvrent l'Europe ; les autres destinations sont chiffrées sur demande.",en:"A first estimate in 30 seconds, then more detail if you want it: departure cities, rooms, meals, meeting rooms. Our reference prices cover Europe; other destinations are priced on request."})}</p>
    <div class="calc">
      <div class="form" style="grid-template-columns:1fr" data-track="calc_start">
        <div class="field"><span>${t({fr:"Participants",en:"People"})} · <b class="rv" id="cv-pax">${c.pax}</b></span><input type="range" min="10" max="300" step="1" value="${c.pax}" data-calc="pax" aria-label="${t({fr:'Participants',en:'People'})}"></div>
        <label class="field"><span>${t({fr:"Destination",en:"Destination"})}</span><select data-calc="dest">${regionOpts}</select></label>
        <div class="two">
          <label class="field"><span>${t({fr:"Mois",en:"Month"})}</span>${sel("month",[["",{fr:"Flexible",en:"Flexible"}],...MONTHS.en.map((m,k)=>[k+1,{fr:MONTHS.fr[k],en:m}])],{fr:"Mois",en:"Month"})}</label>
          <div class="field"><span>${t({fr:"Nuits",en:"Nights"})}</span>${seg("nights",[[1,{fr:"1",en:"1"}],[2,{fr:"2",en:"2"}],[3,{fr:"3",en:"3"}],[4,{fr:"4",en:"4"}],[5,{fr:"5",en:"5"}],[6,{fr:"6",en:"6"}]])}</div>
        </div>
        <div class="field"><span>${t({fr:"Niveau d'hébergement",en:"Accommodation level"})}</span>${seg("level",[[0,{fr:"Simple & convivial",en:"Simple & friendly"}],[1,{fr:"Confort / boutique",en:"Comfort / boutique"}],[2,{fr:"Premium / luxe",en:"Premium / luxury"}]])}</div>
        <div class="field"><span>${t({fr:"Vols compris ?",en:"Flights needed?"})}</span>${seg("flights",[[1,{fr:"Oui",en:"Yes"}],[0,{fr:"Non",en:"No"}]])}</div>
        <div class="field"><span>${t({fr:"Activités",en:"Activities"})}</span>${seg("act",[["light",{fr:"Légères",en:"Light"}],["daily",{fr:"Une par jour",en:"One a day"}],["full",{fr:"Programme complet",en:"Full programme"}],["bespoke",{fr:"Sur mesure",en:"Bespoke"}]])}</div>
        <details class="more" ${c.open?"open":""} data-calc-more><summary>${t({fr:"Affiner l'estimation",en:"Refine the estimate"})} <small>${t({fr:"villes de départ, chambres, repas, salles, transferts",en:"departure cities, rooms, meals, meeting rooms, transfers"})}</small></summary>
          <label class="field"><span>${t({fr:"Type d'événement",en:"Type of event"})}</span>${sel("ev",CEVENTS,{fr:"Type d'événement",en:"Type of event"})}</label>
          <div class="two">
            <label class="field"><span>${t({fr:"Arrivée",en:"Arrival"})}</span><input type="date" data-calc="dateIn" value="${esc(c.dateIn)}"></label>
            <label class="field"><span>${t({fr:"Départ",en:"Departure"})}</span><input type="date" data-calc="dateOut" value="${esc(c.dateOut)}"></label>
          </div>
          ${c.flights ? `<div class="field"><span>${t({fr:"Villes de départ et nombre de voyageurs",en:"Departure cities and travellers"})}</span><div id="origins">${originRows()}</div><button type="button" class="btn ghost sm" data-orig-add style="align-self:flex-start">+ ${t({fr:"Ajouter une ville",en:"Add a city"})}</button><small class="note">${t({fr:"Laissez vide si vous ne savez pas encore.",en:"Leave empty if you don't know yet."})}</small></div>` : ""}
          <label class="field"><span>${t({fr:"Chambres",en:"Rooms"})}</span>${sel("rooming",[["unknown",{fr:"Je ne sais pas encore",en:"Not sure yet"}],["shared",{fr:"Partagées (double ou twin)",en:"Shared (double or twin)"}],["single",{fr:"Individuelles",en:"Single occupancy"}],["mixed",{fr:"Mixte",en:"Mixed"}]],{fr:"Chambres",en:"Rooms"})}</label>
          <div class="two">
            <label class="field"><span>${t({fr:"Repas",en:"Meals"})}</span>${sel("board",[["bb",{fr:"Petit-déjeuner seulement",en:"Breakfast only"}],["half",{fr:"Demi-pension",en:"Half board"}],["full",{fr:"Pension complète",en:"Full board"}],["selected",{fr:"Quelques dîners de groupe",en:"Selected group dinners"}]],{fr:"Repas",en:"Meals"})}</label>
            <label class="field"><span>${t({fr:"Dîners spéciaux (bienvenue, privé)",en:"Special dinners (welcome, private)"})}</span>${sel("specials",[[0,{fr:"Aucun",en:"None"}],[1,{fr:"1",en:"1"}],[2,{fr:"2",en:"2"}],[3,{fr:"3",en:"3"}]],{fr:"Dîners spéciaux",en:"Special dinners"})}</label>
          </div>
          ${c.board==="selected" ? `<label class="field"><span>${t({fr:"Nombre de dîners de groupe",en:"Number of group dinners"})}</span>${sel("selDinners",[[1,{fr:"1",en:"1"}],[2,{fr:"2",en:"2"}],[3,{fr:"3",en:"3"}],[4,{fr:"4",en:"4"}]],{fr:"Dîners",en:"Dinners"})}</label>` : ""}
          <div class="two">
            <label class="field"><span>${t({fr:"Salles de réunion",en:"Meeting rooms"})}</span>${sel("meeting",[["none",{fr:"Pas de salle",en:"No meeting room"}],["main",{fr:"Une salle principale",en:"One main room"}],["av",{fr:"Salle avec matériel audiovisuel",en:"Main room with AV"}],["breakout",{fr:"Plénière + salles de sous-commission",en:"Plenary + breakout rooms"}],["fullday",{fr:"Ateliers à la journée",en:"Full-day workshop facilities"}]],{fr:"Salles",en:"Meeting rooms"})}</label>
            <label class="field"><span>${t({fr:"Jours de réunion",en:"Meeting days"})}</span>${sel("meetDays",[[1,{fr:"1",en:"1"}],[2,{fr:"2",en:"2"}],[3,{fr:"3",en:"3"}],[4,{fr:"4",en:"4"}],[5,{fr:"5",en:"5"}]],{fr:"Jours de réunion",en:"Meeting days"})}</label>
          </div>
          <div class="two">
            <label class="field"><span>${t({fr:"Transferts aéroport",en:"Airport transfers"})}</span>${sel("transfer",[["shared",{fr:"Partagés",en:"Shared"}],["private",{fr:"Privés",en:"Private"}]],{fr:"Transferts",en:"Transfers"})}</label>
            <label class="field"><span>${t({fr:"Transport sur place",en:"Local transport"})}</span>${sel("local",[[0,{fr:"Non",en:"No"}],[1,{fr:"Oui, chaque jour",en:"Yes, every day"}]],{fr:"Transport sur place",en:"Local transport"})}</label>
          </div>
        </details>
      </div>
      <div class="out" id="calcout" aria-live="polite">${calcOut()}</div>
    </div>
  </div></section>
  <section class="section surface" id="calc-lead"><div class="wrap split">
    <div class="text"><span class="eyebrow">${t({fr:"Étape suivante",en:"Next step"})}</span><h2 class="h2">${t({fr:"Transformez cette estimation en proposition",en:"Turn this estimate into your retreat proposal"})}</h2>
      <p class="lede">${t({fr:"Nous recevons votre estimation avec vos choix, puis nous en parlons avec vous avant de vous envoyer des propositions sur mesure. Sans engagement.",en:"We receive your estimate with your choices, then talk it through with you before sending tailored proposals. No commitment."})}</p></div>
    <form class="form stepper-free" data-form="calclead">
      <label class="field"><span>${t({fr:"Nom",en:"Name"})}</span><input id="cl-name" required autocomplete="name"></label>
      <label class="field"><span>${t({fr:"Entreprise",en:"Company"})}</span><input id="cl-co" required autocomplete="organization"></label>
      <label class="field"><span>${t({fr:"Email professionnel",en:"Work email"})}</span><input id="cl-mail" type="email" required autocomplete="email"></label>
      <label class="field"><span>${t({fr:"Téléphone (facultatif)",en:"Phone (optional)"})}</span><input id="cl-tel" type="tel" autocomplete="tel"></label>
      <label class="field full"><span>${t({fr:"Commentaires (facultatif)",en:"Comments (optional)"})}</span><textarea id="cl-msg" rows="3"></textarea></label>
      <label class="consent full"><input type="checkbox" required id="cl-ok"> <span>${t({fr:"J'accepte que Permanent Summer Voyages utilise ces informations pour me recontacter au sujet de ce projet.",en:"I agree that Permanent Summer Voyages may use this information to contact me about this project."})}</span></label>
      <button class="btn accent full" type="submit">${t({fr:"Recevoir ma proposition",en:"Get my proposal"})}</button>
    </form>
  </div></section>`;
}

/* ---------- team-building library ---------- */
const energy = e => `<span class="energy" aria-label="${t({fr:"Énergie",en:"Energy"})} ${e}/3">${"●".repeat(e)}${"○".repeat(3-e)}</span>`;
const actCard = a => `<article class="act"><div class="ph">${img(a.img, t(a.n))}</div>
  <span class="eyebrow">${t(ACTCATS.find(c=>c.k===a.cat)||{})}</span><h3>${t(a.n)}</h3><p>${t(a.d)}</p>
  <div class="m"><span>${a.size} ${t({fr:"pers.",en:"people"})}</span><span>${t(a.dur)}</span>${energy(a.e)}</div>
  <div class="w note">${a.where.map(byR).filter(Boolean).map(r=>`<a href="#retraite-${r.s}">${t(r.n)}</a>`).join(" · ")}</div></article>`;
function activitiesPage(){
  const f = state.acat || "all", list = f === "all" ? ACTLIB : ACTLIB.filter(a => a.cat === f);
  return `
  <section class="hero short"><div class="ph">${img("team_ridge2","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${ACTLIB.length} ${t({fr:"activités",en:"activities"})}</div>
    <h1 class="display" style="margin-top:12px">${t(U.lib)}</h1>
    <p class="sub">${t({fr:"Classées par énergie, durée et taille de groupe, avec les destinations où nous les organisons.",en:"Sorted by energy, duration and group size, with the destinations where we run them."})}</p>
  </div></section>
  <section class="section tight"><div class="wrap">
    <div class="chips" role="group" aria-label="${t({fr:'Filtrer',en:'Filter'})}">
      <button class="chip" data-acat="all" aria-pressed="${f==='all'}">${t({fr:"Toutes",en:"All"})}</button>
      ${ACTCATS.map(c=>`<button class="chip" data-acat="${c.k}" aria-pressed="${f===c.k}">${t(c)}</button>`).join("")}
    </div>
    <p class="note" style="margin-top:14px">${energy(1)} ${t({fr:"calme",en:"calm"})} · ${energy(3)} ${t({fr:"intense",en:"intense"})}</p>
  </div></section>
  <section class="section" style="padding-top:0"><div class="wrap"><div class="acts">${list.map(actCard).join("")}</div></div></section>
  <section class="section surface"><div class="wrap">${promiseBox()}</div></section>`;
}

/* ---------- offsite planning guide (SEO content + newsletter) ---------- */
function guidePage(){
  const steps = [
    [{fr:"J-6 mois",en:"6 months out"},{fr:"Objectifs & budget",en:"Goals & budget"},{fr:["Définir l'objectif principal : stratégie, cohésion, récompense ou intégration","Estimer le nombre de participants et leurs villes de départ","Fixer un budget par personne, vols compris","Choisir deux ou trois périodes possibles en évitant les vacances scolaires et les pics d'activité"],en:["Set the main goal: strategy, bonding, reward or onboarding","Estimate headcount and departure cities","Set a budget per person, flights included","Pick two or three possible windows, avoiding school holidays and busy seasons"]}],
    [{fr:"J-5 à J-4 mois",en:"5–4 months out"},{fr:"Destination & lieu",en:"Destination & venue"},{fr:["Présélectionner trois destinations selon le temps de vol depuis là où vit l'équipe","Vérifier le lieu : chambres, salle plénière, salles de sous-commission, wifi, accessibilité","Lire les conditions d'annulation et le calendrier des acomptes","Poser une option avant de signer"],en:["Shortlist three destinations by flight time from where the team lives","Check the venue: rooms, plenary, breakout rooms, wifi, accessibility","Read the cancellation terms and deposit schedule","Place an option before signing"]}],
    [{fr:"J-4 à J-3 mois",en:"4–3 months out"},{fr:"Vols",en:"Flights"},{fr:["Collecter ville de départ, nom exact du passeport et préférences de chaque participant","Réserver tôt des tarifs de groupe ou flexibles","Caler une fenêtre d'arrivée commune pour démarrer ensemble","Prévoir les cas particuliers : arrivée tardive, extension personnelle, accompagnants"],en:["Collect each person's departure city, exact passport name and preferences","Book group or flexible fares early","Agree a common arrival window so everyone starts together","Plan for special cases: late arrivals, personal extensions, plus-ones"]}],
    [{fr:"J-3 à J-2 mois",en:"3–2 months out"},{fr:"Programme",en:"Programme"},{fr:["Équilibrer travail, activités et temps libre","Choisir des activités accessibles à tous, avec un plan B en cas de météo","Recueillir les régimes alimentaires et besoins particuliers","Réserver un facilitateur si besoin"],en:["Balance work, activities and free time","Choose activities everyone can do, with a weather plan B","Collect dietary and accessibility needs","Book a facilitator if needed"]}],
    [{fr:"J-6 semaines",en:"6 weeks out"},{fr:"Communication",en:"Communication"},{fr:["Envoyer un livret participant : programme, vols, tenue, contacts","Valider la rooming list","Vérifier assurances et documents de voyage","Créer un groupe WhatsApp pour le voyage"],en:["Send a participant pack: agenda, flights, what to wear, contacts","Confirm the rooming list","Check insurance and travel documents","Set up a WhatsApp group for the trip"]}],
    [{fr:"J-2 semaines",en:"2 weeks out"},{fr:"Derniers réglages",en:"Final checks"},{fr:["Confirmer le nombre final au lieu et aux prestataires","Organiser les transferts par vague d'arrivée","Tester la technique de la salle","Imprimer le programme"],en:["Confirm final numbers with the venue and suppliers","Arrange transfers by arrival wave","Test the meeting-room AV","Print the agenda"]}],
    [{fr:"Pendant",en:"During"},{fr:"Sur place",en:"On site"},{fr:["Un seul interlocuteur joignable à toute heure","Un point rapide chaque matin avec le lieu","Gérer en direct les vols annulés ou modifiés"],en:["One contact reachable at any hour","A quick check-in with the venue every morning","Handle cancelled or changed flights in real time"]}],
    [{fr:"Après",en:"After"},{fr:"Bilan",en:"Wrap-up"},{fr:["Envoyer un questionnaire de satisfaction","Partager photos et décisions","Rapprocher les factures","Noter ce qu'il faut garder pour l'an prochain"],en:["Send a feedback survey","Share photos and decisions","Reconcile invoices","Note what to keep for next year"]}]
  ];
  return `
  <section class="hero short"><div class="ph">${img("team_garden","",true)}</div><div class="wrap">
    <div class="eyebrow" style="color:#fff">${t({fr:"Guide gratuit",en:"Free guide"})}</div>
    <h1 class="display" style="margin-top:12px">${t({fr:"Organiser un séminaire d'entreprise : la checklist complète",en:"How to plan a company offsite: the complete checklist"})}</h1>
    <p class="sub">${t({fr:"Tout ce que nous vérifions pour chaque séminaire, de J-6 mois au retour, vols compris.",en:"Everything we check for every retreat, from six months out to back home, flights included."})}</p>
  </div></section>
  <section class="section"><div class="wrap dgrid">
    <div style="min-width:0"><ol class="check">${steps.map(([w,h,l])=>`<li><b>${t(w)}</b><div><h2 class="h2" style="font-size:24px">${t(h)}</h2><ul>${t(l).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></li>`).join("")}</ol></div>
    <aside class="aside">
      <h3>${t({fr:"On s'en occupe",en:"We'll handle it"})}</h3>
      <p class="note">${t({fr:"Chaque étape de cette liste fait partie de notre travail, y compris les vols de chaque participant.",en:"Every step on this list is part of our job, including every participant's flights."})}</p>
      <a class="btn accent" href="#brief">${t(U.plan)}</a>
      <a class="btn ghost" href="#budget">${t(U.calc)}</a>
      <div class="row" style="border:0;padding:0"><span>${t({fr:"La lettre mensuelle",en:"Monthly newsletter"})}</span></div>
      <form class="news" data-form="news" style="margin:0"><label for="nl2" style="position:absolute;left:-9999px">Email</label><input id="nl2" type="email" required placeholder="${t({fr:'Votre e-mail',en:'Your email'})}"><button class="btn">${t({fr:"S'inscrire",en:"Sign up"})}</button></form>
    </aside>
  </div></section>`;
}

function legal(){
  const H = x => `<h2 class="h2" style="font-size:24px;margin:36px 0 10px">${t(x)}</h2>`;
  return `<section class="section"><div class="wrap" style="max-width:820px">
    <span class="eyebrow">${t({fr:"Mentions légales",en:"Legal notice"})}</span>
    <h1 class="display" style="font-size:clamp(36px,4.6vw,56px);margin:12px 0 28px">${t({fr:"Mentions légales, confidentialité et conditions",en:"Legal notice, privacy and terms"})}</h1>
    <div class="prose" style="font-size:16px">
      ${H({fr:"Éditeur du site",en:"Site publisher"})}
      <p><b style="font-weight:400">Permanent Summer Lda</b><br>${t({fr:"Société de droit portugais",en:"Portuguese company"})} · NIF / NIPC 516416804<br>Casas da Alcaria, Lote 81, 8950-413 Altura, Portugal<br>${esc(C.email)} · ${esc(C.phone)}</p>
      <p>${t({fr:"Hébergement : GitHub Pages (GitHub, Inc.), avec Cloudflare pour le domaine.",en:"Hosting: GitHub Pages (GitHub, Inc.), with Cloudflare for the domain."})}</p>
      ${H({fr:"Notre rôle",en:"Our role"})}
      <p>${t({fr:"Permanent Summer Lda conçoit et coordonne les séminaires, événements et voyages. Le client règle l'ensemble du voyage à Permanent Summer Lda, qui paie les lieux, hébergements, activités et autres prestataires. Les billets d'avion sont émis par notre partenaire agence agréé.",en:"Permanent Summer Lda designs and coordinates retreats, offsites and trips. The client pays Permanent Summer Lda for the whole trip, and Permanent Summer Lda pays the venues, accommodation, activities and other suppliers. Flight tickets are issued by our licensed travel agency partner."})}</p>
      ${H({fr:"Conditions",en:"Terms"})}
      <p>${t({fr:"Nos propositions et devis sont gratuits et sans engagement. Une réservation n'est confirmée qu'après accord écrit du client et, le cas échéant, versement de l'acompte demandé par le prestataire. Les conditions de modification et d'annulation sont celles de chaque prestataire et des tarifs aériens choisis ; elles figurent dans la proposition. Nos honoraires d'organisation sont fixés à l'avance et facturés par Permanent Summer Lda.",en:"Our proposals and quotes are free and non-binding. A booking is confirmed only after the client's written agreement and, where applicable, payment of the deposit requested by the supplier. Change and cancellation terms are those of each supplier and of the chosen air fares; they are set out in the proposal. Our planning fees are agreed upfront and invoiced by Permanent Summer Lda."})}</p>
      ${H({fr:"Données personnelles",en:"Personal data"})}
      <p>${t({fr:"Les informations envoyées via ce site (formulaires, WhatsApp, email) servent uniquement à répondre à votre demande et à organiser votre voyage. Elles sont transmises aux prestataires concernés (compagnies aériennes, hôtels, lieux) seulement lorsque c'est nécessaire à la réservation, et ne sont jamais vendues. Ce site n'utilise pas de cookies publicitaires ; la prise de rendez-vous est assurée par Calendly. Vous pouvez demander l'accès, la rectification ou la suppression de vos données à",en:"Information sent through this site (forms, WhatsApp, email) is used only to answer your request and organise your trip. It is shared with the relevant suppliers (airlines, hotels, venues) only when needed for a booking, and is never sold. This site uses no advertising cookies; appointment booking is provided by Calendly. You can request access to, correction or deletion of your data at"})} ${esc(C.email)}.</p>
      ${H({fr:"Réclamations",en:"Complaints"})}
      <p>${t({fr:"Pour toute réclamation, écrivez-nous à",en:"For any complaint, write to us at"})} ${esc(C.email)}. ${t({fr:"Vous pouvez aussi utiliser le",en:"You can also use the"})} <a class="link" href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener">Livro de Reclamações</a> ${t({fr:"(livre de réclamations électronique portugais).",en:"(Portuguese electronic complaints book)."})}</p>
    </div></div></section>`;
}
function notFound(){ return `<section class="section"><div class="wrap"><h1 class="display h2">${t({fr:"Page introuvable",en:"Page not found"})}</h1><p style="margin-top:16px"><a class="link" href="#home">${t({fr:"Retour à l'accueil",en:"Back to home"})}</a></p></div></section>`; }

/* ---------- router ---------- */
function route(){
  const h = STATIC ? window.SITE.page : ((location.hash || "#home").slice(1).split("/")[0] || "home");
  let html, overlay = true;
  if (h === "home" || h === "") { html = home(); overlay = false; }
  else if (h === "voyages") html = voyagesHome();
  else if (h === "comment") { html = howPage(); overlay = false; }
  else if (h === "partenaires") html = partnersPage();
  else if (h === "planners") { html = plannersPage(); overlay = false; }
  else if (h === "retraites") html = retreatsPage();
  else if (h.startsWith("retraite-")) html = retreatPage(h.slice(9));
  else if (h === "brief") { html = briefPage(); overlay = false; }
  else if (h === "evenements") html = eventsHub();
  else if (h.startsWith("event-")) html = eventPage(h.slice(6));
  else if (h === "budget") { html = budgetPage(); overlay = false; }
  else if (h === "activites") html = activitiesPage();
  else if (h === "guide") html = guidePage();
  else if (h === "blog") { html = blogIndex(); overlay = false; }
  else if (h.startsWith("post-")) { html = postPage(h.slice(5)); overlay = false; }
  else if (h === "destinations") html = destinations();
  else if (h.startsWith("dest-")) html = destPage(h.slice(5));
  else if (h === "inspiration") html = inspiration();
  else if (h.startsWith("theme-")) html = themePage(h.slice(6));
  else if (h === "offres") html = offersPage();
  else if (h.startsWith("offre-")) html = offerPage(h.slice(6));
  else if (h === "voyageurs") html = travellers();
  else if (h === "groupes") html = groups();
  else if (h === "entreprises") html = corporate();
  else if (h === "a-propos") { html = about(); overlay = false; }
  else if (h === "appel") { html = book(); overlay = false; }
  else if (h === "devis") { html = quotePage(); overlay = false; }
  else if (h === "mentions") { html = legal(); overlay = false; }
  else { html = notFound(); overlay = false; }
  return { html, overlay, key:h };
}
let lastKey = null;
function initReveal(){
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const els = document.querySelectorAll("main .section .head, main .section .split > *, main .section .wrap > h2, main .section .wrap > .lede, main .steps > li, main .sizes > *, main .evtiles > *, main .grid > *, main .faq details, main .finalcta > *, main .cv-cities li, main .cv-venue, main .sx-head, main .kpis > *, main .bigsteps > li, main .acts > *, main .pl-steps > li, main .pl-perks > *, main .pl-ex > *, main .pl-rows > *, main .pl-card, main .plp-offer, main .plp-trust > div, main .plp-rlist > div");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((el, i) => {
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.classList.add("rv"); el.style.setProperty("--d", Math.min(sib, 6) * 70 + "ms");
    if (el.parentElement && el.parentElement.classList.contains("split")) el.classList.add(sib % 2 ? "rv-r" : "rv-l");
    io.observe(el);
  });
}
let heroTimer = null;
function initHeroSlides(){
  clearInterval(heroTimer);
  const slots = [...document.querySelectorAll(".h2media .slides")].filter(s => s.querySelectorAll("img").length > 1);
  if (!slots.length || !window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let n = 0;
  heroTimer = setInterval(() => {
    if (!document.body.contains(slots[0])) return clearInterval(heroTimer);
    const s = slots[n % slots.length], imgs = [...s.querySelectorAll("img")];
    const i = imgs.findIndex(x => x.classList.contains("on"));
    imgs[i].classList.remove("on"); imgs[(i + 1) % imgs.length].classList.add("on");
    n++;
  }, 1800);
}
let scrollFx = null;
function initScrollFx(){
  if (scrollFx) window.removeEventListener("scroll", scrollFx);
  const reduce = !window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const band = document.querySelector("[data-scale]"), pins = [...document.querySelectorAll("[data-hpin]")], par = [...document.querySelectorAll("[data-parallax]")];
  const desk = () => innerWidth > 900;
  const sizePins = () => pins.forEach(p => { const tr = p.querySelector(".hpin-track"); p.style.height = desk() ? (innerHeight + Math.max(0, tr.scrollWidth - innerWidth + 120)) + "px" : ""; });
  sizePins(); window.addEventListener("resize", sizePins);
  /* count-up numbers */
  const nums = document.querySelectorAll("[data-count]");
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / 1400), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
        el.textContent = v.toLocaleString("en-US") + suf; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); }), { threshold: .6 });
    nums.forEach(n => io.observe(n));
  }
  if (reduce) return;
  let ticking = false;
  const run = () => { ticking = false; const vh = innerHeight;
    if (band) { const r = band.getBoundingClientRect(), k = Math.min(1, Math.max(0, (vh - r.top) / vh)); band.style.transform = `scale(${0.9 + 0.1 * k})`; }
    pins.forEach(p => { const tr = p.querySelector(".hpin-track"); if (!desk()) { tr.style.transform = ""; return; }
      const r = p.getBoundingClientRect(), max = p.offsetHeight - vh, k = Math.min(1, Math.max(0, -r.top / (max || 1)));
      tr.style.transform = `translateX(${-k * Math.max(0, tr.scrollWidth - innerWidth + 120)}px)`; });
    par.forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      el.style.setProperty("--py", ((r.top + r.height / 2 - vh / 2) * -0.08).toFixed(1) + "px"); });
  };
  scrollFx = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
  window.addEventListener("scroll", scrollFx, { passive: true }); run();
}
document.addEventListener("click", e => {
  const b = e.target.closest(".film-play"); if (!b) return;
  const f = b.closest("[data-film]"), v = f.querySelector("video");
  f.classList.add("playing"); v.controls = true; v.muted = false; v.play().catch(() => {});
});
document.addEventListener("play", e => { const f = e.target.closest && e.target.closest("[data-film]"); if (f) f.classList.add("playing"); }, true);
function initMotionPack(){
  if (!("IntersectionObserver" in window) || !window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  /* split big headings into lines (on <br>) and slide each line up */
  const hs = document.querySelectorAll("main .hx-h2, main .hx-h1");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("lines-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  hs.forEach(h => {
    if (h.dataset.split) return; h.dataset.split = 1;
    h.classList.remove("rv"); h.style.removeProperty("--d");
    const parts = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = parts.map((p, i) => `<span class="ln"><span style="--ld:${i * 110}ms">${p}</span></span>`).join("");
    if (h.closest(".hx-top")) requestAnimationFrame(() => h.classList.add("lines-in")); else io.observe(h);
  });
  /* wipe-in for card images */
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io2.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll("main .size .ph, main .act .ph, main .evtiles > a .ph, main [data-parallax], main .pl-photo, main .plp-aphoto, main .plp-rphoto").forEach((ph, i) => {
    const sib = ph.closest("a,div.media") ? [...ph.closest("a,div.media").parentElement.children].indexOf(ph.closest("a,div.media")) : 0;
    ph.classList.add("wipe"); ph.style.setProperty("--d", (Math.max(0, sib) % 4) * 120 + "ms"); io2.observe(ph);
  });
  /* steps slide in from the right */
  document.querySelectorAll("main .bigsteps > li.rv").forEach(li => li.classList.add("rv-x"));
}
function wzGo(f, n){
  const steps = f.querySelectorAll(".wz-step"), N = steps.length;
  n = Math.max(1, Math.min(N, n)); f.dataset.step = n;
  const nm = ((f.querySelector("#pl-name")||{}).value||"").trim().split(/\s+/)[0]; f.querySelectorAll(".wz-nm").forEach(x => x.textContent = nm ? ", " + nm : "");
  steps.forEach(st => { const on = +st.dataset.s === n; st.hidden = !on; st.classList.toggle("on", on); });
  f.querySelector(".wz-n").textContent = n + " / " + N;
  f.querySelector(".wz-bar i").style.width = Math.round(n / N * 100) + "%";
  const first = f.querySelector(`.wz-step[data-s="${n}"] .wz-in, .wz-step[data-s="${n}"] input`);
  if (first && matchMedia("(hover:hover)").matches) setTimeout(() => first.focus({ preventScroll: true }), 50);
  track("planner_step", { step: n });
}
document.addEventListener("click", e => { const b = e.target.closest("[data-wzback]"); if (!b) return; const f = b.closest("form.wz"); wzGo(f, (+f.dataset.step || 1) - 1); });
document.addEventListener("keydown", e => {
  const ta = e.target.closest && e.target.closest("form.wz textarea"); if (!ta || e.key !== "Enter" || e.shiftKey) return;
  e.preventDefault(); ta.form.requestSubmit ? ta.form.requestSubmit() : ta.form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
});
function plannerDone(d){
  const nm = esc((d.name||"").trim().split(/\s+/)[0] || "");
  const spot = {beach:{fr:"depuis la plage",en:"from the beach"},mountains:{fr:"depuis la montagne",en:"from the mountains"},cafe:{fr:"depuis un café de Lisbonne",en:"from a café in Lisbon"},home:{fr:"depuis votre canapé",en:"from your sofa"}}[d.works_from];
  const conf = Array.from({length:18},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${(i%6)*0.12}s;--r:${(i*53)%360}deg;--c:${["#0d4d49","#f2c879","#dcece7","#e86f4c"][i%4]}"></i>`).join("");
  return `<div class="wz wz-done" role="status">
    <div class="wz-conf" aria-hidden="true">${conf}</div>
    <div class="wz-badge" aria-hidden="true"><svg viewBox="0 0 52 52" width="64" height="64"><circle cx="26" cy="26" r="24" fill="none" stroke="#0d4d49" stroke-width="3"/><path d="M15 27l7 7 15-16" fill="none" stroke="#0d4d49" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <span class="tag">${t({fr:"Candidature envoyée",en:"Application sent"})}</span>
    <p class="wz-q" style="margin-top:14px">${t({fr:"Bienvenue à bord",en:"Welcome aboard"})}${nm ? ", " + nm : ""} ✈</p>
    <p class="wz-sub">${t({fr:"Votre candidature est bien arrivée. Nous lisons chacune d'entre elles avec attention.",en:"Your application has landed safely. We read every single one carefully."})}${spot ? " " + t({fr:"On a hâte de vous imaginer travailler ",en:"We already like the idea of you working "}) + t(spot) + "." : ""}</p>
    <ol class="wz-next">
      <li><b>1</b><span><strong>${t({fr:"On lit votre réponse",en:"We read your answers"})}</strong>${t({fr:"Surtout vos dix premiers clients.",en:"Especially your first ten clients."})}</span></li>
      <li><b>2</b><span><strong>${t({fr:"Un premier appel",en:"A first call"})}</strong>${t({fr:"Pour faire connaissance et parler de la commission.",en:"To get to know you and talk commission."})}</span></li>
      <li><b>3</b><span><strong>${t({fr:"Prise en main",en:"Onboarding"})}</strong>${t({fr:"Accès à la base de lieux, et c'est parti.",en:"Access to the venue database, and off you go."})}</span></li>
    </ol>
    <div class="wz-foot" style="margin-top:28px"><a class="btn accent" href="#retraites">${t({fr:"Découvrir nos destinations",en:"Explore our destinations"})}</a><a class="wz-back" style="margin-left:0" href="#home">${t({fr:"Retour à l'accueil",en:"Back to home"})} →</a></div>
  </div>`;
}
function render(keepScroll){
  const r = route();
  document.documentElement.lang = lang;
  document.documentElement.dataset.theme = sideOf(r.key) === "b2c" ? "light" : "dark";
  document.body.classList.toggle("overlay", r.overlay);
  document.getElementById("app").innerHTML = linkify(header() + `<main>${r.html}</main>` + footer() + drawer() + videoModal());
  if (!STATIC) document.title = "Permanent Summer Voyages";
  if (!keepScroll && r.key !== lastKey) window.scrollTo(0,0);
  lastKey = r.key;
  onScroll();
  if (r.key === "appel") mountCalendly();
  initSteppers();
  initReveal();
  initHeroSlides();
  initScrollFx();
  initMotionPack();
}
let scrollTick = false, wasSolid = null;
function onScroll(){
  if (scrollTick) return; scrollTick = true;
  (window.requestAnimationFrame || (f => setTimeout(f, 16)))(() => {
    scrollTick = false;
    const hdr = document.getElementById("hdr"); if (!hdr) return;
    const solid = window.scrollY > 40 || !!state.megaOpen;
    if (solid !== wasSolid || hdr.classList.contains("solid") !== solid) { hdr.classList.toggle("solid", solid); wasSolid = solid; }
  });
}
/* Calendly: one loader for the inline widget (#appel page) and the popup (every "Book a call" button) */
let calState = "idle"; const calWait = [];
function loadCalendly(cb){
  if (window.Calendly) { cb && cb(true); return; }
  if (cb) calWait.push(cb);
  if (calState !== "idle") return;
  calState = "loading";
  try { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://assets.calendly.com/assets/external/widget.css"; document.head.appendChild(l); } catch(e){}
  const s = document.createElement("script");
  s.src = "https://assets.calendly.com/assets/external/widget.js"; s.async = true;
  const done = ok => { calState = ok ? "ready" : "failed"; calWait.splice(0).forEach(f => f(ok)); };
  s.onload = () => done(!!window.Calendly); s.onerror = () => done(false);
  document.head.appendChild(s);
  setTimeout(() => { if (calState === "loading") done(false); }, 20000);
}
function mountCalendly(){
  const fb = document.getElementById("calfb"), w = document.getElementById("calw");
  const showFb = () => { if (w && !w.querySelector("iframe")) { w.hidden = true; fb.hidden = false; } };
  loadCalendly(ok => {
    if (!ok) return showFb();
    if (w.querySelector("iframe")) return;
    try { window.Calendly.initInlineWidget({ url: w.dataset.url, parentElement: w }); } catch(e){ showFb(); }
  });
}

/* step-by-step forms: one group of questions at a time */
function showStep(f, n){
  const steps = [...f.querySelectorAll(".step")]; if (!steps.length) return;
  n = Math.max(0, Math.min(n, steps.length - 1)); f.dataset.step = n;
  steps.forEach((st, k) => st.hidden = k !== n);
  const bar = f.querySelector(".sbar i"), cnt = f.querySelector(".scount");
  if (bar) bar.style.width = ((n + 1) / steps.length * 100) + "%";
  if (cnt) cnt.textContent = (n + 1) + " / " + steps.length;
  const last = n === steps.length - 1;
  f.querySelector(".sback").hidden = n === 0; f.querySelector(".snext").hidden = last; f.querySelector(".ssend").hidden = !last;
}
function initSteppers(){ document.querySelectorAll("form.stepper").forEach(f => showStep(f, +(f.dataset.step || 0))); }
function stepGo(f, dir){
  const n = +(f.dataset.step || 0), steps = [...f.querySelectorAll(".step")];
  if (dir > 0){ const bad = [...steps[n].querySelectorAll("input,select,textarea")].find(x => !x.checkValidity()); if (bad){ bad.reportValidity(); return; } }
  showStep(f, n + dir);
  const top = f.getBoundingClientRect().top; if (top < 70) window.scrollBy({ top: top - 110 });
  if (window.matchMedia("(pointer:fine)").matches){ const x = f.querySelectorAll(".step")[+f.dataset.step].querySelector("input:not([type=checkbox]):not([type=radio]),select,textarea"); if (x) x.focus({ preventScroll:true }); }
}
document.addEventListener("click", e => {
  const b = e.target.closest(".snext,.sback"); if (!b) return; const f = b.closest("form.stepper"); if (!f) return;
  e.preventDefault(); stepGo(f, b.classList.contains("snext") ? 1 : -1);
});
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.target.tagName !== "INPUT") return; const f = e.target.closest("form.stepper"); if (!f) return;
  const steps = f.querySelectorAll(".step"); if (+(f.dataset.step || 0) < steps.length - 1){ e.preventDefault(); stepGo(f, 1); }
});
/* forms: post to CONFIG.formEndpoint when set (e.g. Formspree), otherwise offer WhatsApp + copy */
function callNext(data){
  const L = lang==='fr';
  const q = new URLSearchParams(Object.entries({ name: data.name || "", email: data.email || "", a1: (data.company ? data.company + " · " : "") + (data.people ? data.people + (L?" pers. · ":" people · ") : "") + (data.destination || "") }).filter(([,v]) => v)).toString();
  return `<div class="callnext"><span class="eyebrow">${L?"Dernière étape":"Last step"}</span>
    <b style="font-weight:400;font-size:24px;line-height:1.2">${L?"Réservez votre échange avec notre expert":"Book your call with our expert"}</b>
    <p class="note" style="margin:0">${L?"Nous n'envoyons jamais de propositions sans un échange préalable avec notre expert, pour bien comprendre vos besoins. Vous recevez ensuite des propositions sur mesure.":"We never send proposals without a call with our expert first, to properly understand your needs. Then you receive tailored proposals."}</p>
    <a class="btn accent" style="align-self:flex-start" href="${urlFor('appel')}" data-k="appel" data-calq="${esc(q)}">${L?"Choisir un créneau":"Pick a time"}</a></div>`;
}
function sendForm(f, data, msg, okText){
  const L = lang==='fr';
  const withCall = ["brief","quote","calclead"].includes(f.dataset.form);
  const fallback = (note) => { f.outerHTML = (withCall ? callNext(data) : "") + `<div class="done">
      <b style="font-weight:400;font-size:22px">${L?"Votre demande est prête":"Your request is ready"}</b>
      <p class="note">${note || (L?"Envoyez-la sur WhatsApp en un clic, ou copiez le texte et envoyez-le à ":"Send it on WhatsApp in one click, or copy the text and email it to ")+esc(C.email)+"."}</p>
      <pre id="qmsg">${esc(msg)}</pre>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn accent" href="${wa(msg)}" target="_blank" rel="noopener">${t(U.whatsapp)}</a><button class="btn ghost" data-copy="qmsg" type="button">${L?"Copier le texte":"Copy text"}</button></div>
    </div>`; };
  if (!C.formEndpoint || !C.formKey) { fallback(); return; }
  const btn = f.querySelector("button[type=submit]"); if (btn) { btn.disabled = true; btn.textContent = L ? "Envoi…" : "Sending…"; }
  fetch(C.formEndpoint, { method:"POST", headers:{ "Content-Type":"application/json", "Accept":"application/json" }, body: JSON.stringify(Object.assign({ access_key: C.formKey || undefined, subject: "Website · " + (data.form||"form") + " · " + (data.company || data.venue || data.name || ""), from_name: "Permanent Summer Voyages website", replyto: data.email || undefined, message: msg, botcheck: "" }, data)) })
    .then(r => { if (!r.ok) throw new Error(r.status); if (f.dataset.form === "planner") { f.outerHTML = plannerDone(data); return; } f.outerHTML = withCall ? callNext(data) : `<div class="sent"><b style="font-weight:400;font-size:22px">${L?"Merci !":"Thank you!"}</b><p>${esc(okText)}</p><a class="btn ghost" href="${urlFor('appel')}" style="align-self:flex-start">${t(U.book)}</a></div>`; })
    .catch(() => fallback(L ? "L'envoi n'a pas abouti. Envoyez votre demande sur WhatsApp ou par email à "+esc(C.email)+"." : "Sending failed. Send your request on WhatsApp or by email to "+esc(C.email)+"."));
}
function toast(msg){ const d=document.createElement("div"); d.className="toast"; d.textContent=msg; document.body.appendChild(d); setTimeout(()=>d.remove(),2600); }

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-lang],[data-bcat],[data-mega],[data-region],[data-rregion],[data-rfilter],[data-tab],[data-filter],[data-act],[data-pre],[data-rpre],[data-offer],[data-copy],[data-video],[data-calc],[data-acat],[data-pax],[data-ev],[data-k],a[href^='#']");
  if (!el) { if (state.megaOpen && !e.target.closest(".mega")) { state.megaOpen=null; render(true); } return; }
  if (el.dataset.lang){ lang = el.dataset.lang; try{localStorage.setItem("ps-lang",lang)}catch(_){}; render(true); return; }
  if (el.dataset.mega){ state.megaOpen = state.megaOpen===el.dataset.mega ? null : el.dataset.mega; render(true); return; }
  if (el.dataset.region){ state.megaRegion = el.dataset.region; render(true); return; }
  if (el.dataset.rregion){ state.rRegion = el.dataset.rregion; render(true); return; }
  if (el.dataset.rfilter){ state.rfilter = el.dataset.rfilter; render(true); return; }
  if (el.dataset.tab){ state.homeTab = el.dataset.tab; render(true); return; }
  if (el.dataset.acat){ state.acat = el.dataset.acat; render(true); return; }
  if (el.dataset.bcat){ state.bcat = el.dataset.bcat; render(true); return; }
  if (el.dataset.calc && el.tagName === "BUTTON"){ setCalc(el.dataset.calc, el.dataset.v); el.parentNode.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === el)); return; }
  if (el.dataset.act==="drawer"){ state.drawer = !state.drawer; render(true); return; }
  if (el.dataset.act==="closevideo"){ if (e.target.closest("video,.soon")) return; state.video = null; render(true); return; }
  if (el.dataset.video != null){ state.video = +el.dataset.video; render(true); return; }
  const isCall = STATIC ? (el.dataset.k === "appel" && window.SITE.page !== "appel") : (el.getAttribute("href") === "#appel" && location.hash !== "#appel");
  if (isCall && window.Calendly){
    e.preventDefault(); state.megaOpen = null; state.drawer = false; if (STATIC) render(true);
    try { window.Calendly.initPopupWidget({ url: C.calendly + "?hide_gdpr_banner=1" + (el.dataset.calq ? "&" + el.dataset.calq : "") }); } catch(_) { if (STATIC) location.href = el.href; else location.hash = "appel"; }
    return;
  }
  if (el.dataset.copy){ const txt = document.getElementById(el.dataset.copy).textContent; navigator.clipboard.writeText(txt).then(()=>toast(lang==='fr'?"Copié":"Copied")).catch(()=>{ const r=document.createRange(); r.selectNodeContents(document.getElementById(el.dataset.copy)); const s=getSelection(); s.removeAllRanges(); s.addRange(r); }); return; }
  if (el.dataset.filter){ state.filter = el.dataset.filter; if (el.tagName === "BUTTON") { render(true); return; } }
  const pq = { dest: el.dataset.pre, rdest: el.dataset.rpre, offer: el.dataset.offer, pax: el.dataset.pax, nights: el.dataset.nights, ev: el.dataset.ev };
  const hasPre = Object.values(pq).some(Boolean);
  if (STATIC && hasPre){
    e.preventDefault();
    location.href = el.href.split("?")[0] + "?" + new URLSearchParams(Object.entries(pq).filter(([,v]) => v)).toString();
    return;
  }
  if (el.dataset.rpre || el.dataset.pax || el.dataset.ev){ state.prefill = { rdest: el.dataset.rpre || "", pax: el.dataset.pax || "", nights: el.dataset.nights || "", ev: el.dataset.ev || "" }; }
  if (el.dataset.pre){ state.prefill = { dest: el.dataset.pre }; }
  if (el.dataset.offer){ const o = (window.OFFERS||[]).find(x=>x.id===el.dataset.offer); if (o) state.prefill = { rdest: o.rdest || "", offer: t(o.title) + " (" + o.price + ")" }; }
  if (STATIC) { if (el.dataset.k === window.SITE.page && (state.drawer || state.megaOpen)) { state.drawer = false; state.megaOpen = null; render(true); } return; }
  if (el.matches("a[href^='#']")){
    state.megaOpen = null; state.drawer = false;
    if (el.getAttribute("href") === location.hash) { e.preventDefault(); render(); window.scrollTo(0,0); }
  }
});
document.addEventListener("submit", e => {
  const f = e.target; e.preventDefault();
  if (f.dataset.form === "search"){
    const g = id => (f.querySelector(id) || {}).value || "";
    state.prefill = { dest: g("#s-dest"), out: g("#s-out"), back: g("#s-back"), pax: g("#s-pax") };
    if (STATIC) { const q = new URLSearchParams(Object.entries(state.prefill).filter(([,v])=>v)); location.href = urlFor("devis") + "?" + q.toString(); return; }
    location.hash = "devis"; return;
  }
  if (f.dataset.form === "minibrief"){
    state.prefill = { pax: f.querySelector("#m-pax").value, rdest: f.querySelector("#m-dest").value, month: f.querySelector("#m-month").value };
    if (STATIC) { const q = new URLSearchParams(Object.entries(state.prefill).filter(([,v])=>v)); location.href = urlFor("brief") + "?" + q.toString(); return; }
    location.hash = "brief"; return;
  }
  if (f.dataset.form === "brief"){
    const v = id => (f.querySelector("#"+id)||{}).value || "";
    const txt = id => { const el = f.querySelector("#"+id); return el && el.tagName === "SELECT" ? el.options[el.selectedIndex].text : v(id); };
    const multi = n => [...f.querySelectorAll(`input[name=${n}]:checked`)].map(x=>x.value).join(", ");
    const L = lang==='fr';
    const data = { form:"retreat-brief", lang, type:txt("b-type"), company:v("b-co"), name:v("b-name"), email:v("b-mail"), phone:v("b-tel"), people:v("b-pax"), nights:v("b-nights"),
      period:txt("b-month"), destination:txt("b-dest"), departure_cities:v("b-cities"), budget:txt("b-budget"), flights:txt("b-flights"), goals:multi("goal"), activities:multi("act"), notes:v("b-msg") };
    const msg = [ L?"Bonjour, voici notre brief de séminaire :":"Hello, here is our retreat brief:",
      `Type : ${data.type}`, `${L?"Entreprise":"Company"} : ${data.company}`, `${L?"Participants":"People"} : ${data.people} · ${L?"Nuits":"Nights"} : ${data.nights}`,
      `${L?"Période":"Period"} : ${data.period} · Destination : ${data.destination}`, `${L?"Villes de départ":"Departure cities"} : ${data.departure_cities||"-"}`,
      `Budget : ${data.budget} · ${L?"Vols":"Flights"} : ${data.flights}`, `${L?"Objectifs":"Goals"} : ${data.goals||"-"}`, `${L?"Activités":"Activities"} : ${data.activities||"-"}`,
      data.notes ? `${L?"Détails":"Details"} : ${data.notes}` : "", `— ${data.name} · ${data.email}${data.phone?" · "+data.phone:""}`].filter(Boolean).join("\n");
    sendForm(f, data, msg, L ? "Brief envoyé. Nous revenons vers vous très vite avec nos propositions." : "Brief sent. We'll come back to you with our proposals.");
    return;
  }
  if (f.dataset.form === "planner"){
    const L = lang==='fr', cur = +f.dataset.step || 1, steps = f.querySelectorAll(".wz-step"), N = steps.length;
    const box = f.querySelector(`.wz-step[data-s="${cur}"]`);
    const bad = [...box.querySelectorAll("input,select,textarea")].find(x => !x.checkValidity());
    if (bad) { bad.reportValidity ? bad.reportValidity() : null; bad.focus(); box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake"); return; }
    if (cur < N) { wzGo(f, cur + 1); return; }
    const v = id => (f.querySelector("#"+id)||{}).value || "";
    const comm = (f.querySelector('input[name="pl-comm"]:checked')||{}).value || "";
    const data = { form:"planner-application", lang, name:v("pl-name"), email:v("pl-mail"), phone:(v("pl-cc")+" "+v("pl-tel")).trim(), linkedin:v("pl-li"), location:v("pl-loc"), background:v("pl-bg"), years:v("pl-yrs"), first_ten_clients:v("pl-msg"), commission_only_ok:comm, works_from:(f.querySelector('input[name="pl-spot"]:checked')||{}).value||"", dream_retreat:(f.querySelector('input[name="pl-dream"]:checked')||{}).value||"" };
    const msg = [L?"Bonjour, je souhaite devenir planner indépendant :":"Hello, I'd like to become an independent planner:", `${data.name} · ${data.location}`, `${L?"Expérience":"Background"} : ${data.background} (${data.years})`, data.linkedin, `${L?"10 premiers clients":"First ten clients"} : ${data.first_ten_clients}`, `${L?"Commission seule OK":"Commission-only OK"} : ${comm}`, `${L?"Travaille depuis":"Works from"} : ${data.works_from} · ${L?"Rêve de vendre":"Dream retreat"} : ${data.dream_retreat}`, `— ${data.email} · ${data.phone}`].filter(Boolean).join("\n");
    track("planner_apply", { commission_only_ok: comm });
    sendForm(f, data, msg, L ? "Candidature envoyée ! Préparez votre plus belle connexion Wi-Fi : nous revenons vers vous pour un premier appel." : "Application sent! Warm up your best Wi-Fi spot: we'll be in touch for a first call.");
    return;
  }
  if (f.dataset.form === "venue"){
    const v = id => (f.querySelector("#"+id)||{}).value || ""; const L = lang==='fr';
    const data = { form:"venue", lang, venue:v("v-name"), website:v("v-web"), location:v("v-loc"), type:v("v-type"), rooms:v("v-rooms"), capacity:v("v-cap"), meeting:v("v-meet"), airport:v("v-air"), name:v("v-contact"), email:v("v-mail"), phone:v("v-tel"), notes:v("v-msg") };
    const msg = [L?"Bonjour, je souhaite proposer mon lieu :":"Hello, I'd like to list my venue:", `${data.venue} (${data.type}) · ${data.location}`, data.website,
      `${L?"Chambres":"Rooms"} : ${data.rooms||"-"} · ${L?"Capacité":"Capacity"} : ${data.capacity||"-"} · ${L?"Salle":"Meeting room"} : ${data.meeting||"-"}`, `${L?"Aéroport":"Airport"} : ${data.airport||"-"}`,
      data.notes, `— ${data.name} · ${data.email}${data.phone?" · "+data.phone:""}`].filter(Boolean).join("\n");
    sendForm(f, data, msg, L ? "Merci ! Nous revenons vers vous sous quelques jours." : "Thank you! We'll be in touch within a few days.");
    return;
  }
  if (f.dataset.form === "calclead"){
    const v = id => (f.querySelector("#"+id)||{}).value || ""; const L = lang==='fr';
    const summary = calcSummary();
    const data = { form:"calculator", lang, name:v("cl-name"), company:v("cl-co"), email:v("cl-mail"), phone:v("cl-tel"), notes:v("cl-msg"), people:state.calc.pax, estimate:summary };
    const msg = [L?"Bonjour, voici mon estimation de séminaire :":"Hello, here is my retreat estimate:", summary, data.notes, `— ${data.name} · ${data.company} · ${data.email}${data.phone?" · "+data.phone:""}`].filter(Boolean).join("\n");
    track("calc_lead_submit");
    sendForm(f, data, msg, L ? "Merci ! Nous revenons vers vous très vite." : "Thank you! We'll get back to you shortly.");
    return;
  }
  if (f.dataset.form === "news"){
    const em = (f.querySelector("input")||{}).value || "";
    const link = wa((lang==='fr'?"Bonjour, je souhaite recevoir vos offres de voyage. Mon email : ":"Hello, I'd like to receive your travel offers. My email: ") + em);
    f.innerHTML = `<p class="note">${lang==='fr'?"Dernière étape : confirmez sur WhatsApp.":"Last step: confirm on WhatsApp."} <a class="link" href="${link}" target="_blank" rel="noopener">WhatsApp →</a></p>`;
    return;
  }
  if (f.dataset.form === "quote"){
    const v = id => (f.querySelector("#"+id)||{}).value || "";
    const sel = f.querySelector("#q-dest"); const destTxt = sel.value ? sel.options[sel.selectedIndex].text : (lang==='fr'?"À définir":"To be defined");
    const svc = [...f.querySelectorAll("input[name=svc]:checked")].map(x=>x.value).join(", ");
    const typeSel = f.querySelector("#q-type");
    const L = lang==='fr';
    const msg = [
      L?"Bonjour, voici ma demande de devis :":"Hello, here is my quote request:",
      `${L?"Type":"Type"} : ${typeSel.options[typeSel.selectedIndex].text}`,
      `${L?"Départ de":"From"} : ${v("q-from")}`,
      `Destination : ${destTxt}`,
      `${L?"Dates":"Dates"} : ${v("q-out")||"?"} → ${v("q-back")||"?"}`,
      `${L?"Voyageurs":"Travellers"} : ${v("q-ad")} + ${v("q-ch")}`,
      `Budget : ${v("q-bud")} · ${L?"Classe":"Cabin"} : ${v("q-cab")}`,
      `Services : ${svc||"-"}`,
      v("q-msg") ? `${L?"Détails":"Details"} : ${v("q-msg")}` : "",
      `— ${v("q-name")} · ${v("q-tel")}${v("q-mail")?" · "+v("q-mail"):""}`
    ].filter(Boolean).join("\n");
    const data = { form:"quote", lang, type:typeSel.options[typeSel.selectedIndex].text, from:v("q-from"), destination:destTxt, depart:v("q-out"), return:v("q-back"),
      adults:v("q-ad"), children:v("q-ch"), budget:v("q-bud"), cabin:v("q-cab"), services:svc, notes:v("q-msg"), name:v("q-name"), phone:v("q-tel"), email:v("q-mail") };
    sendForm(f, data, msg, L ? "Demande envoyée. Nous revenons vers vous très vite." : "Request sent. We will get back to you shortly.");
  }
});
function setCalc(k, v){
  const NUM = ["pax","nights","level","flights","specials","selDinners","meetDays","local"];
  state.calc[k] = NUM.includes(k) ? Number(v) : v;
  if (k === "board" || k === "flights") { const m = document.querySelector("details.more"); if (m) state.calc.open = m.open; render(true); return; }
  const o = document.getElementById("calcout"); if (o) o.innerHTML = linkify(calcOut());
  const pv = document.getElementById("cv-pax"); if (pv) pv.textContent = state.calc.pax;
  track("calc_change", { field:k });
}
function track(name, params){ try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event:name }, params||{})); } catch(e){} }
document.addEventListener("input", e => { const el = e.target; if (el.dataset && el.dataset.orig != null){ const o = state.calc.origins[+el.dataset.orig]; if (o){ o[el.dataset.f] = el.value; const out = document.getElementById("calcout"); if (out) out.innerHTML = linkify(calcOut()); } } });
document.addEventListener("change", e => { const el = e.target; if (el.tagName === "SELECT" && el.dataset && el.dataset.calc) setCalc(el.dataset.calc, el.value); });
document.addEventListener("click", e => {
  const sc = e.target.closest("[data-scroll]"); if (sc){ const t2 = document.getElementById(sc.dataset.scroll); if (t2) t2.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  const ev = e.target.closest("[data-track]"); if (ev && ev.tagName !== "DIV") track(ev.dataset.track);
  const wl = e.target.closest("a[href*='wa.me'],a[href^='mailto:']"); if (wl) track(wl.href.startsWith("mailto:") ? "email_click" : "whatsapp_click");
  const add = e.target.closest("[data-orig-add]"), del = e.target.closest("[data-orig-del]");
  if (add){ const m = document.querySelector("details.more"); if (m) state.calc.open = m.open; state.calc.origins.push({city:"",pax:""}); track("calc_origin_add"); render(true); }
  if (del){ const m = document.querySelector("details.more"); if (m) state.calc.open = m.open; state.calc.origins.splice(+del.dataset.origDel, 1); if (!state.calc.origins.length) state.calc.origins.push({city:"",pax:""}); render(true); }
});
document.addEventListener("input", e => { const el = e.target; if (el.dataset && el.dataset.calc && el.tagName !== "SELECT") setCalc(el.dataset.calc, el.value); });
if (!STATIC) window.addEventListener("hashchange", () => { state.megaOpen = null; state.drawer = false; render(); });
window.addEventListener("scroll", onScroll, { passive:true });
document.addEventListener("keydown", e => { if (e.key === "Escape" && (state.megaOpen || state.drawer || state.video != null)) { state.megaOpen=null; state.drawer=false; state.video=null; render(true); } });
if (STATIC && document.getElementById("app").children.length){
  /* page is pre-rendered: keep the HTML, only wire up what needs JS */
  lastKey = window.SITE.page;
  if (lastKey === "brief") {
    const q = new URLSearchParams(location.search);
    const o = (window.OFFERS||[]).find(x => x.id === q.get("offer"));
    if ([...q.keys()].length) { state.prefill = { rdest: q.get("rdest") || "", pax: q.get("pax") || "", month: q.get("month") || "", nights: q.get("nights") || "", ev: q.get("ev") || "", offer: o ? t(o.title) + " (" + o.price + ")" : "" }; render(true); }
  }
  if (lastKey === "devis") {
    const q = new URLSearchParams(location.search);
    if ([...q.keys()].length) state.prefill = { dest: q.get("dest") || "", out: q.get("out") || "", back: q.get("back") || "", pax: q.get("pax") || "" };
    if ([...q.keys()].length) render(true);
  }
  onScroll();
  if (lastKey === "appel") mountCalendly();
  initSteppers();
  initReveal();
  initHeroSlides();
  initScrollFx();
  initMotionPack();
} else render();
loadCalendly();
window.PSV = { render, pathFor, urlFor, slugify, destSlug, THEME_SLUG, PAGES };
})();
