# Termsly 2.0

Termsly is a Shopify app that lets merchants add a **Terms and Conditions
agreement** (for example, _"I agree to the Terms and Conditions"_) to their
storefront and require customers to accept it before adding to cart or checking
out.

It ships with both a **theme app extension** (app embed + app block) and a full
**Polaris admin dashboard**, so non-technical merchants can configure everything
without touching code.

## Features

### Storefront (theme app extension)

- **App embed** — one toggle turns the agreement on across the store.
- **App block** — merchants drop a "Terms & Conditions" block into any Online
  Store 2.0 section (product info, cart, etc.) from the theme editor.
- **Placements** — above/below the checkout button, above/below Add to cart,
  inside the cart drawer, as a floating **popup before checkout**, or exactly
  where the block is placed.
- **Display modes** — checkbox, inline text, button confirmation, or popup.
- **Enforcement** — Add to cart / Checkout stay blocked until the customer
  accepts, with a clear error message. The checkout button is never broken.
- **Session memory** — remembers acceptance for the session; the popup can show
  once per session or on every checkout attempt.
- **Design** — style presets (Minimal, Modern, Boxed, Soft rounded, Compact,
  Full width, Popup card) plus full control of colors, fonts, spacing, radius,
  alignment, and layout. Fully responsive on mobile and desktop.
- **Translations** — English, French, Spanish, German, Italian, Portuguese,
  Arabic, and custom languages, with automatic storefront-locale detection.
- **Advanced rules** — show/hide by product, collection, country, login state,
  cart value, or cart contents.

### Admin dashboard (Shopify Polaris)

A clean, card-based dashboard with an onboarding setup guide and live preview:

| Page | Purpose |
| --- | --- |
| **Dashboard** | Active/inactive status, enabled locations, quick-setup cards, onboarding wizard |
| **Display** | Choose where the agreement appears + enforcement |
| **Text & content** | Agreement text, links (terms/privacy/refund), error message |
| **Design** | Style presets, colors, typography, spacing, live preview |
| **Placement** | Fine control of insertion position |
| **Popup** | Popup title, message, buttons, scroll-to-accept, session behavior |
| **Advanced rules** | Conditional display rules |
| **Translations** | Per-language content + auto-detect |
| **Activity log** | Recorded customer acceptances |
| **Help** | Step-by-step setup and testing guide |

## Data model

- **Settings** are stored in a single JSON shop metafield (`app:settings`) so
  the storefront reads them directly — fast, no extra requests. Includes app
  status, display locations, content, design, popup, validation, advanced rules,
  translations, and created/updated timestamps. See
  [`app/models/settings.ts`](app/models/settings.ts).
- **Acceptance log** is stored in a Prisma `AcceptanceLog` table (shop, customer
  id, cart token, order id, accepted status, agreement text, terms URL,
  timestamp, page, product ids). See [`prisma/schema.prisma`](prisma/schema.prisma).

### How acceptance is recorded

When a customer accepts, the storefront writes `_terms_*` **cart attributes**
via `/cart/update.js`. These flow through to the order, and the
[`orders/create` webhook](app/routes/webhooks.app.orders_create.tsx) reads them
back to (1) log the acceptance in the database and (2) write an order metafield
(`app:terms_acceptance`) visible in the Shopify admin.

## Tech stack

- Shopify Remix / React Router 7 app template
- Shopify Admin GraphQL API + App Bridge
- Polaris **web components** for the admin UI
- Theme app extension (app embed + app block) with vanilla-JS storefront engine
- Prisma (SQLite) session + acceptance storage

## Quick start

### Prerequisites

[Download and install the Shopify CLI](https://shopify.dev/docs/apps/tools/cli/getting-started).

### Local development

```shell
npm install
npm run dev
```

Press `P` to open the app URL. Install it on a development store, enable the
**Termsly** app embed in the theme editor, and configure the rest from the
dashboard.

### Build & checks

```shell
npm run typecheck
npm run lint
npm run build
```

## Project layout

```
app/
  models/
    settings.ts            # client-safe types, defaults, helpers
    settings.server.ts     # shop-metafield persistence
    acceptance.server.ts   # acceptance log + order metafield
  lib/                     # shared hooks, actions, theme + preset helpers
  components/AgreementPreview.tsx
  routes/app.*.tsx         # dashboard pages
  routes/webhooks.app.orders_create.tsx
extensions/terms-conditions/
  blocks/embed.liquid      # app embed
  blocks/terms-agree.liquid# app block
  assets/termsly.js        # storefront engine
  assets/termsly.css       # storefront styles + presets
prisma/                    # schema + migrations
```
