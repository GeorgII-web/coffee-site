---
name: origins
description: The Origins section of the MIJOTA coffee site - dotted world map with farm pins and farm cards with story and parameters (data/origins.json, world.svg, renderOrigins in build.mjs). Use to add, change or remove a farm, or to change the map.
---

# Origins: farms on the world map

## Add or change a farm

1. `data/origins.json` → `farms[]`: `id`, `country` (ISO code such as `SV`; picks the flag), optional `pack` (id of the bag in `data/packs.json` made from it; shows
   "Our coffee" with a link), `lat`, `lon` (decimal degrees, the pin), `region`, `altitude`, `variety`,
   `harvest` ([first month, last month], formatted per language with `Intl`).
2. Each `i18n/<lang>.json` → `origins.farms.<id>`: `name`, `country`, `process`, `story` (two sentences: place,
   people, what makes the cup). The build fails if one is missing or `pack` is unknown.
3. Keep facts in step with the bag: region, variety, altitude, process and country of a farm with `pack` should
   match the bag's label (`data/packs.json` + `i18n packs.<id>`).
4. If the number of farms or continents changes, update `origins.lead` ("Six farms on three continents") and
   `about.stats` in all languages.

The current six farms are sample content; replace them with the real partner farms when known.

## Flags

`scripts/flags.mjs` → `FLAGS`: one small inline SVG per country code (viewBox 0 0 30 20, simplified emblems),
shown in the farm card head and the pin label. A farm from a new country needs its flag there; the build fails without
one. No emoji flags (Windows shows letters) and no flag images (third-party request).

## Map

- `world.svg`: land dots on a 2.5° grid, generated once by `scripts/world-map.py` from Natural Earth 110m land
  (public domain) and committed. It is used as a CSS mask, so its colour follows the theme.
- Projection: equirectangular, longitude -180..180, latitude 80..-58. `MAP` in `build.mjs` must match the script.
- Pins right of 60 % get `pin-left` (label opens to the left) so it stays on a phone screen.
- Pins are links to `#farm-<id>`; hovering a pin or a card highlights both (`script.js`). Labels appear on hover only,
  because nearby farms (Central America, East Africa) overlap.
