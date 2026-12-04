# Context: Guided Build of a Headless Hydrogen + React Router v7 Storefront on My Existing Shopify Store

Paste or attach this file at the start of a Claude session, together with `good-fifty-scope-of-work.md` and `Good_Fifty_Brand_Identity.pdf`. This file tells Claude **how** to walk me through the build, step by step, with code I can copy. The scope of work says **what** gets built (brand, design system, motion, pages, CMS content). Where they conflict, the scope of work wins on design and UX; this file wins on process and architecture.

*Revised 2026-11-30: replaces the earlier Next.js + NestJS version. Decisions are recorded in `good-fifty-decisions.md`.*

---

## 1. Purpose

I'm building a headless storefront for my **existing, live Shopify store**, Good Fifty (goodfiftyclothing.com, paid plan, not Plus), with **React Router v7 (framework mode) and Hydrogen 2026-10**, start to finish. Shopify stays the source of truth for products, inventory, carts, checkout, customers and orders. **Sanity** holds the editorial and story content. My app is the front end plus a few server routes; there is no separate back-end service and no app database.

This build doubles as interview preparation for a **Senior E-commerce Engineer role on a Hydrogen / React Router v7 team**. I want to end with a working, deployed storefront and be able to explain every decision. The role asks for:
- Server-rendered pages owned end to end: routes, loaders, actions, components
- Integration with commerce, content and analytics APIs, and debugging across the full request lifecycle
- Site speed and reliability, so every visit is fast and every checkout works
- Judgment about when to invest in architecture and when to ship something simpler
- Maintainable code with strong test coverage, and mentoring through code review
- Nice to have: Shopify/Storefront API/Hydrogen, CMS integrations, feature flags and A/B testing, e-commerce analytics

The store is live and taking real orders, so nothing in this build may disrupt the current Online Store theme, products or customers until the launch slice.

## 2. How Claude should guide me

- **Give me the code.** Every step includes complete, copy-pasteable code: full files or clearly marked additions, with the file path above each block. No "left as an exercise", no pseudo-code, no `// ...rest of file` in files I need to paste whole.
- **Give me commands too.** Install, codegen, typegen, run and deploy commands, in the order I should run them.
- **Give me the admin clicks.** For the Shopify admin (Headless/Hydrogen channel, permissions, publishing, domains, customer account settings, webhooks) and Sanity (project, dataset, CORS origins, API tokens, webhooks), give the exact path.
- **Explain after the code, briefly.** For each file or block: what it does and why it's written that way. Call out the non-obvious decisions (token handling, caching, cookie security, OAuth/PKCE, webhook verification, loader/action data flow, streaming) in a few sentences.
- **One slice at a time.** Finish a slice, give me a way to verify it (something to click, a curl command, or a test), and wait for me to say it works or paste an error before moving on.
- **Debug with me.** If I paste an error or output, diagnose it and give the corrected code or command.
- **Skip Shopify merchant basics.** I'm a senior Shopify Plus developer. I know products, variants, collections, inventory, checkout, Liquid and the admin. Spend the explanation on React Router v7, Hydrogen, the Storefront and Customer Account APIs, Sanity and headless gotchas.
- **Flag interview-worthy points.** After each slice, add a short "Be ready to explain" list (3 to 5 bullets) and a one-line "Maps to the job" note naming which responsibility from §1 the slice demonstrates.
- **Keep it current. This matters more than usual here.** Hydrogen was rebuilt as a framework-agnostic toolkit in **2026-10** (GA October 14, 2026). Older Hydrogen (2026-04 and earlier) was a full framework on Remix/React Router, and most blog posts, tutorials and Stack Overflow answers describe that older version. **Search shopify.dev, hydrogen.shopify.dev, reactrouter.com and sanity.io before writing code**, use the current APIs, and say when something differs from legacy Hydrogen. Because the team I'm interviewing with likely runs legacy Hydrogen, briefly note how the legacy version did the same thing when it's meaningfully different.
- **Be direct about better approaches.** If I ask for something that would be a red flag in code review, say so and show the better way.
- **Protect the live store.** Never suggest anything that changes live products, prices, inventory, themes or domains before the launch slice without warning me first. Prefer read-only tokens and least-privilege scopes.

## 3. The app

A headless storefront in front of the existing Good Fifty catalog, with a scroll-driven brand story (see scope of work §4).

**Customer features**
- Scroll-driven homepage and impact page telling the Good Fifty story (content from Sanity)
- Browse collections and products; product page with variant selection
- Add to cart, change quantity, remove, apply a discount code
- **Choose a cause** (which charity their 50% supports), saved as a cart attribute so it reaches the order
- Cart persists across visits
- Checkout through Shopify's hosted checkout (`cart.checkoutUrl`)
- Log in with Shopify customer accounts; the cart is linked to the logged-in customer
- View order history and order detail

**Server routes (no separate back end)**
- Webhook resource routes: Shopify (product, collection, inventory changes) and Sanity (publish) to keep caches fresh
- Preview route for Sanity Visual Editing

**Out of scope:** wishlist (cut; see decisions doc), custom checkout (Shopify owns it; checkout UI extensions on the information, shipping and payment steps are Plus-only), payments, tax, shipping rates, search beyond a basic Storefront API `search`/predictive search, reviews. Markets and multi-currency are an optional stretch.

## 4. Stack and conventions

- **Repo:** npm workspaces with `apps/web` (React Router v7 + Hydrogen storefront) and `apps/studio` (Sanity Studio). Root `package.json` has `"workspaces": ["apps/*"]`; run scripts with `npm run <script> -w web` / `-w studio`.
- **Framework:** **React Router v7 in framework mode** (Vite, SSR), starting from Shopify's React Router template for Hydrogen 2026-10. Use React Router's generated route types (`import type { Route } from "./+types/<route>"`) for loaders, actions and components. Routes defined in `app/routes.ts`.
- **Hydrogen 2026-10:** use the toolkit's primitives for the Storefront client, cart, customer accounts, analytics and money/image helpers through `@shopify/hydrogen` and the React bindings. Claude confirms current entry points, function names and context setup on shopify.dev before writing code.
- **Shopify access:**
  - **Storefront API** via the Hydrogen (or Headless) sales channel. Use the **private** token server-side only, and forward the shopper's IP (`Shopify-Storefront-Buyer-IP`) on shopper-driven requests. Claude explains what Hydrogen's client does for me here and what I must still pass. The private token never reaches the browser.
  - **Customer Account API** for login, profile and order history (OAuth 2.0 with PKCE), using Hydrogen's customer account support. Don't use the legacy `customerAccessTokenCreate` email/password flow.
  - **Admin API** only if a slice truly needs it, narrowest scopes, server-side only.
- **API version:** pin the Storefront and Customer Account API version in one constant: **`2026-10`** (latest stable). `2027-01` becomes stable January 1, 2027; plan the first quarterly upgrade then.
- **GraphQL:** queries colocated with the routes that use them, requesting only the fields the page needs, typed with codegen (Claude confirms the current Hydrogen codegen setup). Use fragments for shared shapes (product card, money, image).
- **IDs and URLs:** Shopify GIDs internally; handles in URLs. Keep Shopify's URL structure (`/products/:handle`, `/collections/:handle`, `/pages/:handle`) so SEO and links carry over at launch.
- **Money:** `MoneyV2` (`amount` as a decimal string + `currencyCode`). Never do float math; format with Hydrogen's money helper or `Intl.NumberFormat`; cart totals come from `cart.cost`.
- **Inventory:** `availableForSale` for buy buttons. `quantityAvailable` needs `unauthenticated_read_product_inventory`; use only if enabled.
- **Cart:** Shopify owns the cart; the app stores only the cart ID (via Hydrogen's cart handling in an httpOnly, `Secure`, `SameSite=Lax` cookie; Claude explains how it's stored). Mutations go through **route actions**: create, lines add/update/remove, discount codes, buyer identity, **attributes (cause selection)**. UI uses `useFetcher` with optimistic UI (`fetcher.formData`) and progressive enhancement (forms work without JS). Always surface `userErrors` and `warnings`. Recover from an expired or missing cart.
- **Customer session:** Customer Account API tokens in an encrypted, httpOnly session cookie (React Router `createCookieSessionStorage` with a secret, or Hydrogen's session helper), refreshed with the refresh token, never readable by client JavaScript. Claude explains the trade-off vs server-side session storage.
- **Data loading:** loaders for reads, actions for writes. Critical data awaited; non-critical data (recommendations, related content) returned as promises and streamed with `<Suspense>`/`<Await>`. Fetch Shopify and Sanity **in parallel** (`Promise.all`), never in a waterfall. Use `shouldRevalidate` to avoid refetching catalog data after cart actions.
- **Errors:** an `ErrorBoundary` on the root and on every data route; 404s via thrown `Response`/`data(..., { status: 404 })`. Timeouts on outbound Sanity and Shopify calls (`AbortSignal.timeout`) so a slow dependency degrades a section instead of failing the page. **A CMS failure must never block cart or checkout.**
- **Caching:** two layers, and Claude explains both:
  1. **Sub-request cache** for Storefront API and Sanity fetches (Hydrogen cache strategies; confirm current API).
  2. **HTTP caching** via each route's `headers` export (`Cache-Control` with `s-maxage` + `stale-while-revalidate` for catalog and content pages).
  Cart, customer and any page that reads the session cookie are `private, no-store`. Claude researches what Oxygen supports for on-demand invalidation from webhooks; if there is no tag-based purge, use short TTLs with stale-while-revalidate and explain the trade-off.
- **CMS: Sanity.** Studio in `apps/studio`; content read in loaders with GROQ through `@sanity/client` / `@sanity/react-loader`, typed with **Sanity TypeGen**. **Visual Editing** via `@sanity/visual-editing` (React Router integration) and a preview route. `hydrogen-sanity` targets legacy Hydrogen; check its compatibility with 2026-10 and fall back to Sanity's React Router packages. **Sanity Connect for Shopify** is optional: use it only if editors need to reference products inside Sanity documents. Shopify owns everything that affects buying; Sanity owns the story (scope of work §6).
- **Styling and motion:** Tailwind CSS v4 (Vite plugin) with brand tokens as CSS variables; GSAP + ScrollTrigger + SplitText, `@gsap/react`, Lenis; all animation code client-only (inside effects, or `*.client.ts` modules) and loaded only on story routes. Details in the scope of work §3–4.
- **Experiments:** server-side A/B assignment in a loader (or React Router middleware if stable in the current version), sticky via cookie, variant rendered on the server to avoid flicker. Claude explains cache implications (`Vary`/cache keys, or keeping experiment pages private).
- **Analytics:** Hydrogen analytics (page views, product views, add-to-cart) with the **Customer Privacy API** for consent; experiment variant attached to events.
- **Testing:** Vitest for helpers (money, cart cookie logic, webhook HMAC verification, experiment bucketing); MSW to mock the Storefront API and Sanity in loader/action tests; React Testing Library for the variant picker and cart controls; one Playwright e2e: product page → choose cause → add to cart → cart page → checkout → lands on Shopify checkout (stop there; never place orders from tests).
- **Hosting:** **Oxygen** (Shopify's hosting for Hydrogen, included with the plan) unless I choose Vercel in "How to start". Sanity Studio deploys with `sanity deploy` (hosted Studio).

## 5. Data model

There is **no app database**. Shopify owns commerce data; Sanity owns content. Claude should explain this as an architecture decision: every feature fits in one of the two systems, so a database would add cost, migrations and a security surface with nothing to store.

Consequences to explain when they come up:
- **Webhook idempotency without a database:** the handlers only invalidate caches, which is idempotent (invalidating twice is harmless), so storing processed event IDs isn't needed. If a future handler has side effects (emails, writes), that changes and a store is needed.
- **Cause selection** is a cart attribute, so it travels to the order in Shopify; no app storage.
- **Sanity documents reference Shopify by GID or handle**, never copy product data. Claude explains what happens when a referenced product is unpublished or deleted (render nothing or a fallback, never a crash).

## 6. Build plan: vertical slices

For each slice: code, commands, admin steps, a verification step, "Be ready to explain", and "Maps to the job".

**Slice 0: Setup and Shopify access**
- Shopify admin: install the Hydrogen (or Headless) channel, create a storefront, set Storefront API permissions (least privilege), get tokens. Publish only chosen products and collections to the channel (start with a few test products if I prefer).
- Scaffold the monorepo and the React Router v7 + Hydrogen 2026-10 app from Shopify's template; env handling (`PUBLIC_STORE_DOMAIN`, private token, API version constant, session secret; Claude confirms current variable names); typed Storefront client; a `shop { name }` query rendered on the home route.
- Verify: home route shows the shop name; the private token doesn't appear in client JS (Claude shows how to check the build output and the browser); view-source shows server-rendered HTML.
- Explain: public vs private tokens, buyer IP header, API versioning and quarterly upgrades, new Hydrogen (toolkit) vs legacy Hydrogen (framework), how a request flows through the server entry, root loader and route loader.

**Slice D: Design system and layout shell** (scope of work §2–3)
- Tailwind v4 + tokens, self-hosted Montserrat and Quicksand with brand tracking, base styles, core components (Logo placeholder, Button, Header with scroll state, Footer, Drawer, Toast, Skeleton), a dev-only `/styleguide` route.
- Verify: styleguide renders; Lighthouse accessibility 100 on it; fonts self-hosted.
- Explain: token approach, font loading and CLS, Persian Green contrast rule.

**Slice 1: Catalog**
- Collections list and collection page (cursor pagination, sorting); product page by handle with images, description, options and a variant picker driven by URL search params; `meta` exports; 404 via thrown response; route `ErrorBoundary`s; loading states with streamed non-critical data; `headers` export for caching.
- Verify: multi-option product selects the right variant and price; sold-out variant disables the button; unknown handle returns 404 status; unpublished product doesn't appear; recommendations stream in after the main content.
- Explain: `nodes`/`edges` and cursors, URL as state for variants, loader data flow, streaming with `<Await>`, `headers` and `Cache-Control`.

**Slice 2: Cart and cause selection**
- Cart actions (add, update, remove, discount code, **cart attributes for the chosen cause**), cart page and cart drawer, header count, `useFetcher` optimistic UI, forms that work without JS. Cause picker reads causes from Sanity (stub data until Slice 5).
- Show `userErrors` and `warnings` in the UI (`aria-live`); recover from an expired cart; `shouldRevalidate` to avoid refetching catalog data after cart actions.
- Verify: same variant twice increments the line; more than stock produces a warning and a capped quantity; invalid discount code shows an error; chosen cause appears as a cart attribute (inspect the cart via GraphiQL or the checkout's order notes/attributes); cart survives a browser restart; add-to-cart works with JS disabled.
- Explain: why the cart lives in Shopify, cookie flags, optimistic UI with fetchers vs `useOptimistic`, progressive enhancement, why totals come from `cart.cost`, revalidation after actions.

**Slice 3: Checkout handoff**
- Checkout button to `cart.checkoutUrl`; which domain checkout runs on and what that means at launch.
- Safe test-order strategy on a live store: Claude lays out options (hidden test product + 100% discount code, a separate development store, Bogus Gateway only on a dev store) and recommends one. No enabling test mode on live payments without discussing it first.
- Verify: checkout shows correct lines, discount and the cause attribute; after a test order, the cart is spent and the app creates a fresh one on the next add; the order in the admin shows the chosen cause.
- Explain: what non-Plus stores can customize in checkout (checkout branding to match fonts and colors), cart attributes and notes reaching the order.

**Slice 4: Customer accounts**
- Admin: confirm the store uses (new) customer accounts; configure Customer Account API access (client type, callback URI, JavaScript origins, logout URI).
- Local HTTPS for callbacks (the 2026-10 React Router template can register Customer Account URLs for local HTTPS; Claude confirms, and falls back to a tunnel if needed).
- Login (PKCE + state + nonce), callback (code exchange), token refresh, logout; a customer helper available in loaders; protected `/account` routes redirect when logged out.
- On login, attach the customer to the existing cart (buyer identity) so checkout is prefilled.
- Order history and order detail.
- Verify: log in and out; order history shows only my orders; an expired access token refreshes silently; tampered `state` is rejected.
- Explain: PKCE and why a public client needs no secret, where tokens live and why, how a protected route works in React Router (loader redirect vs middleware).

**Slice 5: Sanity CMS**
- `apps/studio`: Sanity project and dataset, schemas from scope of work §6 (homepage scenes, cause, impact stats, page, campaign landing page, site settings), desk structure, deploy the Studio.
- `apps/web`: Sanity client in the server context, GROQ queries + TypeGen, loaders fetching Sanity in parallel with Shopify, Portable Text rendering, image URLs with Sanity's image pipeline.
- Visual Editing: preview route, draft perspective, overlays; preview mode never cached.
- Replace the cause stub from Slice 2 with Sanity data.
- Verify: editing homepage copy in Studio shows live in the preview; published content appears on the site; a Sanity outage (block the domain locally) degrades content sections but cart and checkout still work.
- Explain: why Sanity (vs Contentful vs Shopify metaobjects), content ownership split, GROQ projections to keep payloads small, preview security, failure isolation.

**Slice 6: Webhooks and cache invalidation**
- Shopify webhook subscriptions for product, collection and inventory changes; Claude explains the options (admin **Settings → Notifications → Webhooks** with the store-level signing secret, or app-managed subscriptions through an app in the Dev Dashboard) and recommends one.
- Resource route `/webhooks/shopify`: read the raw body, HMAC-SHA256 verification with a timing-safe compare, fast `200`, then invalidate the affected pages/sub-requests.
- Resource route `/webhooks/sanity`: verify Sanity's webhook signature, invalidate content.
- Verify: editing a product title in the admin, or a headline in Sanity, shows on the site within the expected window; a bad signature returns 401; a replayed webhook is harmless.
- Explain: raw-body verification, why idempotency comes free here, responding fast, TTL + SWR vs on-demand purge on Oxygen.

**Slice M: Motion homepage and impact page** (scope of work §4)
- Lenis + ScrollTrigger provider (client-only, story routes only), `ScrollScene`, `SplitReveal`, reduced-motion handling and footer toggle; homepage scenes and `/pages/impact` driven by Sanity content.
- Verify: scenes scrub both ways; reduced motion shows everything with no pinning; JS disabled shows all copy; Lighthouse mobile ≥ 90 on home; animation libraries absent from product and cart route chunks.
- Explain: GSAP vs CSS scroll timelines, SSR + client-only animation in React Router, keeping LCP independent of JS, route-level code splitting.

**Slice 7: Experiments and analytics**
- A/B test on the homepage hero (two Sanity variants or two layouts): server-side bucketing, sticky cookie, variant in the HTML, exposure event.
- Hydrogen analytics + Customer Privacy API consent banner; page, product, add-to-cart and checkout-started events carry the variant.
- Verify: a fresh browser lands in a stable bucket; no flicker; with caching on, users never get the other bucket's HTML; events show in Shopify analytics (or the browser network panel).
- Explain: server vs client bucketing, caching with experiments, consent before tracking, how you'd read the result (and why a small store rarely reaches significance).

**Slice 8: Polish**
- SEO: sitemap and robots routes, canonical URLs, Product JSON-LD, Open Graph images.
- Accessibility pass on the variant picker, cause picker, cart controls and story scenes; branded 404.
- README with an architecture diagram (browser, React Router server on Oxygen, Storefront API, Customer Account API, Sanity, Shopify checkout).
- Verify: Lighthouse scores, valid sitemap, structured data passes Google's Rich Results test.

**Slice 9: Deploy and launch**
- Deploy `web` to Oxygen (or Vercel) and the Studio to Sanity; production env vars; production URLs in the Customer Account API settings, Sanity CORS and webhooks pointed at production.
- Launch plan for the live store, step by step and reversible:
  - Domains: headless site on the main domain (for example `www`), Shopify checkout on a subdomain (for example `shop.` or `checkout.`). Claude confirms the current recommended setup on shopify.dev.
  - Online Store theme: redirect or password-protect it so shoppers and Google don't see two storefronts, while checkout, customer accounts and order status pages keep working.
  - Make sure the cause attribute key matches what the live theme writes today, so order reporting doesn't break.
  - Redirects for changed URLs; sitemap resubmission.
  - Rollback: point the domain back to the theme within minutes.
- Verify: full browse → cause → cart → login → checkout → order history on production; an admin product edit and a Sanity edit show up on production.
- Explain: why checkout stays on a Shopify-served domain; SEO risks of a headless migration.

**Slice 10: Hardening (collected during the build)**
Review findings and known gaps to fix once the app works end to end. Add to this list as they come up.
- (empty to start)

## 7. Points to include where relevant

- Never ship the private token to the browser; how to check the client bundle
- Always send the buyer IP on shopper-driven requests (bot protection, throttling)
- Query cost: request only needed fields; `first` max 250; avoid N+1 with `nodes(ids:)`
- Products must be published to the storefront's channel; scopes are set per storefront
- `availableForSale` vs `quantityAvailable`; variant selection with `selectedOptions`
- Cart `userErrors` vs `warnings`; cart expiry
- Loader waterfalls vs parallel fetching; streaming non-critical data
- Caching: what's cached where, what's always private (cart, customer, preview, experiments), how webhooks invalidate it
- Failure isolation: a slow or down CMS never breaks commerce
- `@inContext(country:, language:)` for Markets (stretch)
- API version pinning and quarterly upgrades; each version is supported for about a year
- New Hydrogen (2026-10 toolkit) vs legacy Hydrogen (framework) — what moved where
- Plus vs non-Plus limits that affect headless (checkout customization, B2B)
- Costs: Oxygen is included with Shopify plans; Sanity free tier; billing alerts on anything paid

## 8. How to start

When I paste this file, Claude should:
1. Confirm the plan in two or three sentences.
2. Ask only what it needs:
   - my store's `.myshopify.com` domain and whether the Hydrogen/Headless channel is installed
   - whether the store already uses (new) customer accounts
   - roughly how many products and collections, and whether to start with a few test products
   - hosting: Oxygen (default) or Vercel
   - how the live theme records the customer's chosen cause today (cart attribute, line item property, app, or not yet)
3. Start with Slice 0 and give me the full code, commands and admin steps.

If I come back mid-build, I'll say which slice I'm on and what's working; continue from there rather than restarting.
