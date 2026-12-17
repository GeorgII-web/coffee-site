---
name: coffee-packs
description: The CSS-only 3D coffee bags of the MIJOTA site (packs.css, renderPack in build.mjs): geometry, shading, Chrome pitfalls, adding a bag, the full-screen view. Use when changing how a bag looks or turns, or adding a coffee.
---

# Coffee bags (CSS 3D, no images)

Modelled on the real MIJOTA stand-up pouches: coloured bag, flat crimped top seal with tear notches, zip, centred
"MIJOTΛ" wordmark, clear sticker with country / name band / process, back label with all details.

## Add a coffee

1. `data/packs.json` → `packs[]`: `id`, `color`, `ink` (text colour on the bag), `name`, `region`, `variety`,
   `altitude`, `roasted` (ISO date), `weight` (g), `price` (€), optional `bestBefore` (default: roasted + 1 year).
2. In each `i18n/<lang>.json` → `packs.<id>`: `country`, `lot`, `process`, `farm`, `tags[]`, `taste[]`.
3. If its process, variety, lot or tags are new words, add them to `pack.glossary` in all three languages (hover
   hints on the zoomed label; the build warns about a process without one).
4. Build; the build fails if a required field is missing. The zoomed buy button picks light or dark paper from the
   `ink` lightness on its own; the bag also joins the random hero collage.

Colours: vivid, saturated (`#f5b915`, `#ee2b24`, `#3b2a4a`). Dull colours look dirty under the shading.

## Geometry (packs.css)

- Box 280 × 296 px; all inner positions in % of it.
- `.pack-flip` has `preserve-3d`; `--depth: 76px` (bag thickness at the base), `--lean: 8.03deg`
  (= asin(38 / 272): front and back lean together and meet under the seal).
- Faces: `translateZ(±depth/2) rotateX(lean)`, origin at the bottom.
- Side gussets: wedges `polygon(50% 9%, 100% 100%, 0 100%)` at `rotateY(±90deg) translateZ(139.5px)`; flat
  bottom, straight face edges, so no gaps when turning.
- Top seal: a separate flat element (front and back halves, 30 px), with the tear-notch dents. The top has no depth.

## Pitfalls (all hit before)

- Never put `filter` on `.pack-flip`: it flattens 3D and the back shows a mirrored front. The floor shadow is a
  pseudo-element.
- The face `clip-path` path must start at y = 0; a path starting lower makes Chrome cut off the bottom of the face.
- Shading uses `mix-blend-mode: multiply` with the bag's own colour (`--tone`), never black: black looks olive.
- The bag ink variable is `--pack-ink`; `--ink` is the site text colour.
- No diagonal crease lines: they looked unnatural.
- Bags have `user-select: none`; nothing else on the page may lose text selection.

## Interaction

- Click on a bag opens it full screen (`.pack-modal`, created in `script.js`, sized by CSS `zoom` in `fitStage`) and
  turns it to the back label while `zoomToLabel` scales the stage so `.pack-label` nearly fills the screen above the
  buttons: both run together (1 s, same easing). `labelRect` measures the label's end position by applying the
  turned state for a moment without transitions. A click turns the bag back and zooms out (`zoomOut`). Close: ×,
  backdrop, Esc. There is no separate "turn" button.
- The open bag is in the URL for sharing: `#bag=<id>` (label side, the default) or `#bag=<id>&side=front`. Opening
  pushes a history entry (Back closes the bag), turning replaces it, a shared link opens the bag on load, an
  unknown id is ignored (`bagFromUrl`, `bagHash`, `popstate` in `script.js`).
- The stage has CSS `zoom`, so its transform lengths are local px (= screen px / zoom); keep that in `zoomToLabel`.
- Zoomed view buttons: the add button is print-coloured text (`--pack-ink`) on the opposite paper (`--pack-paper`:
  light under dark print, dark under light print; `paper()` in `build.mjs` from the ink's lightness), ringed in the
  bag's colours; hovered, the paper is tinted 28 % with the bag colour. `openPack` copies the three variables onto `.pack-modal-actions`. Gold (`--brand`) disappears on
  the yellow bag.
- `packFront(p, i)` in `build.mjs` is the closed bag (gussets, seal, printed front); `renderPack` and the hero
  collage (`renderHeroBags`, `.hero-bag`, one random bag shown) both use it, so a change to the front shows in both places.
- Hints on the zoomed label: `renderPack` wraps field names and known terms (process, varieties split by `, `, lot,
  tags) in `<span class="hint" data-hint>` from `pack.hints` / `pack.glossary`. `script.js` shows one `.pack-hint` box
  outside the stage (normal size) on mouse hover, or on tap; a click on a term shows its hint and does not turn the
  bag. Dotted underline only while `.zoomed`. A new process or variety needs a glossary entry in all three languages.
- The "Add to bag" button carries `data-id/name/price/weight/color/ink`; the cart reads products from these buttons and draws a
  mini pouch (`.cart-bag`: seal, wordmark line, sticker with name band) in the bag colours.
