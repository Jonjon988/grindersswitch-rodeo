# grindersswitch.rodeo

Static website for the Grinders Switch Rodeo. Plain HTML and CSS, no JavaScript and no outside requests. It's meant to be hosted free on GitHub Pages, with DNS staying at GoDaddy. The Zoho mail records are never touched.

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

## Deploying (only after the owner approves)

1. Create the public repo, push, and publish `dist/` with GitHub Pages using the custom domain `grindersswitch.rodeo`.
2. At GoDaddy DNS, change only the website records. Point `@` A records to 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153, and make `www` a CNAME to `<user>.github.io`. Leave MX, SPF, DKIM and every other TXT record alone.
3. Turn on Enforce HTTPS in Pages once the certificate is issued.
