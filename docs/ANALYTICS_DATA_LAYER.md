# GTM Data Layer — Audit, Implementation & Reference

GTM container: `GTM-M3LP7VTM` · GA4 property stream: `G-E5NK8PMXLL`
Code: [lib/analytics/](../lib/analytics/), [components/analytics/PageDataLayer.tsx](../components/analytics/PageDataLayer.tsx)
GTM import file: [docs/gtm/crystalvalet-gtm-container.json](gtm/crystalvalet-gtm-container.json)

---

## 1. Audit (state before this change, 2026-11-18)

| # | Finding | Severity | Status |
|---|---|---|---|
| A1 | **The live GTM container is empty.** Published version 2 of `GTM-M3LP7VTM` has 0 tags, 0 triggers and only built-in variables (checked by downloading the public `gtm.js`). GTM loads on every page but sends nothing. | High | GA4 tags + triggers provided as an import file (§5) |
| A2 | **GA4 runs only via a hard-coded `gtag('config')`** in `app/layout.tsx`. All GA4 data today = automatic page views + Enhanced Measurement. If a GA4 tag is ever added in GTM while this stays, every page view is counted twice. | High | Made switchable with `NEXT_PUBLIC_GA4_VIA_GTM` (§6) |
| A3 | **No custom Data Layer at all** — no page context, no ecommerce, no form or login events. | High | Implemented (§3, §4) |
| A4 | **PII can reach GA4 through `page_location`.** URLs carry free text: `/booking/voucher?…&message=…` (gift message) and the voucher retry link `/gift-voucher?…&voucherMessage=…`. The direct gtag forwards full URLs. | High | `page_url` strips every query parameter except campaign ones (utm_*, gclid, …). Note: the legacy direct gtag still sends full URLs until the cut-over. |
| A5 | **No consent management.** GTM, GA4 and Microsoft Clarity load unconditionally for Irish/EU visitors; no Consent Mode defaults are set. | High (legal) | **Not changed** — needs a CMP / business decision (§8) |
| A6 | Admin, page builder and editor routes load GTM/GA4/Clarity too, so staff traffic is mixed into analytics. | Medium | These routes push `page_type: "admin"`; every GTM trigger excludes it |
| A7 | SPA navigation is only tracked if GA4 Enhanced Measurement "page changes based on browser history events" is on (it can't be confirmed from code). | Medium | `page_data` is pushed on every client-side navigation |
| A8 | No GA4 ecommerce: bookings and gift-voucher purchases are invisible as revenue. | High | Funnel implemented (§4) |
| A9 | `NEXT_PUBLIC_ANALYTICS_ID` is set in `.env` but not used anywhere. | Low | Left as is |

**Non-analytics bugs noticed during the audit (not changed):**

- `booking/[slug]` redirects to `/booking/status?orderId=…` when an order comes back without a payment URL (e.g. fully voucher-paid). That route doesn't exist: `status` is read as a booking slug and the customer sees "Invalid Session". If this path really happens, those orders also never reach `/payment/success`, so no `purchase` is recorded for them.
- The site page fallback layout (`/locations/[location]/[site]`) shows the labels "Date xxx" / "Time xxx".
- Unknown URLs that are 3+ segments deep (e.g. `/a/b/c`) fall through to Next's default 404 outside the public layout, so they render no `PageDataLayer`.

---

## 2. Architecture

```
lib/analytics/
  types.ts        Data Layer contract (PageType, page/article/location/site objects, GA4 item)
  data-layer.ts   only place that touches window.dataLayer: cleaning, PII guard, event gate
  page-view.ts    page_data push (reads title/canonical/lang from the rendered DOM, sanitises URL)
  ecommerce.ts    GA4 item builders + view_item_list / select_item / begin_checkout / add_payment_info / purchase
  events.ts       contact_form_*, login, search
  hooks.ts        useItemListTracking, useFormTracking, useSearchTracking
components/analytics/
  PageDataLayer.tsx   one per route; pushes page_data once per navigation when `ready`
```

Guarantees:

- **One `page_data` per page view**: initial load and every client-side navigation. React StrictMode double effects are absorbed.
- **Order**: every other event waits until the current path's `page_data` has been pushed (3 s safety timeout), so GTM always has page context when it fires.
- **No stale values**: before each `page_data` the page-scoped keys (`page`, `article`, `location`, `site`, `ecommerce`) are reset to `null`. Before each ecommerce event `ecommerce` is reset (GA4 recommendation).
- **No empty values**: `undefined`, `null`, `""` and `NaN` are dropped. Optional fields are simply absent.
- **PII guard**: keys such as `email`, `phone`, `name`, `message`, `registration`, `voucher_code` / `unique_code` and `*_email` / `*_phone` are dropped. So is any string that looks like an email address or phone number (identifiers ending in `_id` are exempt from the phone check). Search terms that look like PII are not sent. Gift-voucher redemption codes are never sent; they are bearer credentials.
- **Title/canonical accuracy**: values are read from the rendered document. On client navigation the push waits (up to 1 s) for Next.js to commit the new `<title>`.

---

## 3. Page-wise tracking matrix

`page_template`: `cms` = Puck page from the API, `fallback` = hard-coded fallback design, `app` = React screen, `html` = legacy HTML blog body.

| Route | page_type | content_type | Extra context | Page-specific events |
|---|---|---|---|---|
| `/` | home | page | — | (blocks on the page, e.g. BookingSearch, PriceTable) |
| `/about-us` | about | page | — | — |
| `/contact-us` | contact | page | — | contact_form_* (ContactForm block) |
| `/enquires` | enquiry | page | — | contact_form_* (EnquiryForm, agent/franchise) |
| `/{cms-slug}` | landing_page | page | — | depends on blocks |
| `/locations/{…slug}` (duplicate CMS path) | landing_page | page | — | — |
| `/blogs` | blog_listing | blog | — | — |
| `/blogs/{slug}` | blog_post | article | `article.*` | — |
| `/locations` | location_listing | page | — | search (LocationsFinder) |
| `/{location}` and `/locations/{location}` | location | location | `location.*` | — |
| `/{location}/{site}` (CMS) | site | site | `site.*` | view_item_list / select_item (site booking blocks) |
| `/locations/{location}/{site}` (app layout) | site | site | `site.*` | view_item_list, select_item |
| `/booking` (CMS) | booking | page | — | — |
| `/booking/{slug}` | checkout | booking · voucher_booking | `site.*` | begin_checkout, add_payment_info |
| `/gift-voucher` | checkout | gift_voucher | — | begin_checkout, add_payment_info |
| `/checkout` (CMS info page, no checkout happens) | landing_page | page | — | — |
| `/payment/success` | order_confirmation | booking | — | purchase |
| `/payment/failed` | payment_failed | booking | — | — |
| `/payment` (legacy status page) | order_status | booking | — | — |
| `/voucher/payment/success` | order_confirmation | gift_voucher | — | purchase |
| `/voucher/payment/failed` | payment_failed | gift_voucher | — | purchase *only if the API says it was in fact paid* |
| `/user-login` | login | account | — | login |
| `/user-dashboard` | account_dashboard | account | — | — |
| `/delete-account` | account_delete | account | — | — |
| 404 (public) | not_found | error | — | — |
| `/admin/*`, `/login`, `/builder`, `/post-builder`, `/editor` | admin | admin | — | excluded by all GTM triggers |

**Requested page types that do not exist on this site** (deliberately not implemented): services page, service details page, category page, search results page, product listing / details page, cart, registration. Login is OTP-based and creates accounts implicitly, so there is no separate sign-up step.

---

## 4. Event & variable reference

### page_data

```js
{ page: null, article: null, location: null, site: null, ecommerce: null }   // reset
{
  event: "page_data",
  page: {
    page_type, page_title, page_url, page_path, page_language, canonical_url,
    page_id?, page_category?, page_author?, page_template?, content_type?,
    breadcrumb?            // "Home > Blog > Post title"
  },
  article?:  { article_id, article_title, article_category?, article_author?,
               article_published_date?, article_modified_date?, article_tags?, article_word_count? },
  location?: { location_id?, location_name, location_slug? },
  site?:     { site_id, site_name, site_slug?, location_name? }
}
```

- `page_url` is the current URL with only campaign query parameters kept.
- `canonical_url` is the page's `<link rel="canonical">`.
- `article_word_count` is counted from the rendered article body.
- `article_tags` is comma-separated.

### Ecommerce (GA4 schema, currency `EUR`)

| Event | Fired when | Where |
|---|---|---|
| view_item_list | a list of bookable services / vouchers is shown (re-fires only if the list content changes) | site page booking panel, SiteDetails, DefaultSite, BookingSearch (services and vouchers), PriceTable |
| select_item | "Book Now" / "Buy voucher" on an item | same places |
| begin_checkout | checkout page has its final price (site catalogue / voucher loaded) — once per page view | `/booking/{slug}`, `/gift-voucher` |
| add_payment_info | customer submits a valid order (incl. Google Pay; Apple Pay when its sheet requests the intent) | same |
| purchase | confirmation page **and** the API reports the payment as paid — once per `transaction_id` per browser | `/payment/success`, `/voucher/payment/*` |

Item conventions:

- **Services**:
  - `item_id` = valet product id (the same across sites)
  - `item_name`, `item_brand` = "Crystal Valet"
  - `item_category` = product category
  - `item_category2` = vehicle/product type
  - `location_id` = site id
  - `price` = price after site discount, `discount` = site discount amount
- **Gift vouchers**: `item_id` = `voucher-{id}`, `item_category` = "Gift Voucher".

Event-level params:

- `checkout_type`: `booking` | `voucher_booking` | `gift_voucher`
- `site_id`, `site_name`
- `payment_type`, in `add_payment_info` (inside `ecommerce`) and in `purchase`

Purchase details:

- **`transaction_id`**:
  - card / Google Pay bookings: the order id
  - Apple Pay bookings: the Stripe `payment_intent` id
  - vouchers: `voucher-{customer_voucher_id}`
- **`value`**: the order total from the order-status API (vouchers: the voucher amount).
- **Items**: taken from the checkout, stashed in `sessionStorage` just before the payment redirect. If the stash is missing (e.g. another device), only the service name and type that the order-status API returns are used.
- **Apple Pay bookings** are counted only when the stash exists, because the `amount` URL parameter's unit isn't guaranteed.

**Not implemented (no such feature):** add_to_cart, remove_from_cart, view_cart, add_shipping_info, view_item (the booking page *is* the checkout, so `begin_checkout` is used), and refund. Refunds and cancellations are confirmed server-side, so send `refund` from the backend via the GA4 Measurement Protocol.

### Other events

| Event | Params |
|---|---|
| contact_form_view / _start / _submit / _success / _error | `form_id` (`contact_general`, `enquiry_agent`, `enquiry_franchise`), `form_name`, `form_type`, `error_type` (`validation` \| `api`, error only) |
| login | `method: "email_otp"` |
| search | `search_term` (lower-cased, max 100 chars, PII-checked), `search_category: "location"`, `search_results_count` |

Funnel definitions:

- `contact_form_view`: half the form, or half the screen's height of it, is visible.
- `contact_form_start`: the first change to any field.
- `contact_form_submit`: client validation passed and the request was sent.
- `contact_form_success`: the API returned success.

---

## 5. GTM configuration (import file)

[docs/gtm/crystalvalet-gtm-container.json](gtm/crystalvalet-gtm-container.json): GTM → Admin → Import Container → choose a **new workspace** → **Merge** → *Rename conflicting*.

| Tag | Type | Trigger |
|---|---|---|
| GA4 - Google Tag | Google tag `G-E5NK8PMXLL`, `send_page_view=false` | Initialization – All Pages |
| GA4 - page_view | GA4 event `page_view` with page/article/location/site params, `page_location = page.page_url` | CE - page_data |
| GA4 - ecommerce events | GA4 event `{{Event}}`, ecommerce from Data Layer | CE - ecommerce (regex) |
| GA4 - contact form events | GA4 event `{{Event}}` | CE - contact_form_* (regex) |
| GA4 - login | GA4 event `login` | CE - login |
| GA4 - search | GA4 event `search` | CE - search |

Every trigger has the filter `DLV - page.page_type ≠ admin`. 29 Data Layer variables (`DLV - …`) are included.

In GA4 (Admin → Custom definitions), register the event-scoped custom dimensions you want to report on:

- `page_type`, `content_type`, `page_template`, `page_category`
- `article_category`, `article_author`
- `location_name`, `site_name`
- `checkout_type`, `form_id`, `form_type`, `error_type`

Register `article_word_count` and `search_results_count` as metrics if needed.

---

## 6. Cut-over (do these together, in one release)

1. Import and **Preview** the container (§7) against staging or production.
2. GA4 → Data streams → Enhanced Measurement → **turn off "Page changes based on browser history events"**. Page views now come only from `page_data`.
3. Set `NEXT_PUBLIC_GA4_VIA_GTM=true` in the production environment and deploy. This removes the hard-coded gtag from `app/layout.tsx`.
4. Publish the GTM container.

If step 3 or 4 is done alone: GTM without the env change doubles every page view; the env change without GTM stops GA4 completely.

---

## 7. Validation

### Done (local, 2026-11-18)

Ran against the dev server with the staging API, in headless Chromium, reading `window.dataLayer` from the page:

| Check | Result |
|---|---|
| `tsc --noEmit` | pass |
| ESLint on changed lines | no new findings, except one `rules-of-hooks` in EnquiryForm. That block already calls hooks inside Puck's `render:` (pre-existing pattern). |
| Full page loads: `/`, about, contact, enquires, blogs, blog post, locations, location, CMS site page, app site page, booking, payment success, login, 404 | exactly one `page_data` each, correct `page_type`, title = rendered `<title>`, canonical = rendered canonical |
| Blog post | `article` object present; word count 1 075 from the rendered body; missing API fields (date, tags) omitted, not sent empty |
| PII in URL | `/booking/valet?…&message=Happy birthday jane@example.com` → `page_url` `http://…/booking/valet` |
| Client-side navigation home → about → contact → enquiries → home | 5 `page_data` for 5 views, each with the new page's title, no duplicates |
| Contact / enquiry forms | `contact_form_view` fires after `page_data` with the right `form_id` |

### Not verified locally (do these in GTM Preview / GA4 DebugView)

The staging API rejects browser requests from `localhost` (CORS), so data that the browser fetches didn't load locally. That covers site product lists, the booking/voucher catalogue and order status. These are untested end-to-end:

- [ ] view_item_list / select_item on a site page and in BookingSearch (valet + vouchers tabs)
- [ ] begin_checkout fires once on `/booking/{slug}` with the discounted price and `discount`
- [ ] add_payment_info for card, Google Pay and Apple Pay
- [ ] purchase after a real card payment (Stripe redirect) → `/payment/success?order_id=…`; reload the page → **no** second purchase
- [ ] purchase for Apple Pay (payment_intent path) and for a gift voucher (`/voucher/payment/success`)
- [ ] fully voucher-paid booking (see the `/booking/status` bug in §1)
- [ ] contact_form_start / submit / success / error with a real submission
- [ ] login after OTP verification; search in the LocationsFinder block
- [ ] admin/builder pages: Tag Assistant shows **no** GA4 tags firing
- [ ] after cut-over: one `page_view` per navigation in DebugView, none from history changes

---

## 8. Open decisions

- **Consent (A5)**: add a consent management platform. Set Google Consent Mode v2 defaults (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`) in GTM *before* the Google tag, and gate Clarity behind consent. The Data Layer code doesn't need to change for this.
- **Admin traffic**: currently pushed with `page_type: "admin"` and filtered in GTM. Alternatively move the GTM snippet from `app/layout.tsx` into the public layout so admin pages never load it.

## 9. Adding tracking to a new page

```tsx
import PageDataLayer from "@/components/analytics/PageDataLayer";

<PageDataLayer page_type="landing_page" page_id={page.id} page_template="cms" content_type="page"
  breadcrumb={["Home", page.title]} />
// client-fetched page: add ready={!isLoading}
```

Never call `window.dataLayer.push` directly. Use `pushEvent` / `pushEcommerce` or the helpers in `lib/analytics/`.
