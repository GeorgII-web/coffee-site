---
name: design-style
description: Visual style of the MIJOTA coffee site - elite dark espresso / ivory / champagne-gold look, fonts, light and dark theme, layout and component patterns. Use for any new section, component, colour or layout change.
---

# Design and style

## Look

"Elite and expensive": calm, lots of space, thin gold lines, spaced capitals for small labels, serif headings.
Content is MIJOTA's own; the roastery is in Heidelberg-Rohrbach, Saturday market on the football field
(Bolzplatz / Kerweplatz, Achim-von-Arnim-Straße).

## Colours (style.css variables, never raw hex in components)

| Variable | Dark (default) | Light |
|---|---|---|
| `--bg` / `--bg-alt` / `--surface` | espresso black #0e0c0a / #16120f / #1c1713 | ivory #f7f2ea / … |
| `--ink` / `--muted` | #efe7da / #a1968a | dark brown / … |
| `--brand` | champagne gold #c8a96a | #a5843f |
| `--brand-hover` | brighter gold #e2c88f | deeper gold #84652a |
| `--accent` / `--accent-hover` | steel blue #8fb8cc / #bcd8e6 | #2e6a87 / #1c4a61 |
| `--link` / `--link-hover` | = accent: all text links | (inherits from dark block) |
| `--line` | gold at 20 % | |

Also `--open`, `--closed`, `--shadow` (a colour: use as `0 14px 34px var(--shadow)`), `--floor-shadow`,
`--radius: 2px`, `--max: 1100px` (both in `:root`, not in the light block).

Gold (`--brand`) is for navigation, tabs, buttons, eyebrows and lines; blue (`--accent`) is for text links and key
figures: About stats, menu prices, cart total. Keep the two apart so links never look like tabs. Blue never goes
on a gold surface (market badge, gold buttons, add-to-bag prices stay as they are). Text links are `--link`, with
`--link-hover` on hover; `.map-link` also gets a faint blue underline.

## Type

Cormorant Garamond (headings, prices in the cart), Inter (body, 300 for leads), Jost (wordmark). Self-hosted in
`fonts/`; a new weight or font must be downloaded there, never linked from Google.

Wordmark: `MIJOT<span class="wm-lambda"></span>`; the Λ is drawn with a clip-path (rule in `style.css`).

## Theme

Follows the system (`prefers-color-scheme`), also live. The toggle overrides it only for the visit
(`sessionStorage`). Set before first paint by the inline script in the template `<head>`.

## Patterns

- Section: `<section class="section">`; children are centred by `.section > * { max-width; margin: auto }`, so a
  child must never set `margin: 0` shorthand (use `margin-top` / `margin-bottom`).
- Every `.section` has `scroll-margin-top: 4.6rem` so a menu jump stops below the sticky nav (73 px high). Shop
  (`#beans`) has a small top padding and needs it most; keep it if the nav gets taller.
- Sections alternate background: plain, `alt`, plain… (beans, menu alt, origins, about alt, visit). Keep it when
  adding or moving a section.
- Small label above a heading: `.eyebrow`; heading `h2` gets a short gold line; lead `.section-lead`.
- Buttons: `.btn.primary` (gold fill), `.btn.ghost` (gold outline), `.btn.small` (gold fill, the add-to-bag
  button). Hover never swaps the two looks (side by side they would look the same): filled buttons take
  `--brand-hover` and lift 1 px; ghost gets a 14 % gold tint plus `--brand-hover` border and text. A disabled button
  does not react.
- Round icon buttons (theme toggle, close ×): 1 px `--line` border that turns `--brand` on hover.
- Icons in buttons: an inline line SVG `<svg class="icon" viewBox="0 0 24 24">` before the text (stroke
  `currentColor`, no fill); `.btn:has(.icon)` lays it out. Bag icon on "Shop beans", add-to-bag and "Choose a coffee", cup on "Taste it",
  clipboard on Checkout, paper plane on the order button, check on the final Close.
- Hero buttons: `hero.shop` and `hero.taste` (links to the market section). Keep both labels short so they fit side
  by side on a 390 px phone (phones get tighter padding and letter-spacing).
- Find us cards (`.visit-card`): a gold line icon top right (`.visit-icon`, inline SVG in `index.html`, viewBox
  0 0 24 24, stroke only): drum roaster for the roastery, market stall for the Saturday market.
- Next market badge (`#marketNext`, under the market lead): solid gold pill (dark text, soft gold shadow, the day
  count as a big serif `<b>` with lining numerals) with a calendar icon, "today" / "tomorrow" /
  "in N days · date", counted in Europe/Berlin time by `script.js`; solid green (`--open`) on Saturday. Saturday shows
  "today" until 13:00 (`MARKET_CLOSES` in `script.js`), then "in 7 days".
- Market intro (`.market-intro`): text left, `.market-art` right: an inline SVG line drawing of the market stall
  (striped awning, MIJOTA sign, espresso machine, cups, pour-over, football on the grass), gold stroke and
  `.tint` fills at 14 % gold. On phones it sits centred under the text, 240 px wide at most.
- About art (`.about-art`, under the About text): an inline SVG line drawing of the roastery in the same style as
  the market stall (shares its CSS): drum roaster with hopper, chimney with steam, front door and gauge, cooling tray,
  MIJOTA plaque on the base, control box, a bean sack. Centred on phones, 240 px wide at most.
- About title: a coffee branch icon after the text (`.title-icon`, 0.82 em, same line style); reuse the class for
  another section title.
- Buttons over a bag (zoomed view) use the bag's own colours, not gold: see the `coffee-packs` skill.
- Main menu: Shop (`#beans`), Market (`#menu`, the Saturday market), Origins, About us, Find us (`#visit`). The
  section headings use the same `nav.*` texts, so menu and headings always match; only Market keeps its slogan
  heading (`menu.title`) under the "Saturday market" eyebrow. Menu items are one or
  two short words each. Only Shop and Market start with a gold `.nav-icon` (bag, stall: the same drawings as in
  the sections); the other items stay text only (owner's choice). From 761 to 959 px the icons are hidden and the menu is tighter so the French
  labels fit on one line; phones show the icons in the dropdown. Check all three languages after a label change.
- Language switch and theme toggle form one settings group (`.nav-tools`, .5 rem apart) with extra space before it
  (2.4 + 1.2 rem desktop, 1.2 + .6 rem tablet), in both `index.html` and `page.html`.
- Hero art: a collage (`.collage` in `index.html`): a random bag (block `heroBags` renders every bag front, turned
  -22deg, not clickable, the first visible; an inline script right after them picks one before the first paint), the
  cup in front of it on the right and four `.bean`s. The cup is an inline SVG (porcelain gradients, crema, blurred
  shadows; its ids start with `cup`), the steam paths use `currentColor` = `--ink`. No image files. On phones (≤ 760 px) it sits under the buttons at `zoom: .72`.
  Keep it about 320 px high so the bags below still peek into the first screen.
- Overlays (`.pack-modal`, `.cart`, `.notice`) need `[hidden] { display: none; }` and a fade / slide via a class.
- Check both themes and a 760 px wide mobile view after any visual change; screenshots to `var/`.
