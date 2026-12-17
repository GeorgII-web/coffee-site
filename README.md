# MIJOTA — coffee site

Static one-page site for a small coffee roaster and café in English, German and French: hero (a random bag and a coffee
cup drawn in CSS / SVG), Saturday market menu, coffee bags with a cart and a simple checkout, origins (farms on a dotted world map), about, roastery hours with an "open now" badge and the Saturday market, light / dark
theme (follows the system).

Cart and checkout: the cart is a side drawer (`localStorage` key `cart`). Checkout asks for name, phone, email and
address, needs the terms box ticked, posts the order to Formspree (`orderEndpoint` in `data/legal.json`), which emails
it to the shop, and shows an order number. Customer data is not kept in the browser.

Legal (Germany / EU): imprint, privacy policy and terms with the cancellation policy are built from
`legal/<lang>/<page>.html` into `<lang dir><page>/` with the `page.html` template; operator data, shipping costs and
delivery area are in `data/legal.json` (the build lists every value still starting with `TODO`). The German texts are
binding, the English and French pages say so. No cookies, no tracking; fonts are served from `fonts/`, so no page
loads anything from a third party. A small privacy notice shows until confirmed (`localStorage` key `notice`).
`common.js` runs on every page (theme, language menu, notice), `script.js` only on the home page.

The coffee bags in the Beans section are generated (no images: the 3D pouch, front sticker and back label are
HTML + CSS in `packs.css`). A click opens a bag full screen, turns it and zooms into its back label; hovering (or tapping) a dotted word
there explains it (`pack.hints`, `pack.glossary`). The open bag is kept in the URL (`#bag=<id>`) for sharing. Build, then serve:

```sh
node scripts/build.mjs          # writes _site/ (en), _site/de/, _site/fr/
python3 -m http.server 8080 -d _site
```

## Texts and data

- `i18n/<lang>.json`: every text of the site in one language. `en.json` is the reference: the build stops when
  another language misses a key. A new language is a new file (`i18n/it.json` → `_site/it/`).
- `data/packs.json`: `brand` (print on every bag) and the bags' language-neutral facts: `id`, `color` (bag), `ink`
  (print), `name`, `roasted` (`YYYY-MM-DD`), `weight` (g), `price` (€); optional `region`, `variety`, `altitude`,
  `bestBefore` (default: roasted + 1 year). Price per kg is computed; prices and dates use each language's format.
- The bag texts per language are in `i18n/<lang>.json` → `packs.<id>`: `country` and `process` (required), `lot`,
  `farm`, `tags`, `taste`.
- `data/menu.json`: café menu item ids and prices; the names are in `i18n/<lang>.json` → `menu.items`.

Files: `index.html` (template: double braces = a text key, triple braces = HTML the build generates), `style.css`,
`packs.css`, `script.js`, `scripts/build.mjs`.

## Deploy

Every push to `main` deploys to GitHub Pages (`.github/workflows/pages.yml`); manual run from the Actions tab.
One-time setup: Settings → Pages → Source: **GitHub Actions**.
