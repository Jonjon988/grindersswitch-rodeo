// Checks the built site in dist/. Run: node scripts/build.mjs && node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const pages = htmlFiles.map((f) => ({ f: f.slice(DIST.length).replace(/\\/g, "/"), html: readFileSync(f, "utf8") }));
const one = (html, re) => (html.match(re) || [])[1];
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");

test("every page has a unique title under 61 characters and a description of 70 to 165", () => {
  const titles = new Set();
  for (const { f, html } of pages) {
    const t = one(html, /<title>([^<]*)<\/title>/);
    const d = one(html, /<meta name="description" content="([^"]*)"/);
    assert.ok(t && t.length <= 60, `${f} title "${t}" (${t?.length})`);
    assert.ok(!titles.has(t), `${f} duplicate title`);
    titles.add(t);
    assert.ok(d && d.length >= 70 && d.length <= 165, `${f} description length ${d?.length}`);
  }
});

test("every page has exactly one h1 and headings do not skip levels", () => {
  for (const { f, html } of pages) {
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, f);
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    levels.forEach((l, i) => i && assert.ok(l <= levels[i - 1] + 1, `${f} jumps from h${levels[i - 1]} to h${l}`));
  }
});

test("indexable pages have a canonical https URL and the 404 page is noindex", () => {
  for (const { f, html } of pages) {
    if (f === "/404.html") {
      assert.match(html, /<meta name="robots" content="noindex">/);
      continue;
    }
    const c = one(html, /<link rel="canonical" href="([^"]+)"/);
    const expected = "https://grindersswitch.rodeo" + f.replace(/index\.html$/, "");
    assert.equal(c, expected, f);
  }
});

test("every image has alt text and a width and height", () => {
  for (const { f, html } of pages) {
    for (const img of html.match(/<img [^>]*>/g) || []) {
      assert.match(img, / alt="/, `${f}: ${img}`);
      assert.match(img, / width="\d+" height="\d+"/, `${f}: ${img}`);
      if (!img.includes('alt=""')) assert.ok(one(img, /alt="([^"]*)"/).length > 15, `${f}: short alt ${img}`);
    }
  }
});

test("every internal link, image and srcset entry points to a file that exists", () => {
  const resolve = (u) => {
    const p = u.split(/[?#]/)[0];
    if (p === "" || p === "/") return join(DIST, "index.html");
    return p.endsWith("/") ? join(DIST, p, "index.html") : join(DIST, p);
  };
  for (const { f, html } of pages) {
    const refs = [
      ...[...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)].flatMap((m) => m[1].split(",").map((s) => s.trim().split(" ")[0])),
    ];
    for (const r of refs) assert.ok(existsSync(resolve(r)), `${f} links to missing ${r}`);
  }
});

test("mail and phone links use the rodeo's addresses", () => {
  const allowed = ["info", "sponsor", "vendor", "queens", "volunteer"].map((n) => `${n}@grindersswitch.rodeo`);
  for (const { f, html } of pages) {
    for (const m of html.matchAll(/href="mailto:([^"?]+)/g)) assert.ok(allowed.includes(m[1]), `${f} ${m[1]}`);
    for (const m of html.matchAll(/href="tel:([^"]+)/g)) assert.equal(m[1], "+19316233339", f);
  }
});

test("structured data parses and the events have what Google asks for", () => {
  for (const { f, html } of pages) {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.equal(blocks.length, 1, f);
    const ld = JSON.parse(blocks[0][1]);
    const graph = ld["@graph"];
    assert.ok(graph.some((n) => n["@type"] === "Organization"), `${f} organization`);
    for (const e of graph.filter((n) => n["@type"] === "Event")) {
      for (const k of ["name", "startDate", "location", "eventStatus", "eventAttendanceMode", "image", "description", "organizer"]) assert.ok(e[k], `${f} event missing ${k}`);
      assert.match(e.startDate, /^2027-04-0[23]/);
      assert.equal(e.location.address.addressLocality, "Bon Aqua");
    }
  }
  const visit = pages.find((p) => p.f === "/visit/index.html").html;
  assert.equal((JSON.parse(one(visit, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/))["@graph"]).filter((n) => n["@type"] === "Event").length, 2);
});

test("the front page leaves the dates and the church to the flyer", () => {
  const home = pages.find((p) => p.f === "/index.html").html;
  const text = home.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  assert.doesNotMatch(text, /2027|April [23]|Cross Roads|Cowboy Church/i);
  assert.ok(!home.includes('"@type":"Event"'), "no event data on the front page");
});

test("sitemap lists every indexable page and robots.txt points to it", () => {
  const sm = readFileSync(join(DIST, "sitemap.xml"), "utf8");
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
  const expected = pages.filter((p) => p.f !== "/404.html").map((p) => "https://grindersswitch.rodeo" + p.f.replace(/index\.html$/, "")).sort();
  assert.deepEqual(locs, expected);
  assert.match(readFileSync(join(DIST, "robots.txt"), "utf8"), /Sitemap: https:\/\/grindersswitch\.rodeo\/sitemap\.xml/);
  assert.ok(!existsSync(join(DIST, "CNAME")), "no GitHub Pages CNAME file: the site is on Cloudflare");
  assert.ok(!existsSync(join(DIST, "flyers")), "no Flyers page: the flyer is on the front page");
  assert.match(readFileSync(join(DIST, "_redirects"), "utf8"), /^\/flyers\/ \/ 301$/m);
  for (const { f, html } of pages) assert.ok(!html.includes("href=\"/flyers"), `${f} still links to /flyers/`);
});

test("the Store menu link goes to the Printify store on our own domain, and the old /store/ page forwards there", () => {
  const storeUrl = "https://store.grindersswitch.rodeo/";
  for (const { f, html } of pages) {
    const nav = one(html, /<nav class="site-nav"[^>]*>([\s\S]*?)<\/nav>/);
    assert.match(nav, /<a href="\/gallery\/"[^>]*>Gallery<\/a><a href="https:\/\/store\.grindersswitch\.rodeo\/">Store<\/a><a href="\/about\/"/, `${f} menu`);
  }
  assert.ok(!existsSync(join(DIST, "store")), "no Store page: the menu goes straight to the store");
  const redirects = readFileSync(join(DIST, "_redirects"), "utf8");
  assert.match(redirects, new RegExp(`^/store/ ${storeUrl} 301$`, "m"));
  assert.match(redirects, new RegExp(`^/store ${storeUrl} 301$`, "m"));
});

test("page text has no em dashes and no leftover template tokens", () => {
  for (const { f, html } of pages) {
    assert.ok(!/—|&mdash;/.test(html), `${f} has an em dash`);
    assert.ok(!/\{\{/.test(html), `${f} has an unfilled token`);
    // The rodeo is not a legal nonprofit, so the site must not say it is one.
    assert.ok(!/non-?profit|not-for-profit|charity|501\(c\)|tax[- ]deductible/i.test(html), `${f} calls the rodeo a nonprofit or charity`);
  }
});

test("photos carry no camera or GPS data, and the page weight stays small", () => {
  for (const f of files.filter((f) => /\.(webp|jpg)$/.test(f))) {
    const b = readFileSync(f);
    assert.ok(!b.includes(Buffer.from("Exif")), `${f} has EXIF`);
    assert.ok(!b.includes(Buffer.from("GPS")), `${f} has GPS`);
  }
  // HTML + CSS of the home page, before images
  const weight = statSync(join(DIST, "index.html")).size + statSync(join(DIST, "site.css")).size;
  assert.ok(weight < 40_000, `home HTML+CSS is ${weight} bytes`);
});

test("the sponsor PDF is the two-page version without the budget", () => {
  const pdf = readFileSync(join(DIST, "files", "grinders-switch-rodeo-sponsorship-2027.pdf"), "latin1");
  assert.equal((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length, 2);
});

test("the 2026 sponsors are all listed, and every sponsor link is https and marked sponsored", async () => {
  const { sponsors2026 } = await import("../src/site.mjs");
  const html = readFileSync(join(DIST, "sponsors", "index.html"), "utf8");
  assert.equal(sponsors2026.length, 29);
  const items = html.match(/<li class="banner/g) || [];
  assert.equal(items.length, 29);
  const { sponsorKinds } = await import("../src/site.mjs");
  for (const s of sponsors2026) assert.ok(sponsorKinds.some((k) => k.key === s.kind), `${s.name} has no group`);
  for (const s of sponsors2026) if (s.url) assert.match(s.url, /^https:\/\//, s.name);
  const links = html.match(/<h4><a [^>]*>/g) || [];
  assert.equal(links.length, sponsors2026.filter((s) => s.url).length, "every sponsor with a url is linked");
  for (const a of links) assert.match(a, /rel="sponsored noopener"/);
  for (const s of sponsors2026.filter((s) => s.logo)) assert.ok(html.includes(`/img/sponsor-logo-${s.logo}.webp`), `${s.name} logo shown`);
});
