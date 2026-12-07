// Builds the static site into dist/.  Run: node scripts/build.mjs
// Each page in src/pages starts with a JSON block in an HTML comment (title, description, path, ...).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, cpSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { site, contacts, eventNights, sponsors, sponsorLevels, sponsors2026, sponsorKinds, store } from "../src/site.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "dist");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (p) => site.url + p.replace(/^\//, "");
const ratios = JSON.parse(readFileSync(join(SRC, "img", "ratios.json"), "utf8"));

function readPages() {
  return readdirSync(join(SRC, "pages"))
    .filter((f) => f.endsWith(".html"))
    .map((f) => {
      const raw = readFileSync(join(SRC, "pages", f), "utf8");
      const m = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
      if (!m) throw new Error(`${f}: missing front matter`);
      return { file: f, ...JSON.parse(m[1]), body: raw.slice(m[0].length) };
    })
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

// Fill {{tokens}} used inside page bodies.
function fill(html) {
  const contactList = contacts
    .map((c) => `<li><span class="c-label">${esc(c.label)}</span> <a href="mailto:${c.email}">${c.email}</a></li>`)
    .join("\n        ");
  return html
    .replace(/\{\{sponsorList\}\}/g, () => sponsorList())
    .replace(/\{\{sponsors2026\}\}/g, () => sponsorWall(sponsors2026))
    .replace(/\{\{sponsorCount2026\}\}/g, String(sponsors2026.length))
    .replace(/\{\{storeProducts\}\}/g, () => storeProducts())
    .replace(/\{\{contactList\}\}/g, `<ul class="contact-list">\n        ${contactList}\n      </ul>`)
    .replace(/\{\{phone\}\}/g, `<a href="tel:+1${site.phone.replace(/\D/g, "")}">${site.phone}</a>`)
    .replace(/\{\{facebook\}\}/g, site.facebook)
    .replace(/\{\{tagline\}\}/g, site.tagline)
    .replace(/\{\{sponsorPdf\}\}/g, site.sponsorPdf);
}

// Rodeo store products from the Printify Pop-Up Store. Each card links to that product's checkout page.
// With no products yet it shows a "Coming soon" note.
function storeProducts() {
  if (!store.products.length) {
    return `<div class="wrap narrow center">
    <h2>Coming soon</h2>
    <p>Rodeo shirts, hoodies and hats are on the way. To ask about an order, email <a href="mailto:info@grindersswitch.rodeo">info@grindersswitch.rodeo</a>.</p>
  </div>`;
  }
  for (const p of store.products) {
    if (!/^https:\/\//.test(p.url || "")) throw new Error(`store product ${p.name} needs an https url`);
    if (typeof p.price !== "number") throw new Error(`store product ${p.name} needs a price`);
  }
  const cards = store.products
    .map((p) => `      <li class="product">
        <a class="product-img" href="${esc(p.url)}" rel="noopener">{{img ${p.image}|480,960|${p.alt || p.name}|(min-width: 980px) 340px, (min-width: 640px) 45vw, 100vw}}</a>
        <h3>${esc(p.name)}</h3>
        <p class="price">$${p.price.toFixed(2)}</p>${p.colors ? `\n        <p class="small">${esc(p.colors)}</p>` : ""}
        <a class="btn" href="${esc(p.url)}" rel="noopener">Buy now</a>
      </li>`)
    .join("\n");
  const all = store.url ? `\n    <p class="center"><a class="btn btn-outline" href="${esc(store.url)}" rel="noopener">See the whole store</a></p>` : "";
  return `<div class="wrap">
    <h2 class="center">Rodeo gear</h2>
    <ul class="products">
${cards}
    </ul>${all}
    <p class="center small">Made to order and shipped to you by our print partner, Printify. Checkout happens on Printify's secure store.</p>
  </div>`;
}

// Sponsor names grouped by package level. Until a sponsor is confirmed this shows a short note instead.
function sponsorList() {
  const known = new Set(sponsorLevels.map((l) => l.key));
  for (const s of sponsors) if (!known.has(s.level)) throw new Error(`sponsor ${s.name}: unknown level ${s.level}`);
  if (!sponsors.length) {
    return `<p class="center lede">Our 2027 sponsors will be listed here as they sign on. Want your name here? <a href="/sponsor/">See the sponsor packages</a>.</p>`;
  }
  return sponsorLevels
    .map((l) => {
      const names = sponsors.filter((s) => s.level === l.key).sort((a, b) => a.name.localeCompare(b.name));
      if (!names.length) return "";
      const items = names
        .map((s) => `<li>${s.url ? `<a href="${esc(s.url)}" rel="sponsored noopener">${esc(s.name)}</a>` : esc(s.name)}</li>`)
        .join("\n          ");
      return `<div class="sponsor-level">
        <h3>${esc(l.label)}</h3>
        <ul class="sponsor-names">
          ${items}
        </ul>
      </div>`;
    })
    .filter(Boolean)
    .join("\n      ");
}

// A past year's sponsors as a wall of arena banners, grouped by kind of business, A to Z in each group.
// The name links to their website or Facebook page; the whole banner is clickable.
function sponsorWall(list) {
  if (!list.length) return "";
  const NL = String.fromCharCode(10);
  const logos = JSON.parse(readFileSync(join(SRC, "img", "sponsor-logos.json"), "utf8"));
  for (const s of list) if (!sponsorKinds.some((k) => k.key === s.kind)) throw new Error(`sponsor ${s.name} has no known kind`);
  return sponsorKinds
    .map((k) => {
      const group = list.filter((s) => s.kind === k.key).sort((a, b) => a.name.localeCompare(b.name));
      if (!group.length) return "";
      const items = group
        .map((s) => {
          const fb = s.url && /facebook\.com/.test(s.url);
          const name = s.url ? `<a href="${esc(s.url)}" rel="sponsored noopener">${esc(s.name)}</a>` : esc(s.name);
          const tag = s.url ? `<span class="banner-tag">${fb ? "Facebook page" : "Website"}</span>` : "";
          const lg = s.logo && logos[s.logo];
          if (s.logo && !lg) throw new Error(`sponsor ${s.name}: no logo file for ${s.logo} (run scripts/sponsor_logos.py)`);
          const logo = lg
            ? `<div class="banner-logo${lg.dark ? " dark" : ""}"><img src="/img/sponsor-logo-${s.logo}.webp" width="${lg.w}" height="${lg.h}" alt="${esc(s.name)} logo" loading="lazy" decoding="async"></div>`
            : "";
          // No logo: the name itself fills the logo spot, set big like a sign, so every banner has the same shape.
          const head = lg ? `${logo}<h4>${name}</h4>` : `<div class="banner-logo banner-word"><h4>${name}</h4></div>`;
          return `          <li class="banner${s.url ? " has-link" : ""}${lg ? " has-logo" : ""}">${head}<p>${esc(s.about || "Thank you for backing our first rodeo.")}</p>${tag}</li>`;
        })
        .join(NL);
      return `<div class="banner-group">
        <h3 class="banner-head">${esc(k.label)} <span class="count">${group.length}</span></h3>
        <ul class="banners">${NL}${items}${NL}        </ul>
      </div>`;
    })
    .filter(Boolean)
    .join(NL + "      ");
}

// Gallery tile: {{gal slug|alt}} links to the largest size of the photo.
function gallery(html) {
  const files = readdirSync(join(SRC, "img"));
  return html.replace(/\{\{gal ([^|}]+)\|([^}]+)\}\}/g, (_, slug, alt) => {
    const widths = files.map((f) => f.match(new RegExp(`^${slug}-(\\d+)\\.webp$`))).filter(Boolean).map((m) => Number(m[1])).sort((a, b) => a - b);
    if (!widths.length) throw new Error(`no photo named ${slug}`);
    const big = widths[widths.length - 1];
    return `<a class="gal-item" href="/img/${slug}-${big}.webp">{{img ${slug}|${widths.slice(0, 2).join(",")}|${alt}|(min-width: 900px) 360px, 50vw}}</a>`;
  });
}

// <picture>-free responsive image: {{img slug|w1,w2|alt|sizes|class}}
function images(html) {
  return html.replace(/\{\{img ([^|}]+)\|([^|}]+)\|([^|}]+)\|([^|}]+)(?:\|([^}]*))?\}\}/g, (_, slug, ws, alt, sizes, cls) => {
    const widths = ws.split(",").map(Number);
    const srcset = widths.map((w) => `/img/${slug}-${w}.webp ${w}w`).join(", ");
    const ratio = ratios[slug];
    if (!ratio) throw new Error(`no photo named ${slug}`);
    const w = widths[widths.length - 1];
    const h = Math.round(w * ratio);
    const lazy = cls && cls.includes("eager") ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
    return `<img src="/img/${slug}-${widths[0]}.webp" srcset="${srcset}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${lazy}${cls ? ` class="${cls.replace("eager", "").trim()}"` : ""}>`;
  });
}

function orgLd() {
  return {
    "@type": "Organization",
    "@id": abs("/#org"),
    name: site.name,
    url: site.url,
    description: "Nonprofit rodeo in Hickman County, Tennessee, that raises money for an agricultural scholarship for local students.",
    slogan: site.tagline,
    email: "info@grindersswitch.rodeo",
    telephone: "+1-" + site.phone,
    logo: abs("/img/logo.png"),
    sameAs: [site.facebook],
    contactPoint: contacts.map((c) => ({ "@type": "ContactPoint", contactType: c.label, email: c.email })),
  };
}

function eventLd() {
  return eventNights.map((n) => ({
    "@type": "Event",
    "@id": abs(`/#event-${n.date}`),
    name: `Grinders Switch Rodeo ${n.label}`,
    description: "Two nights of rodeo at Cross Roads Cowboy Church in Bon Aqua, Tennessee. A nonprofit rodeo that supports an agricultural scholarship for Hickman County students.",
    startDate: n.start,
    ...(n.end ? { endDate: n.end } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    image: [abs("/files/grinders-switch-rodeo-flyer-2027.jpg"), abs("/img/share-card.jpg"), abs("/img/flag-rider-1920.webp")],
    location: {
      "@type": "Place",
      name: site.venue.name,
      address: { "@type": "PostalAddress", ...site.venue.address },
    },
    organizer: { "@id": abs("/#org") },
    url: abs("/visit/"),
  }));
}

function breadcrumbLd(page) {
  if (page.path === "/") return null;
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: page.nav || page.h1, item: abs(page.path) },
    ],
  };
}

function layout(page, pages) {
  const url = abs(page.path);
  const graph = [orgLd(), ...(page.events ? eventLd() : []), breadcrumbLd(page)].filter(Boolean);
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  const nav = pages
    .filter((p) => p.nav)
    .map((p) => `<a href="${p.path}"${p.path === page.path ? ' aria-current="page"' : ""}>${esc(p.nav)}</a>`)
    .join("");
  const body = images(gallery(fill(page.body)));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#111111">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/site.css?v=${site.cssVersion}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(page.ogTitle || page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${abs("/img/share-card.jpg")}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A rider carries the American flag around the arena at the 2026 Grinders Switch Rodeo">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${ld}</script>
</head>
<body${page.bodyClass ? ` class="${page.bodyClass}"` : ""}>
<div class="bg-photo" aria-hidden="true"><img src="/img/${site.background}-1280.webp" srcset="/img/${site.background}-640.webp 640w, /img/${site.background}-1280.webp 1280w, /img/${site.background}-1920.webp 1920w" sizes="100vw" width="1920" height="1280" alt="" fetchpriority="high"></div>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/" aria-label="Grinders Switch Rodeo home">
      <img src="/img/logo-badge-140.webp" srcset="/img/logo-badge-140.webp 140w, /img/logo-badge-360.webp 360w" sizes="56px" width="140" height="140" alt="">
      <span>Grinders Switch <b>Rodeo</b></span>
    </a>
    <nav class="site-nav" aria-label="Main">${nav}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <p class="footer-name">Grinders Switch Rodeo</p>
      <p>${esc(site.tagline)}</p>
      <p>Hickman County, Tennessee</p>
    </div>
    <div>
      <p class="footer-head">Contact</p>
      <ul class="footer-list">
        ${contacts.map((c) => `<li><a href="mailto:${c.email}">${c.email}</a></li>`).join("\n        ")}
        <li><a href="tel:+1${site.phone.replace(/\D/g, "")}">${site.phone}</a></li>
      </ul>
    </div>
    <div>
      <p class="footer-head">Follow</p>
      <ul class="footer-list">
        <li><a href="${site.facebook}" rel="noopener">Grinders Switch Rodeo on Facebook</a></li>
        <li><a href="/sponsors/">Thank you to our sponsors</a></li>
      </ul>
      <p class="small">A nonprofit community rodeo in Hickman County, Tennessee.</p>
    </div>
  </div>
  <p class="wrap copyright">&copy; ${site.year} Grinders Switch Rodeo. Arena photos by Creative Images by Jennifer.</p>
</footer>
</body>
</html>
`;
}

function build() {
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  cpSync(join(SRC, "static"), DIST, { recursive: true });
  cpSync(join(SRC, "img"), join(DIST, "img"), { recursive: true, filter: (f) => !f.endsWith("ratios.json") && !f.endsWith("sponsor-logos.json") });
  if (existsSync(join(SRC, "files"))) cpSync(join(SRC, "files"), join(DIST, "files"), { recursive: true });

  const pages = readPages();
  for (const page of pages) {
    const out = page.path === "/404" ? join(DIST, "404.html") : join(DIST, page.path, "index.html");
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, layout(page, pages));
  }

  const today = new Date().toISOString().slice(0, 10);
  const urls = pages
    .filter((p) => !p.noindex)
    .map((p) => `  <url><loc>${abs(p.path)}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n");
  writeFileSync(
    join(DIST, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap.xml")}\n`);
  // Cloudflare redirects: the old Flyers page was folded into the front page.
  writeFileSync(join(DIST, "_redirects"), "/flyers/ / 301\n/flyers / 301\n");
  console.log(`Built ${pages.length} pages into dist/`);
}

build();
