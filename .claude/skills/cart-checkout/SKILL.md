---
name: cart-checkout
description: Cart drawer, shipping and checkout of the MIJOTA coffee site (script.js, index.html cart markup); order data, no backend yet. Use when changing the cart, prices, shipping, the order form, or connecting order sending.
---

# Cart and checkout

## How it works

- Cart button (bottom right, count badge) opens a side drawer with three steps: `cart` → `details` → `done`
  (`data-step` sections, switched by `showStep`).
- Cart in `localStorage` key `cart` as `[{ id, qty }]`. Products come from the "Add to bag" buttons
  (`data-id`, `data-name`, `data-price`, `data-weight`, `data-color`); unknown ids are dropped on load.
- Shipping from `data/legal.json` → `shipping.price`, `shipping.freeFrom` (passed to JS as `T.shipping`).
  Subtotal, shipping, total and the "free from" hint are filled into `.js-*` elements.
- Form: name, phone, email, address, and the required terms checkbox. Submit posts the order as JSON to Formspree
  (`data/legal.json` → `orderEndpoint`, passed as `T.orderEndpoint`): `_subject` "MIJOTA order MJ-xxxxxx",
  customer fields, `items` as readable lines, subtotal / shipping / total formatted, language.
- Formspree emails each order to the shop and lists it in its dashboard. The button shows "Sending…"; on an error
  the cart stays and `#orderError` shows. On success the cart empties and the thank-you step shows.
- Customer data is never stored in the browser.
- The order button text sits in `.btn-label`: the submit handler swaps only that to "Sending…", so the icon stays.
- Phone field `pattern` is read with the regex `v` flag: escape `( ) / -` inside the character class, or the browser
  drops the pattern silently (console error only).
- Cart button motion, always on (also on hover) as a reminder of the open order: a soft gold glow (`pill-glow`
  on the button) and a 2 px gold ring (`::before`, `pill-pulse`) growing to 1.7× and fading, both every 2.4 s.
  Adding a bag (`bump`): the button and count badge flash in that bag's colours (`--hit` / `--hit-ink`, set by
  `addToCart` from the button's `data-color` / `data-ink`), pop a little and send out a colour ring with a gold one
  behind (`::after`, `pill-burst`). `bump` replaces the glow animation, so `script.js` removes the class on
  `animationend`; otherwise the glow never comes back. With `prefers-reduced-motion` (Windows "animation effects"
  off) the rings and the pop stop, but the glow and the colour flash (`pill-hit-still`) stay.
- Layers: page < cart button (52) above the bag view (50) < cart drawer (55) < toast (60). The cart can be opened
  over the zoomed bag; Esc and × close the cart first, and closing it keeps page scrolling locked while the bag view
  is still open.

## Testing

Never send test orders to the real endpoint by accident: in Playwright intercept it
(`page.route('https://formspree.io/**', …)`) and fulfil with 200 or 500 to check both paths. A real test order only
on the owner's ask (it counts against the Formspree plan).

## Legal must-haves (do not remove)

- Submit button text "Zahlungspflichtig bestellen" / "Order with obligation to pay" / "Commander avec obligation de
  paiement" (§ 312j BGB).
- Required checkbox linking terms and cancellation policy; privacy line with link.
- Prices incl. VAT, shipping shown before the order; base price per kg on the bags.
- Payment: on delivery or at pickup (terms § 4). Changing it means changing the terms in all languages.
