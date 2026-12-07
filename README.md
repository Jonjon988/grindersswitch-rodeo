# grindersswitch.rodeo

Static website for the Grinders Switch Rodeo. Plain HTML and CSS, no JavaScript and no outside requests. Hosted free on Cloudflare (Worker static files), with DNS on Cloudflare. The Zoho mail records are never touched.

## Build, test, preview

```
python -E -P scripts/photos.py     # only when photos change: makes WebP sizes in src/img, blurs plates, strips camera data
node scripts/build.mjs             # writes dist/
node --test tests/site.test.mjs    # titles, headings, links, alt text, structured data, sitemap, no em dashes, no EXIF
node scripts/serve.mjs 3210        # local test copy at http://localhost:3210
```

## Where things live

- `src/site.mjs`: dates, venue, phone, email addresses and the Facebook link. Start times and the street address go here once they're set.
- `src/pages/*.html`: one file per page. The JSON comment at the top sets the title, description and URL.
- `src/static/`: CSS and icons, copied as-is.
- `src/files/`: the 2-page sponsor PDF (the budget page from the Desktop\GSR copy is left out).
- `scripts/photos.py`: lists every photo, its crop and its blur boxes.
- The 2027 flyer comes from `Desktop\GSR\Flyers`. `photos.py` makes its web sizes and the download copy in `src/files/`.
- `scripts/flyer_logo.py` puts the round logo (`Desktop\GSR\Grinders Switch Rodeo logo.png`) on the flyer in place of the old horseshoe and saves a new flyer file; the original is left alone.
- `scripts/scholarship_photo.py` crops the 2026 scholarship photo to just Rhyleigh Vaine (no other people, no sign); the original stays in `Desktop\GSR\Website photos\Scholarship`.
- `scripts/icons.py` makes the header logo and icons from the same logo file. Run order: flyer_logo, icons, photos.
- `scripts/sponsor_logos.py` makes the sponsor banner logos (`src/img/sponsor-logo-<key>.webp` and `sponsor-logos.json`) from the files hand-picked into `Desktop\GSR\Sponsor logos\use`, named by each sponsor's `logo` key in `src/site.mjs`. Downloaded originals stay in `Sponsor logos\originals`. Only use a real logo: when a sponsor's only picture is a photo of food, a building or people, leave it out and the banner shows the name instead.

## Hosting and deploying (only after the owner approves a change)

- The site is a Cloudflare Worker named `grindersswitch-rodeo` (static files only, see `wrangler.jsonc`) in the owner's Cloudflare account. DNS for grindersswitch.rodeo is on Cloudflare too; the domain is still registered at GoDaddy.
- Deploy: `node scripts/build.mjs`, `node --test tests/site.test.mjs`, then `npx wrangler deploy`.
- www redirects to the bare domain with a Cloudflare Redirect Rule; Always Use HTTPS is on.
- Mail is Zoho. The MX, SPF (including the two `dc-8e814c8572._spfm` helper records), DKIM (`zmail._domainkey`) and DMARC records were copied from GoDaddy unchanged. Never change them.
- GitHub (Jonjon988/grindersswitch-rodeo) holds the source; its workflow only builds and runs the tests.
