---
name: site-build
description: Build, serve and deploy the MIJOTA coffee site; how the template build works and how to debug "buttons don't work" in the browser. Use for build errors, local preview, GitHub Pages deploy, or the project layout.
---

# Build, serve, deploy

## Commands

```sh
node scripts/build.mjs                      # writes _site/ (en at root, de/ and fr/, legal pages per language)
python3 -m http.server 8765 -d _site        # local preview: http://localhost:8765/
```

The build prints a warning listing every `data/legal.json` value that still starts with `TODO`.

Deploy: `.github/workflows/pages.yml` runs the same build on every push to `main` and publishes `_site/` to GitHub
Pages. A push is a public release: only on the owner's ask.

## How the build works

- `index.html` (home) and `page.html` (legal pages) are templates, filled once per language from `i18n/<lang>.json`.
- `{{a.b}}` = escaped text by key path; `{{root}}` = path to the site root; `{{lang}}` = language code.
- `{{{name}}}` = HTML block generated in `build.mjs` (`langSwitch`, `packs`, `heroBags`, `origins`,
  `menuLists`, `legalLinks`, `checkoutAccept`, `jsTexts`, …). An unknown block or missing text **fails the build** on purpose.
- Template comments must not contain brace placeholders: the build validates them too.
- `en` goes to `_site/`, other languages to `_site/<lang>/`; legal pages to `<lang dir><page>/index.html`.
- Runtime texts reach the scripts as `window.I18N` (block `jsTexts`); add a key there when JS needs a new text.
- Copied as-is: `style.css`, `packs.css`, `common.js`, `script.js`, `favicon.svg`, `world.svg`, `fonts/`. A new static file
  must be added to the copy list at the end of `build.mjs`.

## Debugging in the browser

- "Nothing works" is almost always the raw template opened instead of the built page: `window.I18N = {{{jsTexts}}}`
  is a syntax error there, so every script stops. Open `http://localhost:8765/` and hard-reload (Ctrl+F5).
- `common.js` and `script.js` share top-level names (`T`, …): a top-level `const` declared in both breaks the page.
  Run `node --check common.js && node --check script.js` after editing them.
- The local server lets the browser cache CSS and JS: after a rebuild a test can run against the old `packs.css`.
  In Playwright turn the cache off first (CDP `Network.setCacheDisabled`); in a normal browser hard-reload.
- Check with Playwright: page errors, `document.elementFromPoint` on buttons (an invisible overlay blocks clicks),
  and that no request leaves `localhost`.
- An element with the `hidden` attribute that also gets `display: flex|grid` from CSS stays visible: every such
  component needs a `[hidden] { display: none; }` rule (modal, cart, notice already have it).
