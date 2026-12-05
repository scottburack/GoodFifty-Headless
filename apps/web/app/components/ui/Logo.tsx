type Tone = "dark" | "light";

type MarkProps = {
  /** "dark" = Royal Green for light backgrounds; "light" = Cultured for dark ones. */
  tone?: Tone;
  /** Accessible name. Omit when the mark sits inside a link that already has a label. */
  label?: string;
  /** Size the mark with font-size, e.g. "text-[1.75rem]": the SVG is 1em tall. */
  className?: string;
};

type LogoProps = MarkProps & {
  /** Show W E A R  G O O D under the wordmark (combination mark). */
  withTagline?: boolean;
};

// All paths come from the designer's "Asset 25.svg" (good fifty™), unchanged.
// The brand's "cut" is built into the artwork: every letter is split at y≈30.58–34.74.
// Top and bottom halves are grouped (data-cut) so the SplitReveal motion can animate them.

/** The cut "g": shared by the wordmark and the standalone icon. */
const G_TOP =
  "m32.59,22.3c-3.05-4.79-8.31-7.27-14.41-7.27C8.48,15.03.96,21.24,0,30.58h5.02c.92-6.77,6.33-11.25,13.65-11.25s12.8,4.48,13.72,11.25h4.92v-15.27h-4.71v6.99Z";
const G_BOTTOM =
  "m18.67,45.99c-7.28,0-12.7-4.51-13.63-11.25H.01c.98,9.31,8.5,15.62,18.17,15.62,5.96,0,11.15-2.42,14.2-7.06v4.64c0,9.01-4.23,13.22-13.44,13.22-5.61,0-10.87-1.87-14.33-4.99l-2.5,3.75c3.81,3.59,10.32,5.6,16.98,5.6,12.04,0,18.22-5.68,18.22-18.22v-12.57h-4.93c-.95,6.74-6.41,11.25-13.71,11.25Z";

function toneClass(tone: Tone) {
  return tone === "light" ? "text-gf-cultured" : "text-gf-royal";
}

function a11yProps(label: string | undefined) {
  return label ? ({ role: "img", "aria-label": label } as const) : ({ "aria-hidden": true } as const);
}

// TODO(brand-assets): replace the live-text tagline with the combination-mark SVG
// once the designer supplies it (only PNGs exist today).
export function Logo({ tone = "dark", withTagline = false, label, className = "" }: LogoProps) {
  return (
    <span
      className={`inline-flex flex-col items-stretch leading-none ${toneClass(tone)} ${className}`}
      {...a11yProps(label)}
    >
      <svg viewBox="0 0 362.71 65.52" className="h-[1em] w-auto" fill="currentColor" focusable="false">
        <g data-cut="top">
          <path d={G_TOP} />
          <path d="m63.49,19.33c6.82,0,12.09,4.39,13.25,11.25h5.04c-1.28-9.24-8.63-15.54-18.29-15.54s-17.06,6.31-18.36,15.54h5.04c1.18-6.86,6.5-11.25,13.33-11.25Z" />
          <path d="m108.17,19.33c6.83,0,12.1,4.39,13.27,11.25h5.02c-1.28-9.24-8.63-15.54-18.29-15.54s-17.06,6.31-18.36,15.54h5.04c1.18-6.86,6.51-11.25,13.33-11.25Z" />
          <path d="m166.3,22.23c-3.05-4.71-8.03-7.2-13.85-7.2-9.44,0-16.7,6.16-17.94,15.54h5.02c1.18-6.86,6.51-11.25,13.34-11.25s12.07,4.39,13.25,11.25h5.09V.35h-4.92v21.88Z" />
          <path d="m208.77,10.8v4.51h-6.51v4.15h6.51v11.12h4.92v-11.12h11.08v-4.15h-11.22v-4.31c0-4.5,2.22-6.85,6.44-6.85,2.09,0,4.03.61,5.42,1.8l1.66-3.68c-1.81-1.52-4.58-2.28-7.28-2.28-7.14,0-11.01,4.29-11.01,10.8Z" />
          <rect x="235.79" y="15.31" width="4.92" height="15.27" />
          <path d="m238.29.35c-2.01,0-3.61,1.59-3.61,3.46s1.59,3.53,3.61,3.53,3.61-1.59,3.61-3.61c0-1.87-1.61-3.39-3.61-3.39Z" />
          <path d="m256.02,10.8v4.51h-6.51v4.15h6.51v11.12h4.92v-11.12h11.08v-4.15h-11.22v-4.31c0-4.5,2.22-6.85,6.44-6.85,2.09,0,4.03.61,5.42,1.8l1.65-3.68c-1.8-1.52-4.57-2.28-7.27-2.28-7.14,0-11.01,4.29-11.01,10.8Z" />
          <polygon points="288.44 30.58 293.36 30.58 293.36 19.46 304.44 19.46 304.44 15.31 293.36 15.31 293.36 7.34 288.44 7.34 288.44 15.31 281.93 15.31 281.93 19.46 288.44 19.46 288.44 30.58" />
          <polygon points="323.97 30.58 317.19 15.31 312.07 15.31 318.9 30.58 323.97 30.58" />
          <polygon points="344.63 15.31 337.86 30.58 342.66 30.58 349.48 15.31 344.63 15.31" />
        </g>
        <g data-cut="bottom">
          <path d={G_BOTTOM} />
          <path d="m63.49,47.73c-7.39,0-13.01-5.15-13.53-12.99h-4.99c.55,10.16,8.26,17.34,18.52,17.34s17.9-7.18,18.45-17.34h-4.99c-.51,7.84-6.09,12.99-13.46,12.99Z" />
          <path d="m108.17,47.73c-7.37,0-13.01-5.15-13.53-12.99h-4.99c.55,10.16,8.26,17.34,18.52,17.34s17.9-7.18,18.45-17.34h-4.98c-.51,7.84-6.09,12.99-13.47,12.99Z" />
          <path d="m152.87,47.73c-7.39,0-13.02-5.15-13.55-12.99h-4.98c.54,10.35,8.09,17.34,18.1,17.34,6.03,0,11.08-2.63,14.06-7.55v7.21h4.71v-17h-4.89c-.53,7.84-6.15,12.99-13.46,12.99Z" />
          <rect x="208.77" y="34.74" width="4.92" height="17" />
          <rect x="235.79" y="34.74" width="4.92" height="17" />
          <rect x="256.02" y="34.74" width="4.92" height="17" />
          <path d="m299.65,47.86c-4.09,0-6.29-2.35-6.29-6.66v-6.47h-4.92v6.74c0,6.73,3.81,10.6,10.66,10.6,2.85,0,5.75-.83,7.69-2.55l-1.72-3.53c-1.39,1.24-3.4,1.87-5.42,1.87Z" />
          <path d="m330.91,46.27l-5.11-11.53h-5.04l7.58,16.93-1.59,3.53c-2.07,4.57-4.29,6.1-7.55,6.1-2.63,0-4.85-.98-6.66-2.77l-2.28,3.66c2.22,2.22,5.47,3.33,8.86,3.33,5.2,0,9.08-2.29,12.13-9.41l9.55-21.37h-4.79l-5.11,11.53Z" />
        </g>
        <text x="354.15" y="15.27" fontSize="5.96" className="font-body font-medium">
          TM
        </text>
      </svg>
      {withTagline ? (
        <span className="font-heading mt-[0.3em] text-center text-[0.17em] tracking-[0.6em] uppercase">
          Wear good
        </span>
      ) : null}
    </span>
  );
}

/**
 * The cut "g" on its own, the brand's icon mark (designer PNGs: logo-icons/Asset 27 & 29).
 * Built from the wordmark's own "g" paths, cropped by the viewBox, so it is the designer's
 * artwork, not a redraw.
 */
export function LogoIcon({ tone = "dark", label, className = "" }: MarkProps) {
  return (
    <span className={`inline-flex leading-none ${toneClass(tone)} ${className}`} {...a11yProps(label)}>
      <svg viewBox="0 15.03 37.31 50.49" className="h-[1em] w-auto" fill="currentColor" focusable="false">
        <path data-cut="top" d={G_TOP} />
        <path data-cut="bottom" d={G_BOTTOM} />
      </svg>
    </span>
  );
}
