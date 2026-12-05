import { Logo } from "~/components/ui/Logo";

import type { Route } from "./+types/styleguide";

// Dev-only: production builds replace import.meta.env.PROD with `true`, so this 404s on Oxygen.
export function loader() {
  if (import.meta.env.PROD) throw new Response("Not Found", { status: 404 });
  return null;
}

export function meta(_: Route.MetaArgs) {
  return [{ title: "Styleguide" }, { name: "robots", content: "noindex" }];
}

const COLORS = [
  { name: "Royal Green", className: "bg-gf-royal", hex: "#003b34" },
  { name: "Persian Green", className: "bg-gf-persian", hex: "#00ae9e" },
  { name: "Persian 700 (text-safe)", className: "bg-gf-persian-700", hex: "#00786d" },
  { name: "Cultured", className: "bg-gf-cultured border border-border", hex: "#f5f5f5" },
  { name: "Ink", className: "bg-gf-ink", hex: "#060606" },
  { name: "Graphite", className: "bg-gf-graphite", hex: "#5b5f61" },
];

const TYPE = [
  { className: "type-display", label: "Display / h1" },
  { className: "type-heading-xl", label: "Heading XL" },
  { className: "type-heading-lg", label: "Heading LG" },
  { className: "type-heading-md", label: "Heading MD" },
  { className: "type-heading-sm", label: "Heading SM" },
  { className: "type-body-lg", label: "Body LG" },
  { className: "type-body", label: "Body" },
  { className: "type-body-sm", label: "Body SM" },
];

const buttonBase =
  "rounded-button inline-flex h-11 items-center justify-center px-6 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-border border-t py-10">
      <h2 className="type-overline text-on-surface-secondary mb-6">{title}</h2>
      {children}
    </section>
  );
}

export default function Styleguide() {
  return (
    <main id="main-content" tabIndex={-1} className="max-w-page px-margin mx-auto w-full flex-1 py-12">
      <h1 className="type-display text-on-surface mb-2">Styleguide</h1>
      <p className="type-body text-on-surface-secondary mb-8">Dev only. Brand tokens from brand.css.</p>

      <Section title="Logo (placeholder)">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-card bg-(image:--gf-gradient-hero) flex min-h-48 items-center justify-center">
            <Logo tone="light" withTagline />
          </div>
          <div className="rounded-card bg-surface-secondary flex min-h-48 items-center justify-center">
            <Logo withTagline />
          </div>
        </div>
      </Section>

      <Section title="Color">
        <ul role="list" className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {COLORS.map((color) => (
            <li key={color.name}>
              <div className={`rounded-media h-20 ${color.className}`} />
              <p className="type-body-sm text-on-surface mt-2 font-medium">{color.name}</p>
              <p className="type-body-sm text-on-surface-secondary">{color.hex}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type">
        <div className="rounded-card bg-gf-royal mb-8 p-8">
          <p className="type-display text-gf-cultured">
            Better shirts for a <span className="text-gf-persian">better</span> planet
          </p>
          <p className="type-overline text-gf-cultured mt-4">Wear good</p>
        </div>
        <ul role="list" className="space-y-4">
          {TYPE.map((style) => (
            <li key={style.className} className="flex items-baseline gap-6">
              <span className="type-body-sm text-on-surface-secondary w-28 shrink-0">{style.label}</span>
              <span className={`${style.className} text-on-surface`}>50% of profits donated</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <button type="button" className={`${buttonBase} button-primary`}>Add to cart</button>
          <button type="button" className={`${buttonBase} button-outline`}>Choose your cause</button>
          <button type="button" className={`${buttonBase} button-secondary`}>Secondary</button>
          <button type="button" className={`${buttonBase} button-ghost`}>Ghost</button>
          <button type="button" className={`${buttonBase} button-primary`} disabled>Sold out</button>
        </div>
      </Section>

      <Section title="Badges and options">
        <div className="mb-6 flex flex-wrap gap-2">
          <span className="badge-default rounded-badge">Default</span>
          <span className="badge-accent rounded-badge">New</span>
          <span className="badge-sale rounded-badge">Sale</span>
          <span className="badge-soldout rounded-badge">Sold out</span>
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size (demo)">
          <button type="button" className="option-pill" aria-pressed="false">S</button>
          <button type="button" className="option-pill" aria-pressed="true">M</button>
          <button type="button" className="option-pill" aria-pressed="false">L</button>
          <button type="button" className="option-pill" aria-pressed="false" disabled>XL</button>
        </div>
      </Section>

      <Section title="Form">
        <label className="type-body-sm text-on-surface block max-w-sm">
          Discount code
          <input type="text" placeholder="WEARGOOD" className="mt-2" />
        </label>
      </Section>
    </main>
  );
}