/* Permanent Summer Voyages — static site builder
   Usage (from this folder): npm install && node build.cjs [SITE_URL]
   Reads index.src.html + data.js here, writes every page into ../docs (GitHub Pages folder).
   Photos live in ../docs/img and are never deleted by the build. */
const VER = Date.now().toString(36);
const fs = require("fs"), path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const SRC = __dirname;
const OUT = path.resolve(__dirname, "../docs");
const SITE_URL = (process.argv[2] || process.env.SITE_URL || "https://permanentsummervoyages.com").replace(/\/?$/, "/");
const BRAND = "Permanent Summer Voyages";

const src = fs.readFileSync(path.join(SRC, "index.src.html"), "utf8");
// data.js, then extra destination batches (retreats-*.js), then generated venue stats (vstats.js, see tools/venue_stats.py)
const dataJs = ["data.js", ...fs.readdirSync(SRC).filter(f => /^retreats-.*\.js$/.test(f)).sort(), "vstats.js"]
  .filter(f => fs.existsSync(path.join(SRC, f))).map(f => fs.readFileSync(path.join(SRC, f), "utf8")).join("\n");
/* ---------- blog: source/blog/*.md (front matter + markdown) ---------- */
const { marked } = require(path.join(SRC, "node_modules", "marked"));
const BLOG_DIR = path.join(SRC, "blog");
const POSTS = (fs.existsSync(BLOG_DIR) ? fs.readdirSync(BLOG_DIR).filter(f => f.endsWith(".md")) : []).map(f => {
  const raw = fs.readFileSync(path.join(BLOG_DIR, f), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/); if (!m) throw new Error("bad front matter: " + f);
  const fm = {}; for (const line of m[1].split("\n")) { const i = line.indexOf(":"); if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  const md = m[2];
  // FAQ: "## FAQ" then "### question" + answer paragraphs → <details>; also kept for FAQPage JSON-LD
  const faq = []; let main = md, faqMd = "";
  const fi = md.search(/^## (FAQ|Frequently asked questions)/m);
  if (fi >= 0) { main = md.slice(0, fi); faqMd = md.slice(fi).replace(/^##[^\n]*\n/, ""); }
  for (const blk of faqMd.split(/^### /m).slice(1)) { const nl = blk.indexOf("\n"); faq.push({ q: blk.slice(0, nl).trim(), a: blk.slice(nl + 1).trim() }); }
  let html = marked.parse(main, { mangle: false, headerIds: false });
  html = html.replace(/<img src="([\w-]+)" alt="([^"]*)">/g, '<img src="IMG:$1" alt="$2">');
  if (faq.length) html += `<h2>Frequently asked questions</h2>` + faq.map(x => `<details><summary>${x.q}</summary>${marked.parse(x.a)}</details>`).join("");
  const words = md.split(/\s+/).length;
  return { slug: f.replace(/\.md$/, ""), title: fm.title, seo: fm.seo || fm.title, desc: fm.desc, cat: fm.cat || "guide", date: fm.date, cover: fm.cover, coverAlt: fm.coverAlt || fm.title,
    related: (fm.related || "").split(",").map(x => x.trim()).filter(Boolean), keyword: fm.keyword || "", pin: fm.pin === "1", minutes: Math.max(3, Math.round(words / 220)), html, faq,
    text: main.replace(/[#*\[\]()>|`-]/g, " ").replace(/\s+/g, " ").trim() };
}).sort((a, b) => b.date.localeCompare(a.date));
const blogIndexJs = "window.BLOG=" + JSON.stringify(POSTS.map(({ slug, title, desc, cat, date, cover, coverAlt, minutes, pin }) => ({ slug, title, desc, cat, date, cover, coverAlt, minutes, pin }))) + ";";
const postJs = p => "window.BLOGPOST=" + JSON.stringify({ slug: p.slug, html: p.html, related: p.related }) + ";";
const isBlogKey = k => k === "blog" || k.startsWith("post-");
const postOf = k => POSTS.find(p => "post-" + p.slug === k);
const css = src.slice(src.indexOf("<style>") + 7, src.indexOf("</style>"));
const appStart = src.indexOf("<script>\n(function(){");
const appJs = src.slice(appStart + 8, src.lastIndexOf("</script>"));
if (appStart < 0 || !appJs.includes("window.PSV")) throw new Error("could not extract app script");

const BASE_CSS = `/* base */
:root{color-scheme:light}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0}
[hidden]{display:none!important}
`;
const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700;800&family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Jost:wght@300;400;500&family=Newsreader:ital,opsz,wght@1,6..72,300;1,6..72,400&display=swap">`;

/* ---------- fresh window per page (the app reads window.SITE once at start-up) ---------- */
function renderPage(page, lang, root) {
  const vc = new VirtualConsole();
  vc.on("jsdomError", e => { if (!/scrollTo|Could not load|Not implemented/.test(e.message)) console.error(`[${lang} ${page}]`, e.message); });
  const dom = new JSDOM(`<!doctype html><html><head></head><body><div id="app"></div></body></html>`,
    { runScripts: "outside-only", url: "https://build.local/", virtualConsole: vc });
  const w = dom.window; w.scrollTo = () => {};
  w.SITE = { page, lang, root };
  w.eval(dataJs); w.eval(blogIndexJs); if (page.startsWith("post-")) w.eval(postJs(POSTS.find(p => "post-" + p.slug === page))); w.eval(appJs);
  return { html: w.document.getElementById("app").innerHTML, bodyClass: w.document.body.className, theme: w.document.documentElement.dataset.theme || "dark", w };
}

/* ---------- data + helpers from a reference window ---------- */
const ref = renderPage("home", "fr", "").w;
const { DESTS, THEMES, OFFERS, REGIONS, CONFIG, PSV, RETREATS, RREGIONS } = ref;
const T = (o, lg) => (o && typeof o === "object") ? (o[lg] ?? o.fr) : o;
const clip = (s, n = 158) => { s = String(s).replace(/\s+/g, " ").trim(); if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, c.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "") + "…"; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const { EVENTS } = ref;
const keys = ["home", "voyages", "comment", "partenaires", "planners", "retraites", ...RETREATS.map(r => "retraite-" + r.s), "brief", "evenements", ...EVENTS.map(e => "event-" + e.k), "budget", "activites", "guide",
  "destinations", ...DESTS.map(d => "dest-" + d.s), "inspiration", ...THEMES.map(t => "theme-" + t.k),
  "offres", ...OFFERS.map(o => "offre-" + o.id), ...(ref.AMBASSADORS.length ? ["voyageurs"] : []), "groupes", "entreprises", "a-propos", "appel", "devis", "mentions", ...(POSTS.length ? ["blog", ...POSTS.map(p => "post-" + p.slug)] : [])];

function meta(key, lg) {
  const fr = lg === "fr", L = (a, b) => fr ? a : b;
  let title, desc, image = "hero_sandboard", crumbs = null, noindex = false;
  if (key === "home") { title = L(`${BRAND} | Séminaires d'entreprise, vols compris`, `${BRAND} | Company Retreats, Flights Included`);
    desc = L(`Séminaires et événements d'entreprise partout dans le monde : lieux, activités, hébergement et vol de chaque participant, même depuis des villes de départ différentes.`,
             `Plan company retreats anywhere in the world. We organise venues, activities, accommodation and every participant's flights, even from different departure cities.`); }
  else if (key === "voyages") { title = L("Voyages sur mesure, vols compris", "Tailor-made travel, flights included");
    desc = L("En couple, en famille ou entre amis : voyages sur mesure avec vols, hôtels et assistance 7j/7. Un seul interlocuteur, du devis au retour.",
             "As a couple, a family or with friends: tailor-made trips with flights, hotels and 7-day support. One contact, from quote to coming home."); image = "travel_couple"; }
  else if (key === "comment") { title = L("Comment ça marche : séminaires d'entreprise avec vols de groupe", "How it works: company retreats with group flights");
    desc = L("Un échange avec notre expert, des propositions sur mesure, vols de chaque participant réservés et coordonnés, assistance 7j/7 pendant le séminaire.",
             "A call with our expert, tailored proposals, every participant's flights booked and coordinated, 7-day support during the retreat."); image = "team_sail"; }
  else if (key === "planners") { title = L("Devenir planner indépendant de séminaires d'entreprise, 100 % à distance", "Become an independent company retreat planner, fully remote");
    desc = L("Vendez des séminaires d'entreprise depuis n'importe où : commission attractive sans plafond, payée dès l'acompte du client. Base de 2 500+ lieux incluse, nous organisons chaque événement.",
             "Sell company retreats from anywhere: an attractive commission with no cap, paid when the client's deposit lands. 2,500+ venue database included, and we run every event."); }
  else if (key === "partenaires") { title = L("Proposer votre lieu pour des séminaires d'entreprise", "List your venue for company retreats");
    desc = L("Hôtels, villas, domaines : accueillez des séminaires d'entreprise en semaine. Rejoignez plus de 2 500 lieux partenaires dans plus de 70 pays. Groupes de 10 à 150 personnes, réservés à l’avance. Inscription gratuite.",
             "Hotels, villas, estates: host company retreats on weekdays. Join 2,500+ partner venues in 70+ countries. Groups of 10 to 150, booked well ahead. Free listing."); image = "venue_manor"; }
  else if (key === "retraites") { title = L("Séminaires d'entreprise en Europe et dans le monde", "Company retreat destinations in Europe and worldwide");
    desc = L(`${RETREATS.length} destinations de séminaire et d'offsite : Algarve, Lisbonne, Ericeira, Majorque, Toscane, Marrakech, Croatie… Dès 10 personnes, vols compris.`,
             `${RETREATS.length} offsite and retreat destinations: Algarve, Lisbon, Ericeira, Mallorca, Tuscany, Marrakech, Croatia… From 10 people, flights included.`); image = "team_villa2"; }
  else if (key.startsWith("retraite-")) { const r = RETREATS.find(x => x.s === key.slice(9)); const n = T(r.n, lg);
    title = L(`Séminaire d'entreprise ${n} : offsite et team building`, `Company Retreat in ${n}: Corporate Offsites & Team Building`); desc = clip(`${T(r.t, lg)} ${T(r.d, lg)}`); image = r.img[0];
    crumbs = [[L("Séminaires d'entreprise", "Company retreats"), "retraites"], [n, key]]; }
  else if (key === "brief") { title = L("Organiser un séminaire d'entreprise", "Plan a company retreat");
    desc = L("Quelques questions rapides et un échange avec notre expert, puis des propositions complètes : lieu, programme, activités, vols et budget par personne.",
             "A few quick questions and a call with our expert, then complete proposals: venue, programme, activities, flights and budget per person."); image = "act_cooking"; }
  else if (key === "evenements") { title = L("Séminaires, team building, incentives et voyages de groupe", "Offsites, team building, incentives and group trips");
    desc = L("Séminaire d'entreprise, team building, séminaire de direction, kick-off commercial, voyage incentive : un format pour chaque objectif, vols compris.",
             "Company offsites, team building, leadership retreats, sales kickoffs, incentive trips: a format for every goal, flights included."); image = "act_workshop3"; }
  else if (key.startsWith("event-")) { const e = EVENTS.find(x => x.k === key.slice(6)); const n = T(e.n, lg);
    title = L(`${n} : organisation clé en main, vols compris`, `${n}: fully organised, flights included`); desc = clip(`${T(e.t, lg)} ${T(e.d, lg)}`); image = e.img;
    crumbs = [[L("Événements", "Events"), "evenements"], [n, key]]; }
  else if (key === "budget") { title = L("Calculateur de budget séminaire, vols compris", "Offsite budget calculator, flights included");
    desc = L("Combien coûte un séminaire d'entreprise ? Estimez votre budget par personne en 30 secondes : hébergement, salles, activités, transferts et vols.",
             "How much does a company offsite cost? Estimate your per-person budget in 30 seconds: accommodation, meeting rooms, activities, transfers and flights."); image = "team_garden"; }
  else if (key === "activites") { title = L("Activités de team building : 20 idées par énergie et taille de groupe", "Team-building activities: 20 ideas by energy and group size");
    desc = L("Surf, régate, canyoning, cours de cuisine, chasse au trésor, yoga, nettoyage de plage : des activités de team building testées pour les groupes de 8 à 300 personnes.",
             "Surfing, regattas, canyoning, cooking classes, treasure hunts, yoga, beach clean-ups: team-building activities for groups of 8 to 300."); image = "team_ridge2"; }
  else if (key === "guide") { title = L("Organiser un séminaire d'entreprise : la checklist complète", "How to plan a company offsite: the complete checklist");
    desc = L("Budget, destination, lieu, vols, programme, communication : la checklist étape par étape pour organiser un séminaire, de J-6 mois au retour.",
             "Budget, destination, venue, flights, programme, comms: the step-by-step checklist for planning an offsite, from six months out to back home."); image = "team_garden"; }
  else if (key === "destinations") { title = L("Où partir : destinations de voyage sur mesure", "Where to go: tailor-made travel destinations");
    desc = L(`${DESTS.length} destinations en couple, en famille ou entre amis : Lisbonne et l'Algarve, Marrakech, les Alpes, la côte amalfitaine, Le Cap… Vols compris.`,
             `${DESTS.length} destinations for couples, families and friends: Lisbon and the Algarve, Marrakech, the Alps, the Amalfi Coast, Cape Town… Flights included.`); image = "grp_beachsunset"; }
  else if (key.startsWith("dest-")) { const d = DESTS.find(x => x.s === key.slice(5)); const n = T(d.n, lg);
    title = L(`Voyage sur mesure : ${n}`, `Tailor-made trip to ${n}`); desc = clip(`${T(d.t, lg)} ${T(d.d, lg)}`); image = d.img[0];
    crumbs = [[L("Destinations", "Destinations"), "destinations"], [n, key]]; }
  else if (key === "inspiration") { title = L("Idées de voyages", "Travel ideas");
    desc = L("Entre amis, mariages et célébrations, en famille, pèlerinages, ski, soleil d'hiver, safari, city breaks : trouvez votre prochain voyage par envie.",
             "Friends' trips, weddings and celebrations, family trips, pilgrimages, ski, winter sun, safaris, city breaks: find your next trip by mood."); image = "travel_seniors"; }
  else if (key.startsWith("theme-")) { const th = THEMES.find(x => x.k === key.slice(6)); const n = T(th, lg);
    title = L(`${n} : idées de voyages`, `${n}: travel ideas`); desc = clip(T(th.d, lg)); image = th.img;
    crumbs = [["Inspiration", "inspiration"], [n, key]]; }
  else if (key === "offres") { title = L("Offres séminaires et formules de séminaire clés en main", "Offsite offers and turnkey retreats");
    desc = L("Séminaires négociés à prix connu et événements clés en main : Algarve, Cracovie, Crète, Ericeira, Porto, Marrakech. Vols de chaque participant sur devis.",
             "Negotiated offsites at a set price and turnkey retreats: Algarve, Kraków, Crete, Ericeira, Porto, Marrakech. Every participant's flights quoted."); image = "venue_hotel"; }
  else if (key.startsWith("offre-")) { const o = OFFERS.find(x => x.id === key.slice(6)); const n = T(o.title, lg);
    title = `${n}, ${L("dès", "from")} ${o.price}`; desc = clip(`${T(o.valid, lg)}. ${L("Inclus", "Included")} : ${T(o.inc, lg).join(", ")}.`); image = o.img;
    crumbs = [[L("Offres", "Offers"), "offres"], [n, key]]; }
  else if (key === "voyageurs") { title = L("Nos voyageurs en vidéo", "Our travellers on video");
    desc = L("Couples, familles et amis racontent leur voyage en quelques secondes. De vraies personnes, de vrais itinéraires.",
             "Couples, families and friends share their trip in a few seconds. Real people, real itineraries."); image = "plane2"; }
  else if (key === "groupes") { title = L("Voyages de groupe pour associations, clubs et équipes", "Group travel for associations, clubs and teams");
    desc = L("Associations, clubs, équipes sportives, CSE, écoles : vols de groupe, hébergement et coordination de 10 à 300 personnes, des propositions sur mesure.",
             "Associations, clubs, sports teams, works councils, schools: group flights, accommodation and coordination for 10 to 300 people, tailored proposals."); image = "act_rowing"; }
  else if (key === "entreprises") { title = L("Voyages d'affaires pour PME et équipes internationales", "Business travel for SMEs and international teams");
    desc = L("Billets, hôtels, factures et assistance 7j/7 pour les PME, startups et équipes internationales, avec un interlocuteur unique qui connaît vos voyageurs.",
             "Tickets, hotels, invoices and 7-day support for SMEs, startups and international teams, with one contact who knows your travellers."); image = "plane"; }
  else if (key === "a-propos") { title = L("À propos : Jennifer & Christopher Kwo", "About us: Jennifer & Christopher Kwo");
    desc = L("Deux experts, un seul interlocuteur : 35 ans d'expérience en agence de voyage, l'hôtellerie internationale et les séminaires d'entreprise, au service des équipes et des groupes.",
             "Two experts, one point of contact: 35 years in travel agencies plus international hospitality and company retreats, serving teams and groups."); image = "team"; }
  else if (key === "appel") { title = L("Réserver un appel", "Book a call");
    desc = L("Choisissez un créneau pour parler avec notre expert de votre séminaire ou de votre voyage de groupe : dates, budget, envies.",
             "Pick a slot to talk with our expert about your retreat or group trip: dates, budget, wishes."); image = "plane2"; }
  else if (key === "devis") { title = L("Demander un devis de voyage de groupe", "Request a group trip quote");
    desc = L("Décrivez votre voyage de groupe et recevez un devis personnalisé : vols, hébergement, transferts, activités.",
             "Describe your group trip and get a tailored quote: flights, accommodation, transfers, activities."); image = "map"; }
  else if (key === "mentions") { title = L("Mentions légales", "Legal notice"); desc = L("Informations légales de Permanent Summer Lda.", "Legal information for Permanent Summer Lda."); noindex = true; }
  else if (key === "blog") { title = "Company Retreat & Offsite Planning Blog"; desc = "Guides, destinations, budgets, activity ideas and trends for company retreats, offsites and team travel in Europe and worldwide, from the team that also books every flight."; image = POSTS[0] ? POSTS[0].cover : image; crumbs = [["Blog", "blog"]]; }
  else if (key.startsWith("post-")) { const p = postOf(key); title = p.seo; desc = p.desc; image = p.cover; crumbs = [["Blog", "blog"], [p.title, key]]; }
  if (key !== "home" && !key.startsWith("post-") && (title + ` | ${BRAND}`).length <= 70) title += ` | ${BRAND}`;
  return { title, desc, image, crumbs, noindex };
}

const abs = (key, lg) => SITE_URL + PSV.pathFor(key, lg);
const agency = {
  "@context": "https://schema.org", "@type": "TravelAgency", "@id": SITE_URL + "#agency",
  name: BRAND, url: SITE_URL, logo: SITE_URL + "icon-512.png", image: SITE_URL + "img/team.jpg",
  telephone: CONFIG.phone.replace(/\s/g, ""), email: CONFIG.email, areaServed: "Worldwide",
  description: "Permanent Summer Voyages is an international company retreat planning business based in Portugal. It organises corporate retreats, team offsites, leadership retreats and incentive trips around the world, coordinating venues, accommodation, activities, transport and flights for participants departing from different cities.",
  knowsLanguage: ["fr", "en"], parentOrganization: { "@type": "Organization", name: "Permanent Summer Lda", url: "https://permanentsummer.co/" },
  founder: [{ "@type": "Person", name: "Jennifer Kwo" }, { "@type": "Person", name: "Christopher Kwo" }],
  contactPoint: { "@type": "ContactPoint", telephone: CONFIG.phone.replace(/\s/g, ""), contactType: "customer service", availableLanguage: ["French", "English"] },
  sameAs: Object.values(CONFIG.social || {}).filter(Boolean),
  alternateName: "permanentsummervoyages.com", slogan: "Company retreats, flights included.",
  address: { "@type": "PostalAddress", addressCountry: "PT" }
};
const website = { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE_URL + "#website", name: BRAND,
  alternateName: ["permanentsummervoyages.com"], url: SITE_URL, inLanguage: ["en", "fr"], publisher: { "@id": SITE_URL + "#agency" } };

function head(key, lg, root, m, theme = "dark") {
  const canonical = abs(key, lg);
  const ld = key === "home" ? [website, agency] : [agency];
  const post = postOf(key);
  if (post) {
    ld.push({ "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.desc, image: [SITE_URL + "img/" + post.cover + ".jpg"], datePublished: post.date, dateModified: post.updated || post.date,
      author: { "@type": "Person", name: "Christopher Kwo", url: SITE_URL + PSV.pathFor("a-propos", "en") }, publisher: { "@id": SITE_URL + "#agency" }, mainEntityOfPage: canonical, keywords: post.keyword, inLanguage: "en" });
    if (post.faq.length) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: post.faq.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*_]/g, "") } })) });
  }
  if (key === "home" && (ref.HOMEFAQ || []).length) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: ref.HOMEFAQ.map(([q, a]) => ({ "@type": "Question", name: q[lg], acceptedAnswer: { "@type": "Answer", text: a[lg] } })) });
  if (m.crumbs) ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [[lg === "fr" ? "Accueil" : "Home", "home"], ...m.crumbs].map(([name, k], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(k, lg) })) });
  return `<!doctype html>
<html lang="${lg}" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.desc)}">
${m.noindex ? '<meta name="robots" content="noindex">\n' : ""}<link rel="canonical" href="${canonical}">
${isBlogKey(key) ? `<link rel="alternate" hreflang="en" href="${abs(key, "en")}">` : `<link rel="alternate" hreflang="fr" href="${abs(key, "fr")}">
<link rel="alternate" hreflang="en" href="${abs(key, "en")}">
<link rel="alternate" hreflang="x-default" href="${abs(key, "en")}">`}
<meta property="og:type" content="${post ? "article" : "website"}">
<meta property="og:site_name" content="${BRAND}">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(m.desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${/^https?:/.test(m.image) ? m.image : SITE_URL + "img/" + m.image + ".jpg"}">
<meta property="og:locale" content="${lg === "fr" ? "fr_FR" : "en_GB"}">
<meta property="og:locale:alternate" content="${lg === "fr" ? "en_GB" : "fr_FR"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0d4d49">
<link rel="icon" href="${root}favicon.ico" sizes="32x32">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
<link rel="manifest" href="${root}site.webmanifest">
${FONTS}
<link rel="stylesheet" href="${root}assets/style.css?v=${VER}">
${/^https?:/.test(m.image) ? `<link rel="preload" as="image" href="${m.image}">` : fs.existsSync(path.join(OUT, "img/p", m.image + ".jpg")) ? `<link rel="preload" as="image" href="${root}img/p/${m.image}.jpg" media="(max-width:820px)"><link rel="preload" as="image" href="${root}img/${m.image}.jpg" media="(min-width:821px)">` : `<link rel="preload" as="image" href="${root}img/${m.image}.jpg" imagesrcset="${root}img/m/${m.image}.jpg 1200w, ${root}img/${m.image}.jpg 1800w" imagesizes="100vw">`}
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script>
</head>`;
}
const body = (key, lg, root, r) => `
<body class="${r.bodyClass}">
<div id="app">${r.html}</div>
<script>window.SITE=${JSON.stringify({ page: key, lang: lg, root })};</script>
<script src="${root}assets/data.js?v=${VER}"></script>${isBlogKey(key) ? `
<script src="${root}assets/blog.js?v=${VER}"></script>` : ""}${key.startsWith("post-") ? `
<script src="${root}assets/posts/${key.slice(5)}.js?v=${VER}"></script>` : ""}
<script src="${root}assets/app.js?v=${VER}"></script>
</body>
</html>
`;

/* ---------- write ---------- */
/* clean previous build but keep photos, the custom-domain file, and pages this build does not generate
   (venue proposal pages in docs/venues and docs/proposal are published by a separate process: never delete them) */
const KEEP = ["img", "CNAME", "venues", "proposal", "assets/dest", "videos", "explorer", "offer", "contract", "hub"];
const cleanDir = (rel) => {
  const dir = path.join(OUT, rel);
  for (const f of fs.readdirSync(dir)) {
    const r = rel ? rel + "/" + f : f;
    if (KEEP.includes(r)) continue;
    if (KEEP.some(k => k.startsWith(r + "/"))) { cleanDir(r); continue; }
    fs.rmSync(path.join(OUT, r), { recursive: true, force: true });
  }
};
fs.mkdirSync(OUT, { recursive: true });
cleanDir("");
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
fs.writeFileSync(path.join(OUT, "assets/style.css"), BASE_CSS + css.trim() + "\n");
fs.writeFileSync(path.join(OUT, "assets/data.js"), dataJs);
fs.writeFileSync(path.join(OUT, "assets/app.js"), appJs.trim() + "\n");
if (POSTS.length) { fs.writeFileSync(path.join(OUT, "assets/blog.js"), blogIndexJs + "\n"); fs.mkdirSync(path.join(OUT, "assets/posts"), { recursive: true });
  for (const p of POSTS) fs.writeFileSync(path.join(OUT, "assets/posts", p.slug + ".js"), postJs(p) + "\n"); }
/* browser icons (source/brand) */
for (const f of ["favicon.svg","favicon.ico","apple-touch-icon.png","icon-192.png","icon-512.png"])
  fs.copyFileSync(path.join(__dirname, "brand", f), path.join(OUT, f === "favicon.svg" ? "assets/favicon.svg" : f));
fs.writeFileSync(path.join(OUT, "site.webmanifest"), JSON.stringify({ name: BRAND, short_name: "PS Voyages", icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }], theme_color: "#FFFFFF", background_color: "#FFFFFF", display: "browser" }) + "\n");
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
/* phone-sized copies of every photo (img/m/), used through srcset */
{ const IMG = path.join(OUT, "img"), M = path.join(IMG, "m"); fs.mkdirSync(M, { recursive: true });
  const { execFileSync } = require("child_process");
  for (const f of fs.readdirSync(IMG).filter(f => f.endsWith(".jpg"))) {
    const dst = path.join(M, f); if (fs.existsSync(dst)) continue;
    try { execFileSync("convert", [path.join(IMG, f), "-resize", "1600x1600>", "-strip", "-interlace", "Plane", "-quality", "80", dst]); }
    catch (e) { fs.copyFileSync(path.join(IMG, f), dst); }
  }
  }

let count = 0; const sitemap = [];
for (const lg of ["fr", "en"]) for (const key of keys) {
  if (isBlogKey(key) && lg === "fr") continue;
  const rel = PSV.pathFor(key, lg);
  const depth = rel.split("/").filter(Boolean).length;
  const root = "../".repeat(depth);
  const r = renderPage(key, lg, root);
  if (/undefined|\[object Object\]/.test(r.html)) console.warn("check:", lg, key);
  const m = meta(key, lg);
  const file = path.join(OUT, rel, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, head(key, lg, root, m, r.theme) + body(key, lg, root, r));
  if (!m.noindex) sitemap.push(key + "|" + lg);
  r.w.close(); count++;
}
/* 404: GitHub Pages serves it at any depth, so it uses root-absolute links */
{ const r = renderPage("404", "en", "/"); const m = { title: `Page not found | ${BRAND}`, desc: "This page doesn't exist.", image: "hero_sandboard", noindex: true };
  fs.writeFileSync(path.join(OUT, "404.html"), head("home", "en", "/", m).replace(/<link rel="canonical"[^>]*>\n/, "") + body("404", "en", "/", r)); }

/* old addresses (French at the root, English under /en/) redirect to the new ones.
   No noindex on these stubs: an instant meta refresh counts as a permanent redirect for Google,
   and noindex would stop it from passing the old address on to the new one (duplicate-canonical issue). */
let redirects = 0;
for (const lg of ["fr", "en"]) for (const key of keys) {
  if (isBlogKey(key)) continue;
  const now = PSV.pathFor(key, lg);
  const old = lg === "fr" ? now.replace(/^fr\//, "") : "en/" + now;
  const file = path.join(OUT, old, "index.html");
  if (fs.existsSync(file)) continue;
  const to = SITE_URL + now;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `<!doctype html><html lang="${lg}"><head><meta charset="utf-8"><title>${BRAND}</title><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"><script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script></head><body><a href="${to}">${to}</a></body></html>\n`);
  redirects++;
}
/* pages that were removed: send their old address to the closest page that exists now (no 404s in Search Console) */
const LEGACY = {
  "destinations/abu-dhabi/":"fr/destinations/dubai/", "destinations/australie/":"fr/destinations/", "destinations/hong-kong/":"fr/destinations/",
  "destinations/madagascar/":"fr/destinations/", "destinations/reunion/":"fr/destinations/maurice/", "destinations/rodrigues/":"fr/destinations/maurice/",
  "destinations/singapour/":"fr/destinations/",
  "en/destinations/abu-dhabi/":"destinations/dubai/", "en/destinations/australia/":"destinations/", "en/destinations/hong-kong/":"destinations/",
  "en/destinations/madagascar/":"destinations/", "en/destinations/reunion/":"destinations/mauritius/", "en/destinations/rodrigues/":"destinations/mauritius/",
  "en/destinations/santorini/":"destinations/santorini-cyclades/", "en/destinations/singapore/":"destinations/", "en/destinations/swiss-alps/":"destinations/the-alps/",
  "en/inspiration/asia/":"inspiration/", "en/inspiration/associations-and-clubs/":"groups/", "en/inspiration/family-holidays/":"inspiration/extended-families/",
  "en/inspiration/honeymoon/":"inspiration/", "en/inspiration/indian-ocean-islands/":"destinations/mauritius/", "en/inspiration/safaris/":"inspiration/group-safaris/",
  "en/inspiration/shopping-stopovers/":"inspiration/city-breaks/", "en/inspiration/sports-teams/":"groups/", "en/inspiration/visiting-family/":"inspiration/extended-families/",
  "en/inspiration/wellness/":"inspiration/",
  "en/offers/algarve-villa-groupe/":"company-retreats/algarve/", "en/offers/dubai-fin-annee/":"offers/", "en/offers/incentive-crete/":"company-retreats/crete/",
  "en/offers/lourdes-2027/":"destinations/lourdes/", "en/offers/marrakech-celebration/":"company-retreats/marrakech-agafay/", "en/offers/offsite-villa-algarve/":"company-retreats/algarve/",
  "en/offers/rodrigues-weekend/":"destinations/mauritius/", "en/offers/seminaire-cracovie/":"company-retreats/krakow/", "en/offers/ski-chalet-groupe/":"inspiration/snow-and-mountains/",
  "en/travellers/":"",
  "inspiration/asie/":"fr/inspiration/", "inspiration/associations-et-clubs/":"fr/groupes/", "inspiration/bien-etre/":"fr/inspiration/", "inspiration/en-famille/":"fr/inspiration/grandes-familles/",
  "inspiration/equipes-sportives/":"fr/groupes/", "inspiration/iles-ocean-indien/":"fr/destinations/maurice/", "inspiration/lune-de-miel/":"fr/inspiration/",
  "inspiration/retrouver-les-siens/":"fr/inspiration/grandes-familles/", "inspiration/safaris/":"fr/inspiration/safaris-en-groupe/", "inspiration/shopping-et-escales/":"fr/inspiration/escapades-urbaines/",
  "offres/algarve-villa-groupe/":"fr/retraites/algarve/", "offres/dubai-fin-annee/":"fr/offres/", "offres/incentive-crete/":"fr/retraites/crete/", "offres/lourdes-2027/":"fr/destinations/lourdes/",
  "offres/marrakech-celebration/":"fr/retraites/marrakech/", "offres/offsite-villa-algarve/":"fr/retraites/algarve/", "offres/rodrigues-weekend/":"fr/destinations/maurice/",
  "offres/seminaire-cracovie/":"fr/retraites/cracovie/", "offres/ski-chalet-groupe/":"fr/inspiration/neige-et-montagne/", "voyageurs/":"fr/"
};
for (const [old, now] of Object.entries(LEGACY)) {
  const file = path.join(OUT, old, "index.html");
  if (fs.existsSync(file) || !fs.existsSync(path.join(OUT, now, "index.html"))) continue;
  const to = SITE_URL + now, lg = /^(en\/|$)/.test(old) || !/^fr\//.test(now) ? "en" : "fr";
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `<!doctype html><html lang="${lg}"><head><meta charset="utf-8"><title>${BRAND}</title><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"><script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script></head><body><a href="${to}">${to}</a></body></html>\n`);
  redirects++;
}
console.log("redirects:", redirects);

const today = new Date().toISOString().slice(0, 10);
const urls = [...new Set(sitemap.map(x => x.split("|")[0]))].flatMap(key => isBlogKey(key) ? [`  <url>
    <loc>${abs(key, "en")}</loc>
    <lastmod>${key === "blog" ? today : (postOf(key).updated || postOf(key).date)}</lastmod>
  </url>`] : ["fr", "en"].map(lg => `  <url>
    <loc>${abs(key, lg)}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="fr" href="${abs(key, "fr")}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${abs(key, "en")}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(key, "en")}"/>
  </url>`));
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`);
/* IndexNow (Bing, Yandex…): key file at the site root, read from source/indexnow-key.txt. Works on any domain. */
{ const kf = path.join(SRC, "indexnow-key.txt");
  if (fs.existsSync(kf)) { const key = fs.readFileSync(kf, "utf8").trim(); fs.writeFileSync(path.join(OUT, key + ".txt"), key); } }
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
console.log(`built ${count} pages + 404 → ${OUT} (${SITE_URL})`);
