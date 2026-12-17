---
name: legal-privacy
description: German / EU legal parts of the MIJOTA coffee site - imprint, privacy policy (GDPR, TDDDG), terms and cancellation policy, privacy notice, data/legal.json. Use before adding any third-party service, storage, form, tracking, or changing prices, shipping, payment or operator data.
---

# Legal and privacy

## Files

- `data/legal.json`: operator, representative, phone, email, register, VAT ID, food authority, shipping (price,
  free-from, area), `updated` date. Values starting with `TODO` are listed by the build and must be filled before
  going live.
- `legal/<lang>/{imprint,privacy,terms}.html`: page bodies; `[[key]]` inserts a `legal.json` value
  (`shippingPrice`, `freeFrom`, `area`, `updated` are formatted per language). German is binding; en / fr show a
  translation note.
- Privacy notice: `#notice` in both templates, logic in `common.js`, confirmed in `localStorage` key `notice`;
  reopened from the footer.

## Current promises (the site must keep them)

- No cookies, no tracking, no analytics, no ads, no social plugins, no embeds.
- No request to third parties: fonts are self-hosted in `fonts/`. Google Maps is a plain outbound link only.
  Exception: placing an order posts it to Formspree (processor, named in privacy section 5, SCCs in its DPA).
- Browser storage only: `cart` and `notice` (localStorage), `theme` (sessionStorage). All strictly necessary
  (§ 25 (2) no. 2 TDDDG), so an information notice, not a consent banner.
- Personal data only for orders (Art. 6 (1) b) and contact by email or phone. There is no newsletter.

## Before changing something

| Change | Also do |
|---|---|
| any third-party script, font, map embed, video, analytics | needs consent banner + privacy section; prefer not to |
| new localStorage / sessionStorage / cookie key | add it to privacy section 4 in all languages |
| order sending, a newsletter or mailing service | name the processor in the privacy policy; data processing agreement |
| shipping, payment, delivery time | `data/legal.json` and terms in all languages |
| operator data | only `data/legal.json` |
| any legal text | edit `de` first, then en / fr; bump `updated` |

Checkout and price rules: see the `cart-checkout` skill. Legal texts follow standard templates; the owner should
have them checked before going live.

## Facts

- Supervisory authority: LfDI Baden-Württemberg (Lautenschlagerstraße 20, 70173 Stuttgart).
- Consumer dispute resolution: we state we are not willing or obliged to take part (§ 36 VSBG). The EU ODR platform
  no longer exists; do not link it.
- Right of withdrawal expires for opened sealed coffee bags (§ 312g (2) no. 3 BGB).
