# Ember & Bean — coffee site

Static one-page site for a small coffee roaster and café: hero, menu tabs, bean shop cards with a small
localStorage cart, about, opening hours with an "open now" badge, newsletter form.

No build step. Open `index.html` or serve the folder:

```sh
python3 -m http.server 8080
```

Files: `index.html`, `style.css`, `script.js`.

## Deploy

Every push to `main` deploys to GitHub Pages (`.github/workflows/pages.yml`); manual run from the Actions tab.
One-time setup: Settings → Pages → Source: **GitHub Actions**.
