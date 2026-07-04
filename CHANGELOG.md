# Changelog

All notable changes to this project will be documented in this file.

## 2.0.0 — Termsly 2.0

Rebuilt the Terms & Conditions app into a full-featured product.

### Added

- **Comprehensive settings model** (`app/models/settings.ts`): app status,
  display locations, content, design, popup, validation, advanced rules,
  translations, and timestamps — stored in a single shop metafield.
- **Acceptance log**: Prisma `AcceptanceLog` table + `orders/create` webhook
  that records acceptances from cart attributes and writes an order metafield.
- **Admin dashboard** (Polaris web components): Dashboard overview with
  onboarding wizard and live preview, Display, Text & content, Design (style
  presets), Placement, Popup, Advanced rules, Translations, Activity log, and
  Help pages.
- **Theme app extension**: app embed + placeable app block, a rewritten
  storefront engine (`termsly.js`) supporting checkbox/inline/button/popup
  modes, cart-drawer support, enforcement, session memory, translations, rules,
  and acceptance recording, plus a preset-driven stylesheet (`termsly.css`).

### Changed

- Access scopes now include `read_orders,write_orders` for order metafields.
- App renamed to **Termsly 2.0**.
