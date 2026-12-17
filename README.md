# Ember & Bean — coffee site

Static one-page site for a small coffee roaster and café: hero, menu tabs, bean shop cards with a small
localStorage cart, about, opening hours with an "open now" badge, newsletter form.

The coffee bags in the Beans section are generated from `data/packs.json` (no images: the pouch, front sticker
and back label are HTML + CSS in `packs.css`). Build, then serve:

```sh
node scripts/build.mjs          # writes _site/
python3 -m http.server 8080 -d _site
```

A pack needs `id`, `color` (bag), `ink` (print), `country`, `name`, `process`, `roasted` (`YYYY-MM-DD`), `weight`
(g) and `price` (€); optional `lot`, `region`, `farm`, `variety`, `altitude`, `tags`, `taste`, `bestBefore`
(default: roasted + 1 year). Price per kg is computed. `brand` and `labels` set the print text on every bag.

Files: `index.html` (template with the `<!-- packs -->` marker), `style.css`, `packs.css`, `script.js`,
`scripts/build.mjs`.

## Deploy

Every push to `main` deploys to GitHub Pages (`.github/workflows/pages.yml`); manual run from the Actions tab.
One-time setup: Settings → Pages → Source: **GitHub Actions**.
