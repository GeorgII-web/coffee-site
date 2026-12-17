---
name: texts-i18n
description: Add or change texts of the MIJOTA coffee site in i18n/en.json, de.json, fr.json; JSON format, placeholders with links, a new language. Use for any wording change, translation, or new UI text.
---

# Texts and languages

## Rules

- Every visible text is in `i18n/<lang>.json`. `en.json` is the reference: every other language must have the
  same keys and the same array lengths, or the build fails (`sameKeys` in `build.mjs`).
- Change a text in **all three** languages in the same edit. German is the binding language for legal wording.
- Language-neutral facts stay in `data/` (prices, weights, dates, colours, addresses of places), not in `i18n/`.
- German texts address the customer with "Sie" in shop and legal parts.

## JSON format (keep it when editing by script)

Two-space indent; arrays of plain values on one line; objects inside arrays on one line; `menu.tabs` on one line:

```json
"tags": ["Roasted coffee", "Whole beans", "Filter"],
"hours": [
  { "days": "Mon – Fri", "time": "7:30 – 18:00" }
],
```

`json.dump(indent=2)` breaks this; edit by hand or with a formatter that inlines those cases.

## Placeholders

- `{name}`, `{id}`, `{phone}`, `{amount}`, `{n}` / `{date}` (`menu.next.days`): filled by `script.js` at runtime.
- `{privacy}`, `{terms}`, `{withdrawal}`, `{shipping}` in `cart.accept`, `cart.privacy`,
  `legal.priceNote`, `legal.notice.text`: become links in `build.mjs` (`withLinks`). Keep the placeholder in every
  language.

## Where texts are used

- Template text: `{{key.path}}` in `index.html` / `page.html`.
- Script text: add the section to `jsTexts` in `build.mjs`, read it as `T.section.key`.
- Per bag: `packs.<id>` (country, lot, process, farm, tags, taste); the bag id comes from `data/packs.json`.
- Label hints (zoomed bag): `pack.hints.<field>` explains each label field; `pack.glossary.<key>` is
  `{ "term", "hint" }`, one entry per line, where `term` is the text exactly as shown on the label in that language
  (case-insensitive), e.g. `Washed` / `Washed` / `Lavé`. The build warns when a bag's process has no glossary entry.
- Main menu: `nav.*` (Shop, Market, Origins, About us, Find us), also the headings of those sections (there are no
  separate `beans.title` / `origins.title` / `about.title` / `visit.title`); one or two short words each, as are the hero
  buttons `hero.shop` / `hero.taste`.
- Menu items: `menu.items.<id>`; ids and prices in `data/menu.json`.
- Farms: `origins.farms.<id>` (name, country, process, story); facts in `data/origins.json`.

## New language

Copy `en.json` to `<lang>.json`, set `lang`, `locale` (for `Intl` money and dates), `name` (shown in the language
menu), translate, add `legal/<lang>/*.html`. The build picks it up automatically.
