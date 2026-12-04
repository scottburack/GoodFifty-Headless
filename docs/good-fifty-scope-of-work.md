# Good Fifty: Headless Storefront Scope of Work (Design, Motion, Content and Build)

**Companion to:** `shopify-headless-hydrogen-build-guide.md` (the build guide), `good-fifty-decisions.md` (decision record) and `Good_Fifty_Brand_Identity.pdf` (brand guidelines).
**How to use:** Load all of them into the IDE session. The build guide defines *how* Claude guides the build (slices, code style, verification, protecting the live store). This document defines *what* is being built: the brand, the design system, the scroll-driven experience, the pages and the CMS content model. Where they conflict, this document wins on design, UX and content; the build guide wins on process and architecture.

*Revised 2026-11-30: stack is React Router v7 + Hydrogen 2026-10 + Sanity; no wishlist; no app database.*

---

## 1. Project summary

| Item | Value |
|---|---|
| Brand | Good Fifty (wordmark: lowercase `good fifty™`, tagline **WEAR GOOD**) |
| Live site | https://goodfiftyclothing.com (live Shopify store, paid plan, not Plus) |
| Product | T-shirts and basics |
| Core promise | **50% of profits donated to the causes you care about.** Customers choose from vetted charities. |
| Primary headline | **Better shirts for a better planet** |
| Location / social | Amherst, NH · Instagram `@good_fifty` · contact@goodfiftyclothing.com |
| Stack | React Router v7 (framework mode) + Hydrogen 2026-10 on Oxygen · Sanity CMS · Shopify Storefront and Customer Account APIs |
| Goal | A headless storefront that tells the Good Fifty story through scroll-driven motion (in the spirit of Apple product pages and human-md.ai), while keeping shopping fast, accessible and conversion-focused. |

**Two experiences, one site:**
1. **Story surfaces** (home, impact page, campaign landing pages, collection heroes): cinematic, scroll-driven, pinned sections that reveal the value propositions one at a time. Content comes from Sanity.
2. **Shopping surfaces** (collection grid, product page, cart, account): calm, fast and familiar. Motion is limited to small transitions and never blocks a task. Data comes from Shopify.

---

## 2. Brand foundations (from the brand guidelines)

### 2.1 Logo
- Typographic mark built on a **lowercase "g"**, set in a clean, minimal, modern typeface.
- **The signature detail is a horizontal cut through the letterforms.** The cut stands for the 50% donation commitment. It is the brand's central visual idea, and this build reuses it as the main motion motif (§4).
- Marks: icon (the cut "g" in a Royal Green circle or tile), wordmark `good fifty™`, combination mark `good fifty™` + `W E A R  G O O D` (widely tracked caps beneath).
- Always keep the ™.
- Logo colors: Cultured/white on Royal Green or Ink; Royal Green on Cultured/white.
- **Asset needed:** SVG exports of the icon, wordmark and combination mark (the PDF holds them only as artwork). Until they arrive, use a placeholder text wordmark and flag it as a TODO. Do not try to redraw the logo.

### 2.2 Color

| Token | Name | Hex | Role |
|---|---|---|---|
| `--gf-royal` | Royal Green | `#003b34` | Primary brand color. Hero backgrounds, header on dark sections, primary button fill on light surfaces. |
| `--gf-persian` | Persian Green | `#00ae9e` | Accent. Highlight words ("for a **better** planet"), links on dark, focus rings, progress indicators, the "50%" moments. Use sparingly. |
| `--gf-cultured` | Cultured | `#f5f5f5` | Light background and text on dark. |
| `--gf-ink` | Ink | `#060606` | Darkest background, body text on light. *(The PDF also lists RGB 15,15,15 = `#0f0f0f` for Ink. Use `#060606` and confirm with the designer.)* |
| `--gf-graphite` | Graphite | `#5b5f61` | Secondary text, borders, muted UI. |

**Tints** (approximations sampled from the guideline swatches; confirm against source files if available):
```
--gf-royal-900: #003b34;  --gf-royal-800: #024d45;  --gf-royal-700: #1f5c55;  --gf-royal-600: #33665f;
--gf-persian-700: #00786d; /* text-safe Persian Green for small text on light backgrounds */
--gf-persian-500: #00ae9e; --gf-persian-400: #3bb5a8; --gf-persian-300: #52bdb2; --gf-persian-200: #63c4ba;
--gf-graphite-500: #5b5f61; --gf-graphite-400: #6e7173; --gf-graphite-300: #808385; --gf-graphite-200: #929596;
```

**Signature gradient:** deep Royal Green into near-black, as in the brand's social and hero art.
```
--gf-gradient-hero: radial-gradient(120% 90% at 85% 10%, #0b5a50 0%, #003b34 35%, #031f1c 70%, #060606 100%);
```

**Contrast rules (WCAG 2.2 AA):**
- Body text: Ink on Cultured, or Cultured on Royal Green / Ink.
- **Persian Green on Cultured/white fails AA for body text** (about 2.8:1). Use it there only for large display text, icons, underlines and focus rings; use `--gf-persian-700` for small text links on light backgrounds.
- Persian Green on Royal Green / Ink passes for large text; check small text case by case.
- Graphite on Cultured passes AA (about 6:1) for secondary text.

### 2.3 Typography

| Role | Font | Weight | Tracking | Notes |
|---|---|---|---|---|
| Headline / display | **Montserrat** | Regular (400) | 2% → `0.02em` | Large, sentence case. |
| Sub headline | **Quicksand** | SemiBold (600) | 5% → `0.05em` | "50% of profits donated to the causes you care about." |
| Body copy | **Quicksand** | Regular (400) | 5% → `0.05em` | Line-height 1.6. |
| Eyebrow / tagline | Montserrat | 400–500, ALL CAPS | `0.4em`–`0.6em` | Mirrors `W E A R  G O O D`. |

- Self-host both fonts (e.g. `@fontsource-variable/montserrat` and `@fontsource-variable/quicksand`, or files in `/public/fonts`), `font-display: swap`, preload the display weight in the root `links` export, size-adjusted fallbacks to avoid layout shift. No requests to Google Fonts at runtime.
- Fluid type scale:
  ```
  --text-hero:  clamp(3rem, 8vw, 7.5rem);
  --text-h1:    clamp(2.5rem, 5vw, 4.5rem);
  --text-h2:    clamp(2rem, 3.5vw, 3.25rem);
  --text-h3:    clamp(1.5rem, 2.2vw, 2rem);
  --text-sub:   clamp(1.125rem, 1.6vw, 1.5rem);
  --text-body:  1rem;      /* 16px min, 17–18px on desktop */
  --text-small: 0.875rem;
  ```
- Headlines use `text-wrap: balance`; body uses `text-wrap: pretty`.
- Highlight one word per headline in Persian Green, as the guidelines do ("Better shirts for a **better** planet"). In Sanity this is a Portable Text decorator (`highlight`), not hard-coded.

### 2.4 Shape, space and imagery
- **Radius:** `--radius-card: 24px`, `--radius-media: 20px`, `--radius-pill: 999px`, `--radius-input: 12px`.
- **Spacing:** 4px base scale. Story sections use very large vertical rhythm (`min-height: 100svh` pinned scenes, 160–240px gaps); shopping pages use 48–96px.
- **Layout grid:** 12 columns, max content width 1440px, side gutters `clamp(20px, 4vw, 64px)`.
- **Imagery:** moody, desaturated product close-ups; neck labels; folded tees; fabric texture in Royal Green; muted olive and charcoal garments on grey. Dark, editorial, lots of negative space. Product grid shots sit on Cultured/light grey.
- **Texture:** optional subtle film-grain overlay (2–4% opacity SVG noise) on dark gradient sections. Must not affect text contrast.
- **Icons:** thin-stroke line icons (1.5px), rounded caps (`lucide-react`).
- **Voice:** warm, sincere, plain. Short sentences. No guilt-tripping. "Wear good."

---

## 3. Design system implementation

**Styling:** Tailwind CSS v4 via its Vite plugin (`@tailwindcss/vite`), CSS-first config with `@theme`. Brand tokens live once as CSS custom properties in `apps/web/app/styles/tokens.css`; `app.css` imports it and maps tokens into `@theme`. Claude confirms the current Tailwind v4 + React Router setup before writing it.

**Motion tokens:**
```
--ease-out-gf: cubic-bezier(0.22, 1, 0.36, 1);   /* default reveal */
--ease-in-out-gf: cubic-bezier(0.65, 0, 0.35, 1); /* split / cut transitions */
--dur-fast: 160ms;  --dur-base: 320ms;  --dur-slow: 700ms;  --dur-scene: 1200ms;
```

**Core components** (`apps/web/app/components/ui/`), each with hover, focus-visible, active, disabled and loading states:

| Component | Notes |
|---|---|
| `Button` | Variants: `primary` (Royal Green fill, Cultured text; inverts on dark sections), `accent` (Persian Green, large-text contexts only), `ghost`, `link`. Pill radius. Min target 44×44px. Works as a `<button>` inside a `<fetcher.Form>`. |
| `Logo` | Icon / wordmark / combination; `tone="light" | "dark"`; inline SVG so it can animate. |
| `Header` | Transparent over dark heroes, solid Cultured with Ink text after the hero. Logo, nav (from Sanity site settings), search, account, cart with count. Mobile: full-screen Royal Green menu. |
| `Footer` | Royal Green → Ink gradient, combination mark, tagline, nav, socials, "Reduce motion" toggle, legal. |
| `ProductCard` | Image with hover-swap to second image, title, `MoneyV2` price, sold-out state, color swatches. One-time fade-up only. |
| `VariantPicker` | Size pills and color swatches as accessible radio groups; options are links that update `?variant=`/selected options so it works without JS. Unavailable options struck through but focusable with an explanation. |
| `CausePicker` / `CauseCard` | Charity cards from Sanity; selecting one submits a cart-attribute action through a fetcher (§6.2). |
| `QuantityStepper`, `Price`, `Badge`, `Input`, `Drawer` (cart drawer), `Accordion`, `Toast` (cart `userErrors`/`warnings`), `Skeleton`. | |
| `PortableText` | Renders Sanity rich text with brand typography, the `highlight` decorator and internal links. |
| `SplitReveal` | The signature "cut" motion primitive (§4.2). |
| `ScrollScene` | Pinned-section wrapper wiring GSAP ScrollTrigger, handling reduced motion and cleanup. |

---

## 4. Motion and scroll experience

### 4.1 Libraries and rules
- **GSAP + ScrollTrigger** for scroll-driven scenes; **SplitText** for text reveals. GSAP and all its plugins are free for commercial use; use the standard `gsap` npm package.
- **`@gsap/react`** `useGSAP()` for setup and cleanup.
- **Lenis** for smooth scrolling, synced to ScrollTrigger. Keeps native scroll and `position: sticky`. Off when reduced motion is set; test on touch devices and disable there if it feels wrong.
- **Native CSS scroll-driven animations** (`animation-timeline: view()`) only as progressive enhancement for small reveals, inside `@supports`. Chrome and Safari 26 support them; Firefox still has them behind a flag. Anything the story depends on uses GSAP.
- **Client-only and isolated in React Router SSR.** GSAP/Lenis never run on the server: import them inside effects or from `*.client.ts` modules, and only from story routes so product, cart and account route chunks never include them. Server HTML renders every scene's content in its final, readable state.
- **Animate only `transform`, `opacity`, `clip-path`, `filter`.**
- **Reduced motion is first-class.** `gsap.matchMedia()` with `(prefers-reduced-motion: reduce)`: no pinning, scrubbing or smooth scroll; simple fades; every value proposition still readable in order. Plus a footer "Reduce motion" toggle stored in a cookie (so the server can render the calm version on first paint).
- **Mobile:** shorter pins, fewer layers via `gsap.matchMedia()` breakpoints; `100svh`; `ScrollTrigger.refresh()` after fonts and images load.
- **Navigation:** React Router's `<Link viewTransition>` for a quick cross-fade and a shared-element transition from product card image to product page image; must degrade gracefully. Kill ScrollTrigger instances on route change.

### 4.2 Signature motif: "The Cut"
The logo's horizontal cut becomes the site's transition language.
- **SplitReveal:** a headline or image enters as top and bottom halves (`clip-path: inset()`) that slide together along a horizontal seam, offset by a few pixels, then lock.
- **Section transitions:** a Persian Green line draws across the viewport and the next scene opens from that seam.
- **The 50% moment:** an object (shirt image, circle, the "g") fills exactly halfway as the cut line moves across it, while a counter scrubs 0% → 50%.
- Used at scene boundaries and key statements only, not on every element.

### 4.3 Homepage story (content from Sanity)
Each scene is a Sanity object in the `homePage` document's `scenes` array (§6.1), so the owner can reorder, edit or hide scenes and preview them live. Scene types map to components. **Do not invent impact numbers, charity names or claims.** Missing content hides the scene or shows a clearly marked placeholder in preview only.

| # | Scene type | Visual and motion | Content |
|---|---|---|---|
| 0 | `introScene` | Hero gradient + grain. The "g" icon draws in, the cut slices through it and opens into the `good fifty™` wordmark; `W E A R  G O O D` tracks out letter by letter. Pin ~100%. | Wordmark, tagline |
| 1 | `statementScene` | Headline splits in word by word as the user scrubs; the highlighted word turns Persian Green last. Background image scales 1.15 → 1. | **Better shirts for a better planet** |
| 2 | `fiftyScene` | The 50% moment (§4.2). Sub-headline fades in when the counter lands. Pin ~150%. | **50% of profits donated** / to the causes you care about. |
| 3 | `causesScene` | Horizontal scroll of `CauseCard`s while pinned; each lifts at center; ends with a "Choose your cause" CTA that opens the cause picker. Stacked grid on mobile and reduced motion. | Heading + referenced `cause` documents |
| 4 | `productFeatureScene` | Apple-style close-up: garment image pinned center while 3–4 feature callouts fade in around it with thin connector lines. Optional image sequence if assets exist. | Image + callouts; optional Shopify product reference (by handle/GID) for a "Shop this shirt" link with live price |
| 5 | `impactScene` | Stats count up once on enter. Hidden if `impactStats` is empty. | From the `impactStats` document only |
| 6 | `featuredCollectionScene` | Not pinned. Collection grid fades up; shopping starts here. "Shop shirts" CTA. | Shopify collection handle chosen in Sanity |
| 7 | `storyScene` | Founder story in two columns, line-by-line reveal. | Portable Text (seeded with the story from the brand guidelines) |

**Header on home:** transparent with Cultured logo over the story scenes; solid after; a thin Persian Green progress bar under the header tracks story progress.

### 4.4 Motion on other pages
- **Collection page:** short hero (title + image from Sanity collection content if present, else Shopify collection image), gentle parallax, no pin. Grid items fade up once (stagger 40ms, max 8). Sorting and pagination never animate layout.
- **Product page:** mobile gallery uses CSS scroll-snap; desktop uses a sticky info column beside a scrolling gallery (pure CSS). Variant change crossfades the main image. "Where your fifty goes" strip with the cause picker below the buy box.
- **Cart drawer / cart page:** drawer slides in (`--dur-base`); optimistic line updates via fetchers; no scroll animation.
- **Account:** no decorative motion.

### 4.5 Performance budget
- LCP ≤ 2.5s on mid-range mobile (4G), CLS ≤ 0.1, INP ≤ 200ms. Lighthouse Performance ≥ 90 mobile on home and product pages.
- Animation JS (GSAP core + ScrollTrigger + SplitText + Lenis) only in story route chunks; target ≤ 60KB gzipped added.
- The LCP element is a server-rendered heading or a prioritized image (`fetchpriority="high"`), never something waiting on JS. No `opacity: 0` on it in server HTML.
- Shopify and Sanity fetched in parallel in loaders; non-critical data streamed.
- Image sequences (if used) ≤ 60 frames, AVIF/WebP, loaded progressively, skipped on Save-Data or slow connections.
- ScrollTrigger `scrub: 0.5–1`; `will-change` only during active scenes.

---

## 5. Routes and requirements

| Route | Type | Data | Requirements |
|---|---|---|---|
| `/` | Story + shop | Sanity `homePage` + Shopify collection | §4.3 scenes, featured collection, founder story. A/B test on the hero (build guide Slice 7). |
| `/collections` | Shop | Shopify | All collections as large image cards. |
| `/collections/:handle` | Shop | Shopify (+ optional Sanity hero) | Hero, sort, cursor pagination ("Load more" via fetcher), filters only if Storefront API filters are enabled (stretch). |
| `/products/:handle` | Shop | Shopify (+ Sanity product story if present) | Gallery, title, price, URL-driven variant picker, add to cart, `availableForSale` states, description, details accordion (fabric, fit, care), size guide, cause picker strip, recommendations (streamed). Product JSON-LD. |
| `/cart` | Shop | Shopify cart + Sanity causes | Lines, quantity, remove, discount code, chosen cause, subtotal from `cart.cost`, checkout → `cart.checkoutUrl`. Cart drawer from the header uses the same actions. |
| `/pages/impact` | Story | Sanity `impactPage`, `cause`, `impactStats` | How the 50% works, vetted charity list, FAQ, impact stats; same scene components. If an impact page exists on the live theme under another handle, keep that handle. |
| `/pages/:handle` | Content | Sanity `page` first, Shopify page fallback | About, FAQ, Shipping, Returns, Contact with brand typography. Policies stay in Shopify. |
| `/campaigns/:slug` | Story | Sanity `campaignPage` | Marketing landing pages built from the same scene types, so launches need no deploy. |
| `/search` | Shop | Shopify | Storefront API search + predictive search. |
| `/account`, `/account/orders`, `/account/orders/:id` | Account | Customer Account API | Build guide Slice 4. Calm UI, Cultured background. Loader redirects when logged out. |
| `/webhooks/shopify`, `/webhooks/sanity` | Resource | — | Signature-verified cache invalidation (build guide Slice 6). |
| `/api/preview` (enable/disable) | Resource | Sanity | Visual Editing draft mode; never cached. |
| `sitemap.xml`, `robots.txt` | Resource | Shopify + Sanity | Build guide Slice 8. |
| 404 / error boundaries | System | — | Branded 404 using the cut "g" ("This page got cut." *(placeholder)*); route-level error boundaries keep the header and cart usable. |

Global: header, cart drawer, footer, announcement bar (Sanity `siteSettings`), cookie consent banner (Customer Privacy API).

---

## 6. Content model (Sanity) and the Shopify / Sanity split

**Rule:** Shopify owns anything that affects buying (products, variants, prices, inventory, collections membership, cart, checkout, customers, orders, policies). Sanity owns the story and editorial content. Sanity references Shopify by **handle or GID**; it never copies prices or inventory. A referenced product that is unpublished or deleted renders nothing (or a fallback), never an error.

### 6.1 Sanity schemas (`apps/studio/schemaTypes/`)

| Type | Kind | Fields |
|---|---|---|
| `siteSettings` | singleton | announcement bar (text, link, enabled), header nav, footer nav, social links, default SEO (title, description, OG image) |
| `homePage` | singleton | `scenes[]` (array of the scene objects below), SEO, `heroVariants[]` (two hero variants for the A/B test, each with a key `a`/`b`) |
| Scene objects | object types | `introScene`, `statementScene` (headline as Portable Text with `highlight` decorator, background image), `fiftyScene` (headline, sub-headline, image), `causesScene` (heading, intro, `causes[]` references), `productFeatureScene` (image, callouts[], optional `productHandle`), `impactScene` (heading; reads `impactStats`), `featuredCollectionScene` (heading, `collectionHandle`, CTA), `storyScene` (heading, Portable Text body, image). Each has an `enabled` boolean. |
| `cause` | document | name, slug, logo, mission (short text), url, category, active, sortOrder |
| `impactStats` | singleton | totalDonated (text, owner-formatted), causesSupported, shirtsSold, asOfDate, note. Scene hides when empty. |
| `impactPage` | singleton | scenes[] (same scene types), FAQ (question/answer pairs), SEO |
| `page` | document | title, slug, body (Portable Text), SEO |
| `campaignPage` | document | title, slug, scenes[], start/end dates, SEO |
| `productStory` | document | `productHandle`, fabric, fit, care, featureCallouts[], storyImage, sizeGuide (Portable Text). Optional; product page works without it. |

Optional: **Sanity Connect for Shopify** to sync products/collections into Sanity so editors pick products from a list instead of typing handles. Add only if editors ask for it.

### 6.2 Cause selection (customer chooses where their fifty goes)
- The shopper picks a cause on the product page strip, in the cart, or from the homepage `causesScene`. The choice is saved on the **Shopify cart as a cart attribute** via a cart action (key `Cause` = cause name, `_cause_id` = Sanity document ID). Cart attributes carry through to the order, so the owner sees the chosen cause on every order and can report on it.
- Default if none chosen: "Let Good Fifty choose" (owner confirms wording).
- **Owner to confirm** how cause choice works on the live theme today (cart attribute, line item property, app, or post-purchase survey). The headless build must write the same key so reporting doesn't break at launch.

### 6.3 Editing workflow
- Editors work in the hosted Sanity Studio with **Visual Editing**: they see draft changes inside the live scroll scenes before publishing.
- Publishing triggers the Sanity webhook → cache invalidation; changes appear without a deploy.

---

## 7. Technical notes

Architecture, caching, sessions, testing and hosting are defined in the build guide §4. Points specific to this scope:
1. **No app database and no wishlist.** Every piece of data lives in Shopify or Sanity.
2. **Story routes** (`/`, `/pages/impact`, `/campaigns/:slug`) are the only routes that load GSAP and Lenis.
3. **Preview, cart, account and experiment-assigned HTML are never shared-cached.**
4. **Failure isolation:** Sanity fetches have timeouts and fallbacks; if Sanity is down, story sections degrade and shopping still works.
5. **Dependencies added to `apps/web`:** `gsap`, `@gsap/react`, `lenis`, `lucide-react`, `tailwindcss` + `@tailwindcss/vite`, `@sanity/client`, `@sanity/react-loader`, `@sanity/visual-editing`, `@portabletext/react`, `@sanity/image-url`, self-hosted font packages.

---

## 8. Where this scope lands in the build guide's slices

| Build guide slice | Scope items |
|---|---|
| 0 Setup | — |
| D Design system | §2, §3 |
| 1 Catalog | §4.4 collection and product page layout, §5 shop routes |
| 2 Cart | Cart drawer, cause picker and cart attribute (§6.2) with stub causes |
| 3 Checkout | Cause attribute visible on the order; checkout branding matched to §2 |
| 4 Customer accounts | Account routes styling |
| 5 Sanity CMS | §6 schemas, Visual Editing, real causes, `page`/`productStory` content |
| 6 Webhooks | Sanity publish webhook |
| M Motion | §4.1–4.3, §4.5, homepage and impact page |
| 7 Experiments and analytics | Hero A/B test from `homePage.heroVariants` |
| 8 Polish | View transitions, branded 404, OG images with the brand gradient and wordmark, contrast and keyboard audit through every scene |
| 9 Launch | Cause attribute key matches the live theme |

---

## 9. Accessibility requirements
- WCAG 2.2 AA across the site.
- All motion respects `prefers-reduced-motion` and the site toggle; no flashing; no autoplaying video with sound; looping video has a pause control.
- Scroll-scrubbed text never hides content permanently; at the end of each scene all copy is visible and in DOM order.
- Focus never gets trapped in a pinned section; tabbing into a pinned scene scrolls it into view.
- Focus-visible ring: 2px Persian Green outline with 2px offset.
- Variant picker and cause picker are proper radio groups with labels; sold-out states announced.
- Cart updates announced via `aria-live="polite"`; `userErrors`/`warnings` shown inline and announced.
- Minimum tap target 44×44px; body text ≥ 16px.

---

## 10. Assets and inputs needed from the owner
1. Logo SVGs: icon, wordmark, combination mark (light and dark).
2. Product and lifestyle photography (high-res originals), plus detail shots for the product feature scene. Optional: a turntable or fold image sequence.
3. Final copy for each scene, the causes intro, campaign pages and the 404 line.
4. The vetted charity list (name, logo, mission, URL), entered as `cause` documents in Sanity.
5. Current impact numbers, or confirmation to hide the impact scene for now.
6. How cause choice is captured on the live theme today (§6.2).
7. Confirmation of the Ink hex (`#060606` vs `#0f0f0f`) and tints, if the designer has source files.
8. Answers to the build guide's "How to start" questions.

---

## 11. Out of scope
- Wishlist and any app-owned customer data.
- WebGL/3D product viewers (stretch once photography is final).
- Custom checkout styling beyond Shopify's checkout branding for non-Plus stores.
- Changing the live theme, products or prices before the launch slice.

---

## 12. Definition of done
- Every build-guide slice verified.
- Home and impact pages tell the five value propositions (better shirts, 50% donated, you choose the cause, quality product, real impact) through scroll motion, and the same story is fully readable with reduced motion or JS off.
- Editors can change story content, causes and campaign pages in Sanity, preview them live, and publish without a deploy.
- Shopping flow (browse → product → cause → cart → Shopify checkout → order history) works on mobile and desktop, and the chosen cause appears on the order.
- Brand fidelity: only the five brand colors and tints, Montserrat/Quicksand at the specified tracking, the cut motif as the motion language.
- Performance and accessibility budgets in §4.5 and §9 met on production.
