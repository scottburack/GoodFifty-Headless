# Good Fifty Headless Storefront: Decision Record

Short record of the architecture calls and why, for building and for explaining them in interviews. Newest first.

---

## D4. No app database (2026-11-30)
**Decision:** The build has no database. Shopify holds commerce data; Sanity holds content.
**Why:** After cutting the wishlist (D3) and choosing Sanity (D2), nothing is left to store. Webhook handlers only invalidate caches, which is idempotent, so processed-event tracking isn't needed. Cause selection lives on the cart as an attribute and reaches the order.
**Trade-off:** If a future feature has side effects (emails, writes to another system) or app-owned customer data, add a store then.
**Interview angle:** Choosing the simpler architecture on purpose, and knowing what would change that choice.

## D3. Cut the wishlist (2026-11-30)
**Decision:** No wishlist.
**Why:** It was the only feature needing app-owned data, so it alone justified a back-end service and a database. That cost outweighs its value for a small catalog.
**Trade-off:** Lose a "save for later" feature and a demo of joining app data with Shopify data. Revisit if customers ask for it (customer metafields would be the first option to check).

## D2. Sanity as the CMS (2026-11-30)
**Decision:** Sanity for story and editorial content; Shopify keeps everything that affects buying.
**Why:** Visual Editing works with React Router, so editors can preview copy inside the scroll scenes; Sanity Connect can sync Shopify products if editors need to reference them; structured scene objects let marketing build campaign pages without a deploy. Covers the role's "CMS integrations" nice-to-have.
**Alternatives:** Contentful (common in larger companies; a fine choice, especially if the employer uses it). Shopify metaobjects (no extra vendor, but weaker editing and preview for a story-heavy site).
**Risk:** `hydrogen-sanity` targets legacy Hydrogen. Use Sanity's React Router packages directly if it doesn't support Hydrogen 2026-10.

## D1. React Router v7 + Hydrogen 2026-10 instead of Next.js; drop NestJS (2026-11-30)
**Decision:** React Router v7 in framework mode with Hydrogen 2026-10, hosted on Oxygen. No separate back-end service.
**Why:** The target role builds on Hydrogen with React Router v7 (routes, loaders, actions, SSR), so the project should practice that stack. Hydrogen 2026-10 is now a toolkit added to a framework, with a React Router starter that includes customer accounts. Webhooks and preview fit in resource routes, so NestJS added a second service with little to do.
**Trade-off:** Lose Next.js-specific experience (Server Components, tag-based cache invalidation). Oxygen's invalidation options must be researched; short TTLs with stale-while-revalidate are the fallback.
**Interview angle:** The employer likely runs legacy Hydrogen (the full framework, 2026-04 and earlier). Be able to explain what moved where in 2026-10.
